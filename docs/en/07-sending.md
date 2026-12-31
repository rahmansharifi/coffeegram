# Sending

<!-- nav -->
[← Previous: Contexts](06-contexts.md) · [Contents](README.md) · [Next: Typed objects →](08-typed-objects.md)
<!-- /nav -->

Everything your bot says goes through the Bot API. This page covers the methods on `bot`, how files and options work, long texts, broadcasting, and the rate limiting that happens behind the scenes. The shorter forms on typed objects (`msg.reply(...)`) are in [Typed objects](08-typed-objects.md).

## The rules of every call

- **All parameters are snake_case**, as in the Bot API. A key such as `parseMode` throws a `TypeError` that names the right spelling (`parse_mode`). The check covers nested keys too.
- Pass **plain objects** for `reply_markup`, inline results and media groups, and plain strings such as `"HTML"` for `parse_mode`.
- A call resolves to what Telegram returns, wrapped in a typed object when there is one (`send_message` resolves to a `Message`).
- A failed call throws a [`TelegramError`](15-errors-and-limits.md).

## Methods on the bot

| Method | What it sends or does |
| --- | --- |
| `send_message`, `send_photo`, `send_video`, `send_document`, `send_audio`, `send_voice`, `send_animation`, `send_sticker`, `send_location`, `send_media_group`, `send_chat_action` | Send. |
| `send_poll`, `send_dice`, `send_contact`, `send_venue`, `send_video_note` | Send a poll, a dice, a contact, a venue or a round video. |
| `send_long_message` | Send a text over 4,096 characters as several messages. |
| `edit_message_text`, `edit_message_caption`, `edit_message_media`, `edit_message_reply_markup` | Edit a message. |
| `delete_message`, `forward_message`, `copy_message` | Delete, forward or copy. |
| `pin_message`, `unpin_message`, `set_reaction` | Pin, unpin or react as the bot. |
| `ban_chat_member`, `unban_chat_member`, `restrict_chat_member`, `get_chat`, `get_chat_member` | Members and chats. |
| `answer_callback_query`, `answer_inline_query` | Answer. |
| `get_me`, `get_file` | Information (`get_file` returns the `file_path`). |
| `set_webhook`, `allowed_updates()` | Webhook registration. |
| `call(method, params)` | Any other Bot API method. |

```js
await bot.send_message(chat_id, "<b>Hello</b>", {
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: [[{ text: "Buy", callback_data: "buy:42" }]] },
});

await bot.send_photo(chat_id, "https://example.com/cat.jpg", { caption: "A cat" });
await bot.send_location(chat_id, 52.5163, 13.3777);
await bot.send_chat_action(chat_id, "typing");
```

`chat_id` is a number, or the `@username` of a public channel or supergroup.

### Any other method

For a Bot API method that has no shortcut, `bot.call(method, params)`:

```js
await bot.call("setMyCommands", { commands: [{ command: "start", description: "Begin" }] });
await bot.call("setChatTitle", { chat_id, title: "New title" });
const count = await bot.call("getChatMemberCount", { chat_id });
```

`call` resolves to the raw `result` of the Telegram answer (no typed wrapping). Its parameters follow the same snake_case rule.

## Files

Coffeegram sends requests as JSON, so a file is always one of:

| You pass | Telegram does |
| --- | --- |
| A **`file_id`** you received earlier (`msg.photo.file_id`) | Re-sends the file with nothing uploaded. Fastest and free. |
| An **HTTPS URL** | Downloads the file itself (up to 5 MB for photos and 20 MB for other types, per Telegram). |

Uploading a file from your disk (multipart) is not supported. To reuse a file, send it once some other way, keep its `file_id`, and send the id from then on.

```js
bot.on_message(filters.photo, (msg) => {
  const photo = msg.photo;            // the largest size
  return msg.reply_photo(photo.file_id, { caption: `${photo.width}x${photo.height}` });
});
```

Methods that take a file also accept a received media object (`bot.send_video_note(chat_id, msg.video_note)`); the library reads its `file_id`.

To **download** a file that a user sent you, call `get_file` and fetch it from Telegram yourself:

```js
const file = await bot.get_file(msg.document.file_id);          // has file_path
// https://api.telegram.org/file/bot<TOKEN>/<file_path>  (the URL contains your token: never log it or show it)
```

## Options you will use a lot

