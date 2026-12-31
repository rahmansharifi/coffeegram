# Errors and limits

<!-- nav -->
[← Previous: Deployment and security](14-deployment-and-security.md) · [Contents](README.md) · [Next: TypeScript →](16-typescript.md)
<!-- /nav -->

Things go wrong: Telegram refuses a call, a user blocks the bot, your own code throws. This page shows what each failure looks like and what Coffeegram does about it.

## `TelegramError`

Every failed Bot API call throws a `TelegramError`. There are no subclasses: look at the fields.

| Field | Meaning |
| --- | --- |
| `code` | The Bot API `error_code` (`400`, `403`, `429`...). **`undefined`** when there was no answer at all (network failure, timeout). |
| `description` | Telegram's own words, for example `"Bad Request: chat not found"`. |
| `method` | The method that failed, for example `"sendMessage"`. |
| `retry_after` | Seconds Telegram asks you to wait, on rate limits. |
| `parameters` | Telegram's `parameters` object, or `null`. |
| `message` | `"<method>: <description>"`. |

`JSON.stringify(err)` gives a plain object for logs, and **it never contains the bot token** (nor does `message`, nor any log the library writes).

```js
const { TelegramError } = require("coffeegram");

try {
  await bot.send_message(chat_id, "hi");
} catch (err) {
  if (!(err instanceof TelegramError)) throw err;        // your own bug: do not swallow it
  if (err.code === 403) await db.remove_user(chat_id);    // the user blocked the bot
  else if (err.code === 429) console.log(`rate limited, retry in ${err.retry_after} s`);
  else console.error(err.method, err.code, err.description);
}
```

### Codes you will meet

| Code | Typical description | What it means and what to do |
| --- | --- | --- |
| `400` | `Bad Request: chat not found` | The id is wrong, or the bot has never been in that chat. |
| `400` | `Bad Request: can't parse entities` | A `parse_mode` with markup Telegram cannot read: unescaped user text, or a split tag ([Formatting](09-formatting.md)). |
| `400` | `Bad Request: message is not modified` | You edited a message to the same content. Skip the edit or catch it. |
| `400` | `Bad Request: message to edit not found` | The message was deleted, or you are editing someone else's message. |
| `400` | `Bad Request: query is too old...` | You answered a callback or inline query too late (about 15 seconds+). Answer first, then work. |
| `400` | `Bad Request: BUTTON_DATA_INVALID` | Callback data longer than 64 bytes. |
| `401` | `Unauthorized` | The token is wrong or revoked. |
| `403` | `Forbidden: bot was blocked by the user` | The user blocked the bot. Stop sending to them. |
| `403` | `Forbidden: bot can't initiate conversation with a user` | The user never started the bot ([`user.send_message`](08-typed-objects.md#user)). |
| `403` | `Forbidden: not enough rights` / `bot is not a member` | The bot lacks the admin right, or was removed from the chat. |
| `409` | `Conflict: terminated by other getUpdates request` | Two things poll the same bot, or a webhook is set while polling. |
| `429` | `Too Many Requests: retry after N` | You are sending too fast ([Rate limiting](#rate-limiting)). |
| `5xx` | | Telegram trouble. Retry later. |

## Errors in your own code

An error thrown by a filter, a context loader or a handler goes to `on_error`:

```js
bot.on_error((err, update, bot) => {
  console.error("handler error:", err.message);
  // report it: Sentry, a log service, a message to yourself...
});
```

- Without the hook, errors are logged: the message for a `TelegramError`, the full stack for anything else.
- The answer to Telegram is `200` either way, so **Telegram does not retry** because your handler threw. A user's update that failed is gone: report errors where you will see them.
- If `on_error` itself throws, that error is logged and the update still ends normally.
- `StopPropagation` and `ContinuePropagation` are not errors: they never reach `on_error`.
- Contexts: if a loader throws, none of the handlers of that update run.
- Tasks: an error answers `500` and goes to `on_error` with `{ task_id, params }` as the update.

### Telling the user something went wrong

```js
bot.on_error(async (err, update) => {
  console.error(err);
  const chat = update.chat ?? update.message?.chat;           // a Message has chat, a CallbackQuery has message.chat
  if (chat) await bot.send_message(chat.id, "Something went wrong. Please try again.").catch(() => {});
});
```

Do not leak `err.message` to users.

## Rate limiting

Telegram allows about one message a second per chat and about 30 a second overall. What Coffeegram does:

| What | Value |
| --- | --- |
| Spacing between sends, edits, forwards, copies and deletes to **one chat** | 1 s |
| Retry after `429` | once, when Telegram asks for **10 s or less** |
| Wait budget per update or task | 20 s (spacing plus `429` waits) |
| Request timeout | 15 s |
| `broadcast` speed | 25 calls a second by default, adapts to `429` |

When the wait budget is spent, sends go out unspaced and a `429` is thrown instead of retried: a busy handler cannot hold your function past its time limit. Design for it:

- One message instead of five: combine, or use an album.
- Many chats: `bot.broadcast`, never a bare loop.
- A long job: a [task](13-tasks-and-broadcast.md), not a handler.

## Duplicate updates

Telegram can deliver an update twice (for example after a slow answer). The last 1,000 `update_id`s are remembered **per instance**. On a platform with several instances a retry can reach two of them. Make handlers that **change something** idempotent: use a unique key (the `update_id` or message id) in your database, or conditional updates.

## Limits at a glance

| What | Value |
| --- | --- |
| Request body (webhook and tasks) | 1 MB |
| Telegram request timeout | 15 s |
| Wait budget per update or task | 20 s |
| Retry after `429` | once, for waits up to 10 s |
| Spacing between sends to one chat | 1 s |
| Duplicate-update memory | last 1,000 `update_id`s, per instance |
| Message text | 4,096 characters (`send_long_message` splits) |
| Caption | 1,024 characters |
| Callback data | 64 bytes (`route.build()` checks it) |
| Inline query results | 50 per answer |
| `broadcast` speed | 25 a second by default |
| `poll` timeout | 1 to 50 s, default 30 |
| Context id | letters, digits and `_`, not starting with a digit |
| Task id | letters, digits, `_` and `-` |
| Webhook secret | 1 to 256 characters of `A-Z a-z 0-9 _ -` |

## Debugging playbook

1. **No updates arrive.** `await bot.call("getWebhookInfo")` and read `last_error_message` and `pending_update_count`. A `401` in your logs means the secret differs; a `404`, a wrong URL.
2. **Some updates arrive, one kind never.** The handler was added after registration: register the webhook again ([Quick start](02-quick-start.md#5-register-the-webhook)).
3. **A handler never runs.** Remember: inside a group, the **first match wins**. Move specific handlers earlier (or give them a higher `priority`).
4. **A button spins forever.** No handler answered the query: add the fallback.
5. **`400` on edits.** "message is not modified": skip identical edits.
6. **It worked locally, fails in production.** Production uses `BOT_TOKEN`, a different bot with a different privacy mode, different admins and a different webhook; and memory is per instance.

More in the [FAQ and troubleshooting](20-faq.md).

## Next

[TypeScript](16-typescript.md).
