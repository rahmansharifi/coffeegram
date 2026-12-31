# Handlers

<!-- nav -->
[← Previous: How it works](03-how-it-works.md) · [Contents](README.md) · [Next: Filters →](05-filters.md)
<!-- /nav -->

A handler is the function you attach to one kind of update. This page covers how to register handlers, every kind that exists, and the rules that decide **which** handler runs and in what order.

## Registering a handler

Every `on_*` method accepts four shapes:

```js
bot.on_message(handler);                                   // every message
bot.on_message(handler, { group: 1, priority: 5 });        // with ordering options
bot.on_message(filters.text, handler);                     // only when the filter matches
bot.on_message(filters.text, handler, { group: 1 });       // both
```

A handler receives the **typed object** and the bot:

```js
bot.on_message(filters.text, async (msg, bot) => {
  await msg.reply(`You wrote ${msg.text.length} characters`);
});
```

All `on_*` methods return the bot, so calls can be chained. A handler may be `async`; return values are ignored.

## Every update kind

Bot API 10.5 has 29 update payload fields. They go to **27** handlers, because `channel_post` and `edited_channel_post` share `on_channel_post`, and `my_chat_member` and `chat_member` share `on_chat_member_updated` (the raw update on `obj.raw` tells them apart).

| Method | Receives |
| --- | --- |
| `on_message`, `on_edited_message`, `on_channel_post` | `Message` |
| `on_callback_query` | `CallbackQuery`. Match the data with `filters.callback_data(...)`. |
| `on_inline_query` | `InlineQuery`. Match it with `filters.inline_query(...)`. |
| `on_chosen_inline_result` | `ChosenInlineResult` |
| `on_chat_member_updated` | `ChatMemberUpdated` (the bot's own `my_chat_member` and other members' `chat_member`) |
| `on_chat_join_request` | `ChatJoinRequest` |
| `on_message_reaction`, `on_message_reaction_count` | `MessageReactionUpdated`, `MessageReactionCountUpdated` |
| `on_shipping_query`, `on_pre_checkout_query` | `ShippingQuery`, `PreCheckoutQuery` |
| `on_poll`, `on_poll_answer` | `Poll`, `PollAnswer` |
| `on_chat_boost`, `on_removed_chat_boost` | `ChatBoostUpdated`, `ChatBoostRemoved` |
| `on_business_connection` | `BusinessConnection`: the bot was connected to or disconnected from a business account, or the connection was edited. |
| `on_business_message`, `on_edited_business_message` | `Message` from a connected business account. `reply_*` shortcuts answer on behalf of the account. |
| `on_deleted_business_messages` | `BusinessMessagesDeleted` |
| `on_guest_message` | `Message`: the bot was summoned in a chat it is not a member of. Answer with `answerGuestQuery` and `msg.guest_query_id` through `bot.call`. |
| `on_widget_query`, `on_shared_widget_query` | `WidgetQuery`, `SharedWidgetQuery`: a query from a widget. `q.answer(data)` within 15 seconds. |
| `on_purchased_paid_media` | `PaidMediaPurchased` |
| `on_managed_bot` | `ManagedBotUpdated` |
| `on_subscription` | `BotSubscriptionUpdated` |
| `on_stopped_message_generation` | `MessageGenerationStopped` |
| `on_raw_update` | The raw update object, before typed routing. It also sees kinds that Telegram adds after this version (pass `allowed_updates` to receive them). |
| `on_error((err, update, bot) => ...)` | Errors thrown by filters, loaders and handlers. |

Every typed object keeps the original payload on `.raw`, and `JSON.stringify(obj)` gives it back.

