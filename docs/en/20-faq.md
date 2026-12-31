# FAQ and troubleshooting

<!-- nav -->
[← Previous: Testing](19-testing.md) · [Contents](README.md)
<!-- /nav -->

Short answers to the questions that come up most, grouped by topic. If something fails with an error message, search this page for the message first.

## Design questions

### Why webhook first?
A webhook turns a bot into a stateless function: no process to keep alive, nothing to restart, and it scales with traffic on a serverless platform. Polling is available for development, where it is convenient.

### Why two bots?
Telegram lets a bot receive updates in one way at a time. A second bot for development means production keeps its webhook and you never call `setWebhook` or `deleteWebhook` while working. Coffeegram enforces it ([Quick start](02-quick-start.md#1-create-two-bots)).

### Why snake_case?
It is what the Bot API uses, so every parameter in the Telegram documentation can be copied as it is, and you can search these pages and Telegram's with the same words. A camelCase key throws an error naming the right spelling.

### Why does a handler stop after the first match?
So that a specific handler and a catch-all can coexist: the specific one wins. To run several, put them in different groups, or throw `ContinuePropagation` ([Handlers](04-handlers.md#groups-and-priority)).

### Why no built-in storage or state machine?
Every project has different storage, and a state machine is a stored `step` plus a filter. Coffeegram gives you the hook (contexts) and stays out of the way ([Contexts](06-contexts.md)).

### Can I run several bots in one app?
No: one bot per app. Run one app per bot.

### Can I upload a file from disk?
Not directly: requests are JSON. Send the file once by another route, keep its `file_id`, and use the id ([Sending](07-sending.md#files)). An HTTPS URL also works.

### Can it be used with Telegraf, grammY or another library?
They are alternatives; do not mix them in one process on the same bot.

## Setup and webhooks

### `POST /webhook` answers 401.
The `secret_token` of the bot and the one you registered differ. Run `set_webhook` again from a bot built with the same `BOT_SECRET`.

### My bot does not answer at all in production.
Check `await bot.call("getWebhookInfo")`: `url` must be your deployment, and `last_error_message` tells what Telegram sees. Then check the function logs. Common causes: a wrong URL (`/webhook` missing), a wrong secret, a crash while the app loads (a missing environment variable).

### An update kind never arrives (callback queries, chat members, reactions...).
The webhook was registered before the handler existed. `allowed_updates()` is built from the handlers, so register the webhook **again** after adding one.

### `bot.poll()` does nothing.
`NODE_ENV` is `production`. Polling is for development only.

### `bot.poll()` stops with "a webhook is set".
The token it uses has a webhook, so it is the production bot (or a test bot that was used with `setWebhook`). Pass a second bot as `dev_token`.

### `Error: Bot: a bot token is required`.
`new Bot()` got no token: an unset variable gives `undefined`. Pass the token as the first argument.

### `Error: Bot: dev_token is required when NODE_ENV is not production`.
Outside production the bot runs on a bot of its own. Pass a second bot's token as `dev_token`, or set `NODE_ENV=production` where the real bot should run.

### `dev_token is the same bot as the main token`.
Create a second bot in @BotFather for development.

### It works on my computer and not in production.
Production uses `BOT_TOKEN`: a different bot, with its own privacy mode, admins and webhook. Memory (maps, caches) is per instance on serverless. And `NODE_ENV` is `production`, so `dev_token` is ignored.

## Handlers and filters

### My handler never runs.
Inside a group the **first match wins**. A broader handler registered earlier (or with a higher priority) may be taking the update. Give the specific handler a higher `priority`, or put the catch-all at `priority: -10`.

### The same update runs two handlers when I wanted one.
Handlers in **different groups** all run. Put them in the same group (the first match wins), or use `StopPropagation`.

### `TypeError: callback_data("order/:id") matches that exact text`.
A string is an exact match. Use `filters.callback_data.route("order/:id")` for a route and `.prefix()` for a prefix.

### `TypeError: filters.all() expects one or more filters`.
`all`, `one` and `none` need at least one filter, and every member must be a filter: wrap a plain function with `filters.create(fn)`.

### `TypeError: inline_query.chat_type() expects one or more of: ...`.
Misspelled chat type: it is `sender`, `private`, `group`, `supergroup` or `channel`.

### `TypeError: Bot API parameters use snake_case`.
Write `parse_mode`, not `parseMode`, in every parameter object (nested ones too).

### My `start` handler does not run for `/start hello world`.
A start parameter has no spaces: Telegram links only carry letters, digits, `_` and `-` (up to 64 characters), so a message with anything else matches **no** `start` filter. Use `filters.command("start")` and read `msg.command_args` for text typed by hand ([Start parameters](05-filters.md#start-parameters-deep-links)).

### How do I make referral or "open this item" links?
Build them from a route, so the link and the handler share one definition: `const ref = filters.start.route("ref-:id")`, `ref.link(bot.username, { id: user.id })` gives `https://t.me/your_bot?start=ref-<id>`, and `bot.on_message(ref, ...)` reads `msg.params.id`. Treat the id as a hint, never as proof.

### A command works in private chat but not in the group.
In groups several bots may share a command, so users type `/start@your_bot`; Coffeegram handles that if it knows the bot's username (pass `username` to `new Bot()`). Also check privacy mode ([Groups](11-groups-and-members.md)).

### `msg.command` is `null` for `/help@other_bot`.
By design: that command is for another bot.

## Buttons and inline mode

### A callback button spins forever.
No handler answered its query. Add the fallback: `bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 })`.

### `BUTTON_DATA_INVALID`.
Callback data over 64 **bytes** (non-ASCII characters count for more than one). Keep data to short ids; `route.build()` checks the limit.

### `message is not modified`.
You edited a message to the same text and keyboard. Skip identical edits, or catch the error.

### An inline query shows "No results" or never answers.
Inline mode is off (turn it on with `/setinline` in @BotFather), or no handler answered: add a fallback with a very low priority that calls `q.answer([])`.

### The `ChosenInlineResult` has no `inline_message_id`.
Telegram sends it only for results that were sent **with an inline keyboard**. Add a `reply_markup` to the results you want to edit.

## Messages and formatting

### `can't parse entities`.
A `parse_mode` with markup Telegram cannot read: usually unescaped user text, or a tag cut in two by `send_long_message`. Escape user text ([Formatting](09-formatting.md#escaping-user-text)).

### `msg.html()` throws a `TypeError`.
It exists for text messages only. A photo, a sticker or any message without `text` throws; a caption is not text. Check `msg.text` first.

### Sending several messages to one chat is slow.
Messages to the same chat are spaced a second apart (Telegram's limit). Combine them into one, or use an album.

### `429 Too Many Requests`.
You send faster than Telegram allows. One retry is automatic for waits up to 10 seconds. For many chats use `bot.broadcast`; for long jobs use a [task](13-tasks-and-broadcast.md).

## Tasks, groups and payments

### A task never runs.
Nothing schedules it. Add Vercel Cron or an external scheduler, and send `Authorization: Bearer <cron_secret>` when a secret is set ([Tasks](13-tasks-and-broadcast.md)).

### `403 bot was blocked by the user`.
The user blocked the bot. Remove them from your lists; `broadcast` returns these in `failed`.

### `403 bot can't initiate conversation with a user`.
A user has to start the bot before it can write to them (`user.send_message`). The exception: a join requester, for 5 minutes ([`ChatJoinRequest.reply`](08-typed-objects.md#other-typed-objects)).

### I cannot ban, delete or pin.
The bot is not an admin, or lacks that right ([Groups](11-groups-and-members.md#permissions-checklist)). The error is `400` or `403` with the missing right in the description.

### How do I know someone is an admin?
`await chat.get_member(user)` and look at `status`. Never trust a name or a claim in a message.

### The pre-checkout query "expired".
You must answer within 10 seconds. Keep that handler free of slow calls.

## Operations

### Does a handler error make Telegram retry?
No. The answer is `200` whatever your code does, so a failed update is gone. Report errors with `bot.on_error` ([Errors](15-errors-and-limits.md)).

### Can an update run twice?
Yes, rarely: Telegram may redeliver, and the duplicate guard is per instance. Make handlers that change data idempotent.

### How do I keep my token safe?
Keep it in the host's environment settings; Coffeegram never logs it and never includes it in errors. Revoke it in @BotFather (`/revoke`) if it leaks ([Security checklist](14-deployment-and-security.md#security-checklist)).

### How do I test my bot?
Feed updates to `bot.handle_update` with a fake `fetch` ([Testing](19-testing.md)).

### Where is the list of every method and type?
The generated [reference](reference/README.md).

## Still stuck?

Read the update flow once more ([How it works](03-how-it-works.md)): most "my code does not run" questions are answered by the order of groups and priorities. Then check the Telegram Bot API documentation for the method you are calling, and log the `TelegramError`'s `code`, `description` and `method`.
