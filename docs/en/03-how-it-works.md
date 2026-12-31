# How it works

<!-- nav -->
[← Previous: Quick start](02-quick-start.md) · [Contents](README.md) · [Next: Handlers →](04-handlers.md)
<!-- /nav -->

This page follows one update from Telegram to your handler and back, so that nothing in the rest of the documentation is a surprise. It also explains the two ways to receive updates and what state the library keeps.

## The app

`bot.app()` builds an Express app with exactly these routes:

| Route | Purpose |
| --- | --- |
| `GET /` | A small status page, cached for 5 minutes. |
| `POST /webhook` | Telegram updates. JSON body up to 1 MB. |
| `GET` or `POST /tasks/<task_id>` | [Tasks](13-tasks-and-broadcast.md), called by a scheduler. JSON body up to 1 MB. |

Anything else answers `404`, and a malformed JSON body answers `400`. The `x-powered-by` header is off.

On a serverless platform you export the app (`module.exports = bot.app()`). On a server of your own you can listen yourself:

```js
const bot = require("./bot");

bot.app().listen(process.env.PORT || 3000, () => console.log("listening"));
```

## The life of an update

```mermaid
flowchart TD
  T[Telegram] -->|POST /webhook| S{secret ok?}
  S -- no --> E401[401]
  S -- yes --> D{seen before?}
  D -- yes --> OK
  D -- no --> R[on_raw_update handlers]
  R --> K{a handler for this kind?}
  K -- no --> OK
  K -- yes --> TY[build the typed object]
  TY --> C[load contexts in parallel]
  C --> G[run groups in order]
  G --> OK[answer 200]
  C -. error .-> ER[on_error]
  G -. error .-> ER
  ER --> OK
```

In words, and in order (webhook and polling share steps 2 to 7, through `bot.handle_update`):

1. **Secret check.** With a `secret_token`, the route compares the `X-Telegram-Bot-Api-Secret-Token` header in constant time and answers `401` on a mismatch.
2. **Duplicate guard.** An update whose `update_id` was seen already is ignored. The last 1,000 ids are kept **in memory**.
3. **Raw hooks.** `on_raw_update` handlers see the raw update object, before any typing.
4. **Typing.** The update is turned into a typed object (`Message`, `CallbackQuery`, ...). If **no handler listens for that kind, nothing is built**.
5. **Contexts.** [Contexts](06-contexts.md) are loaded in parallel, before any filter runs.
6. **Dispatch.** Handlers run by group (ascending), then priority (descending), then registration order. Inside a group only the first matching handler runs ([Handlers](04-handlers.md)).
7. **Errors.** Anything thrown by a filter, a loader or a handler goes to `on_error`.
8. **The answer.** The route answers `200`. **All handlers finish before the answer**, and an error never changes it.

Two consequences matter in practice:

- Because the answer is `200` even when your code throws, **Telegram does not retry because of a bug in your handler**. Report errors yourself with `bot.on_error` ([Errors](15-errors-and-limits.md)).
- Because the handlers finish *before* the answer, a slow handler makes Telegram wait, and your platform's function time limit applies. Keep handlers short, and move long work to a [task](13-tasks-and-broadcast.md).

## Webhook or polling

| | Webhook | Long polling (`bot.poll()`) |
| --- | --- | --- |
| Who starts the call | Telegram calls your URL | Your process asks Telegram |
| Needs a public URL | Yes | No |
| Use it for | Production | Development |
| Runs in `NODE_ENV=production` | Yes | **No**: it does nothing |
| Bot it uses | `BOT_TOKEN` | `dev_token` |