> [!IMPORTANT]
> The kinds Telegram **sends you** depend on the handlers you registered: `bot.allowed_updates()` is built from them. After adding a handler for a new kind, [register the webhook again](02-quick-start.md#5-register-the-webhook).

## Groups and priority

Three rules decide what runs:

1. Handlers are organized in **groups** (a number, default `0`). Groups run in ascending order. **Every group runs for every update.**
2. Inside a group, handlers are ordered by **priority** (higher first, default `0`), then by registration order.
3. Inside a group, **only the first handler whose filter matches runs**.

```js
bot.on_message(filters.command("start"), (msg) => msg.reply("Welcome!"));          // group 0, priority 0
bot.on_message(filters.command("help"), (msg) => msg.reply("Help..."));            // group 0, priority 0
bot.on_message(filters.text, (msg) => msg.reply("I do not know that command"));    // group 0, priority 0
```

Here `/start` runs the first handler, and `/help` the second. The third matches every text, but the **first match wins**, so for `/start` it never runs. This is why order matters, and why `priority` exists:

```js
bot.on_message(filters.text, (msg) => msg.reply("catch-all"), { priority: -10 });   // tried last
bot.on_message(filters.command("start"), (msg) => msg.reply("Welcome!"));            // tried first
```

### Steering with exceptions

| You throw | Effect |
| --- | --- |
| `new StopPropagation()` | The update ends: no later handler or group runs. |
| `new ContinuePropagation()` | The next matching handler of the **same group** gets its try. |

```js
const { StopPropagation, ContinuePropagation } = require("coffeegram");

// a gate in an early group: later groups still run unless you stop them
bot.on_message(() => {
  if (bot.contexts.user?.banned) throw new StopPropagation();
}, { group: -1 });

// answer, then let the next handler of the group run too
bot.on_message(filters.regex(/hello/i), async (msg) => {
  await msg.reply("Hello! 👋");
  throw new ContinuePropagation();
}, { priority: 1 });
bot.on_message(filters.text, (msg) => msg.reply(`You said: ${msg.text}`));
```

Neither exception is an error: they never reach `on_error`.

### Patterns

**A gate or a preparation step** goes in an early group (`-1`, `-2`). Later groups still run after it, with no `ContinuePropagation` needed.

```js
bot.on_message((msg) => console.log(`[${msg.chat.id}] ${msg.text ?? "(not text)"}`), { group: -2 });   // a logger
```

**A fallback is not a handler in a late group.** Every group runs for every update, so a late-group fallback would answer *after* each handler that already did. A fallback is a handler with a **very low priority in the same group**, which runs only when none of the others matched:

```js
bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 });
bot.on_inline_query((q) => q.answer([]), { priority: -100 });
bot.on_message(filters.private, (msg) => msg.reply("Send /start to begin."), { priority: -10 });
```

**A rate limiter in group -1:**

```js
const last = new Map();

bot.on_message(async (msg) => {
  if (!msg.from) return;
  const now = Date.now();
  const before = last.get(msg.from.id) ?? 0;
  last.set(msg.from.id, now);
  if (now - before < 1000) {
    await msg.reply("Slow down 🐢");
    throw new StopPropagation();
  }
}, { group: -1 });
```

(The `Map` lives in one instance. For a limit shared by all instances, use your database or Redis.)

## Commands

A `Message` parses its command for you:

| Property | Example for `/ban 123 spam` | |
| --- | --- | --- |
| `msg.command` | `"ban"` | Name without `/` and without `@bot`; `null` when it is not a command for this bot. |
| `msg.args` | `["123", "spam"]` | The words after the command. |
| `msg.command_args` | `"123 spam"` | The same as one trimmed string (`""` if none). |
| `msg.command_target` | `null` | The `@bot` part the sender typed, without `@`. |
| `msg.is_command` | `true` | |
| `msg.start_param` | `null` | For a deep link (`/start ref-123`) the parameter, otherwise `null` ([Start parameters](05-filters.md#start-parameters-deep-links)). |

A `/command@other_bot` is addressed to a **different bot**, so `msg.command` is `null` and `msg.is_command` is `false`. To tell, the bot needs its own username: pass `username` in the options, or the library asks `getMe` once. This matters in groups, where several bots share commands like `/help`.

```js
bot.on_message(filters.command("ban"), async (msg) => {
  const [user_id, ...reason] = msg.args;
  await msg.reply(`Banning ${user_id}. Reason: ${reason.join(" ") || "none"}`);
});
```

## Handling errors

```js
bot.on_error((err, update, bot) => {
  console.error("handler error:", err.message);
});
```

`on_error` receives errors thrown by filters, context loaders and handlers. Without it they are logged: the message for a `TelegramError`, the full stack for anything else. For loaders, `update` is the typed object; for [tasks](13-tasks-and-broadcast.md), `{ task_id, params }`. See [Errors and limits](15-errors-and-limits.md).

## Raw updates

`on_raw_update` runs before typing, for every update that passes the duplicate guard. Use it to log, to count, or to see update kinds that this version does not know yet:

```js
bot.on_raw_update((update) => {
  console.log(Object.keys(update));    // for example [ "update_id", "message" ]
});
```

Contexts are **not** loaded for raw handlers.

## Order of operations, summarized

```mermaid
flowchart LR
  A[update] --> B[group -2]
  B --> C[group -1]
  C --> D[group 0]
  D --> E[group 1]
  B -. first match only .-> B
  D -. first match only .-> D
```

Inside each box only the first matching handler runs (highest priority first). `StopPropagation` leaves the whole chain.

## Next

[Filters](05-filters.md): how a handler says which updates it wants.