| Option | Meaning |
| --- | --- |
| `parse_mode` | `"HTML"` or `"MarkdownV2"` ([Formatting](09-formatting.md)). |
| `reply_markup` | An inline keyboard, a reply keyboard, `remove_keyboard` or `force_reply` ([Buttons](10-buttons-and-inline.md)). |
| `quote: true` | Coffeegram's own option on the `reply_*` shortcuts: reply to the message being answered. |
| `reply_parameters` | The Bot API's own form (`{ message_id }`) when you use `bot.send_*`. |
| `disable_notification` | Send silently. |
| `protect_content` | Forbid forwarding and saving. |
| `message_thread_id` | Send into a forum topic. (`reply_*` shortcuts keep the topic automatically.) |
| `link_preview_options` | Control link previews (`{ is_disabled: true }`). |

A reply sent through a `reply_*` shortcut **stays inside the topic** of a forum group, and a reply to a *business* message is sent **on behalf of the business account**. You do not have to pass those ids.

## Long texts

Telegram messages hold at most 4,096 characters. `send_long_message` cuts a longer text at a blank line, then a line break, then a space (never inside an emoji), and sends the chunks in order. It resolves to one `Message` per chunk.

```js
const parts = await bot.send_long_message(chat_id, very_long_text);
// or, as a reply:
await msg.reply_long(very_long_text);
```

- `max_length` (1 to 4096) is an option.
- `reply_parameters` goes with the **first** message and `reply_markup` with the **last**.
- Messages to one chat are spaced 1 second apart ([Rate limiting](#rate-limiting)).

> [!WARNING]
> The text is split **as it is**. With a `parse_mode`, a tag or entity cut in two makes Telegram reject that chunk. Split formatted text yourself at safe points, or send long text without a parse mode.

## Editing, deleting, forwarding, copying

```js
const sent = await bot.send_message(chat_id, "Working...");

await bot.edit_message_text({ chat_id, message_id: sent.id }, "Done ✅");
await bot.edit_message_caption({ chat_id, message_id: photo.id }, "New caption");
await bot.edit_message_reply_markup({ chat_id, message_id: sent.id });          // removes the keyboard
await bot.forward_message(other_chat, chat_id, sent.id);
await bot.copy_message(other_chat, chat_id, sent.id);                          // like forward, without the "forwarded" label
await bot.delete_message(chat_id, sent.id);
```

The first argument of the `edit_*` methods is a **target**: `{ chat_id, message_id }` for a normal message or `{ inline_message_id }` for a message sent through inline mode. Inline messages resolve to `true`.

On a typed object these are one word: `sent.edit("Done ✅")`, `sent.delete()` ([Typed objects](08-typed-objects.md)).

## Answering

```js
await bot.answer_callback_query(q.id, { text: "Saved", show_alert: false });
await bot.answer_inline_query(iq.id, results, { cache_time: 60 });
```

You will almost always use `q.answer(...)` instead ([Buttons](10-buttons-and-inline.md)).

## Broadcast

`bot.broadcast(chat_ids, fn)` runs `fn(chat_id)` for every id, starting at most `per_second` calls a second (default 25; Telegram allows about 30 messages a second across all chats). **Failures are collected, not thrown.**

```js
const { sent, failed } = await bot.broadcast(chat_ids, (id) => bot.send_message(id, "Good morning"));

failed.forEach(({ chat_id, error }) => console.log(chat_id, error.description));   // for example 403: the user blocked the bot
```

If Telegram answers `429` even after the built-in retry, the broadcast pauses for the time it asks, **halves its speed**, tries that chat again (up to 3 tries), and speeds up again afterwards. It waits until every chat is done: 10,000 chats at 25 a second take 400 seconds, which may be longer than your function may run, so split long lists across several runs ([Tasks and broadcast](13-tasks-and-broadcast.md)).

## Rate limiting

Telegram allows about one message a second to a single chat, and about 30 a second overall. Coffeegram handles the common cases so you rarely think about it:

- **Per-chat spacing.** Sends, edits, forwards, copies and deletes to the **same chat** are queued and spaced one second apart. (`send_chat_action` is not.) Different chats run in parallel.
- **One retry after `429`.** When Telegram says "wait N seconds" with N at most 10, the call waits and retries once. A longer wait, or a failed retry, throws the `TelegramError`.
- **A wait budget of 20 seconds per update** (and per task) shared by the spacing and the retry waits. Once it is spent, sends go out without spacing and a `429` is thrown instead of retried, so a busy handler cannot sit in waits past your function's time limit.
- **15-second timeout** for every request to Telegram.

Practical advice:

- Sending several messages to one user in a row? Expect one second between them; that is the spacing at work. Combine them into one message when you can.
- Sending to many chats? Use `bot.broadcast`, not a loop.
- Loops that send to one chat inside a handler can use up the wait budget; build a single longer text or an album instead.

## Next

[Typed objects](08-typed-objects.md): the shortcuts that make most of this one line.