Updates go through the same `handle_update` in both, one at a time and in order for polling, so handlers, contexts, filters and rate limits behave the same. See [Development: polling](#polling-in-detail) below.

### Polling in detail

`bot.poll()` works like `app.listen()`: it returns nothing, calls your callback once polling has started, and keeps the process alive until Ctrl+C.

```js
bot.poll({ timeout: 30, display_logs: true }, () => console.log("polling"));
```

| Option | Default | Meaning |
| --- | --- | --- |
| `timeout` | `30` | Long-poll time in seconds, an integer from 1 to 50 (anything else throws a `RangeError`). |
| `allowed_updates` | `bot.allowed_updates()` | Replaces the default list, so `on_raw_update` can see kinds that have no typed handler. Include the kinds your typed handlers need too. |
| `display_logs` | `true` | One brief log line per update, printed when its processing starts. `false` keeps the console quiet; start-up and error messages are always printed. |

Behavior and guards:

- It needs a bot of its own. It **refuses to start when the token has a webhook**, and it never deletes one, so it cannot stop production.
- It does nothing when `NODE_ENV` is `production` (no error, no log, no request).
- Updates that piled up while the bot was off are **skipped** at start.
- A network error is retried with a growing delay (1 s up to 30 s). A `429` waits as long as Telegram asks. A conflict (another poller or a webhook is active) or a bad token stops polling, prints the reason and sets the exit code to 1.
- Ctrl+C or SIGTERM stops it gracefully: the pending request is cancelled and the update being handled finishes. Do not call `process.exit()` in your own signal handler.
- The status page and `/tasks/...` routes belong to `bot.app()` and are **not** served while polling.

## State the library keeps

Only two things, both in memory and both **per server instance**:

| What | Why | Consequence |
| --- | --- | --- |
| The last 1,000 `update_id`s | Ignore an update Telegram delivers twice. | On a platform that runs several instances, a retried update can reach two of them and run twice. Make handlers safe to repeat when it matters. |
| One send queue per chat | Space messages to the same chat 1 second apart. | The spacing is per instance as well. |

Everything else (users, steps, carts) is yours. That is what [contexts](06-contexts.md) are for.

## The bot's own identity

The bot needs its own **username** to tell `/start@your_bot` from `/start@another_bot`. By default the username is fetched once, the first time a `/command@target` arrives. If you already know it, pass it, and nothing waits on the network while updates are handled:

```js
const bot = new Bot(process.env.BOT_TOKEN, {
  dev_token: process.env.DEV_TOKEN,
  username: "coffee_bot",              // with or without the @
  supports_inline_queries: true,
});

console.log(bot.username, bot.supports_inline_queries);   // coffee_bot true
console.log(bot.can_join_groups);                         // null: not given, not fetched yet
```

`await bot.get_me()` refreshes all of these `getMe` facts from Telegram: values Telegram reports replace yours, and a value it does not report keeps the one you gave.

| Option and bot property | Type | What it is |
| --- | --- | --- |
| `username` | string | The bot's username (up to 32 characters, no spaces). |
| `first_name` | string | The bot's first name. |
| `active_usernames` | string[] | All active usernames. |
| `inline_query_placeholder` | string | The placeholder shown after the username in inline mode. |
| `can_join_groups` | boolean | The bot can be added to groups. |
| `can_read_all_group_messages` | boolean | Privacy mode is disabled. |
| `supports_inline_queries` | boolean | Inline mode is on. |
| `needs_inline_query_location` | boolean | The bot asks for the user's location with every inline query. |
| `can_connect_to_business` | boolean | The bot can be connected to a business account. |
| `has_main_web_app` | boolean | The bot has a main Web App. |
| `has_topics_enabled`, `allows_users_to_create_topics`, `has_topic_sidebar` | boolean | Topic mode in private chats. |
| `can_manage_bots` | boolean | The bot can create other bots. |
| `supports_guest_queries`, `supports_join_request_queries` | boolean | Guest and join-request queries. |

Rules: a wrong type (a string where a boolean belongs, or a username with spaces) throws a `TypeError` when the bot is created. A property you did not give is `null`, meaning "not known", not "false". `bot.id` is never an option: it always comes from the token. A wrong `username` makes the bot take `/start@real_name` for another bot's command, so keep it right if you rename the bot.

## Bot options at a glance

`new Bot(token, options)`:

| Option | Meaning |
| --- | --- |
| `secret_token` | Checked against the `X-Telegram-Bot-Api-Secret-Token` header on `POST /webhook`. |
| `cron_secret` | Checked against `Authorization: Bearer ...` on the task routes. |
| `dev_token` | The second bot, used outside production. **Required unless `NODE_ENV` is `production`.** |
| the `getMe` facts above | Optional, to avoid a network call. |

`new Bot()` throws when the main token is missing, when `dev_token` is missing outside production, and when `dev_token` is the same bot as the main token. There is no silent fallback to the production bot.

The library reads only `NODE_ENV` from the environment. It never reads tokens from it and never loads `.env` files; where the values come from is your decision.

## Next

[Handlers](04-handlers.md): how your code is attached to updates.
