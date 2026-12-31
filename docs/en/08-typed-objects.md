# Typed objects

<!-- nav -->
[← Previous: Sending](07-sending.md) · [Contents](README.md) · [Next: Formatting →](09-formatting.md)
<!-- /nav -->

Every update arrives as a **typed object**: a class with the Bot API fields as properties and, for the common cases, methods that do the obvious thing. `msg.reply("Hi")` instead of `bot.send_message(msg.chat.id, "Hi")`, `q.edit("Done")` instead of an `edit_message_text` call with ids.

- Every typed object keeps the original payload on `.raw`, and `JSON.stringify(obj)` gives it back.
- The classes written by hand (`Message`, `CallbackQuery`, `InlineQuery`, `User`, `Chat`, the chat members and the media classes) copy only the fields the library knows. A field that Telegram added later is on `.raw` until the library lists it. Many other types (a join request, for example) copy every field they receive.
- Options of every method are the Bot API's own, in snake_case. Every `reply_*` also takes `{ quote: true }`.
- A file is a `file_id` or an HTTPS URL.

## Message

### Properties

| Property | Type | Notes |
| --- | --- | --- |
| `id` | number | The message id (the Bot API calls it `message_id`). |
| `date` | `Date \| null` | When it was sent. |
| `chat` | `Chat` | Where it was sent. |
| `from` | `User \| null` | The sender (`null` in channels). |
| `sender_chat` | `Chat \| null` | The sending chat, for messages sent on behalf of a channel or group. |
| `text`, `caption` | `string \| null` | The text of a text message, or the caption of a media message. |
| `entities` | `MessageEntity[]` | Formatting of the text (or of the caption when there is no text). |
| `photo`, `photo_sizes` | `Photo \| null`, `Photo[] \| null` | `photo` is the **largest** size; `photo_sizes` has all of them. |
| `video`, `document`, `audio`, `voice`, `animation`, `video_note`, `sticker` | the media class or `null` | Each has `file_id`, `file_unique_id`, `file_size` and its own fields (`duration`, `width`, `file_name`, `mime_type`...). |
| `location`, `contact`, `venue`, `poll`, `dice` | the class or `null` | |
| `reply_to_message` | `Message \| null` | The message this one answers. |
| `media_group_id` | `string \| null` | Shared by the messages of one album. |
| `command`, `args`, `command_args`, `command_target`, `is_command` | | [Commands](04-handlers.md#commands). |
| `start_param` | `string \| null` | The parameter of a deep link (`/start ref-123` gives `"ref-123"`), or `null`. See [Start parameters](05-filters.md#start-parameters-deep-links). |
| `matches`, `params` | | [Regex captures](05-filters.md#regex-captures). |

### Replying

| Method | What it does |
| --- | --- |
| `reply(text)`, `reply_text(text)` | Send a text message to the chat (the two names are the same method). |
| `reply_photo`, `reply_video`, `reply_document`, `reply_audio`, `reply_voice`, `reply_animation`, `reply_sticker` | Send one file: `msg.reply_document(file_id, { caption: "Report" })`. |
| `reply_video_note(file_id)` | Send a round video (by `file_id` only). |
| `reply_media_group(media)` | Send an album of 2 to 10 `InputMedia` items; resolves to one `Message` per item. |
| `reply_poll(question, options)` | Send a poll or quiz. `options` are strings or `{ text }` objects. |
| `reply_dice(emoji)` | Send an animated 🎲 (default), 🎯, 🏀, ⚽, 🎳 or 🎰. The result is `.dice.value` of the returned message. |
| `reply_location(lat, lon)`, `reply_venue(lat, lon, title, address)`, `reply_contact(phone, first_name)` | Send a location, a venue or a contact. |
| `reply_long(text)` | Send a text longer than 4096 characters as several messages. |
| `reply_chat_action(action)` | Show "typing..." (default) or `upload_photo`, `record_voice`, ... for 5 seconds. |

```js
bot.on_message(filters.command("report"), async (msg) => {
  await msg.reply_chat_action("upload_document");
  await msg.reply_document("https://example.com/report.pdf", { caption: "Your report", quote: true });
});

bot.on_message(filters.command("poll"), (msg) =>
  msg.reply_poll("Best drink?", ["Coffee ☕", "Tea 🍵"], { is_anonymous: false }));
```

### Editing, moving and acting on a message

These work on **messages the bot sent** (a bot can edit only its own messages), except the chat actions, which need the bot's rights.

| Method | What it does |
| --- | --- |
| `edit(text)`, `edit_text(text)` | Edit the text of this message (the two names are the same method). |
| `edit_caption(caption)`, `edit_media(media)`, `edit_reply_markup(markup)` | Edit the caption, the media or the keyboard. `edit_reply_markup()` with no argument removes the keyboard. |
| `delete()`, `forward(chat_id)`, `copy(chat_id)` | Delete, forward or copy this message. |
| `pin(opts)`, `unpin()` | Pin or unpin: `msg.pin({ disable_notification: true })`. |
| `react(reaction)` | React as the bot: `msg.react("🔥")`. `null` or `[]` removes the reaction; pass a `ReactionType` object for a custom emoji. |
| `stop_poll()` | Stop the poll in this message; resolves to the final `Poll`. |
| `html()`, `markdown()` | The text with its formatting as Telegram HTML or MarkdownV2 ([Formatting](09-formatting.md)). Text messages only. |

```js
bot.on_message(filters.command("work"), async (msg) => {
  const status = await msg.reply("Working...");      // reply() resolves to the Message we sent
  await status.edit("Still working...");
  await status.react("🔥");
  await status.edit("Done ✅");
});
```

## CallbackQuery

The tap of an inline keyboard button.

| Property | Notes |
| --- | --- |
| `id`, `data`, `from` | The query id, the button's data, the user who tapped. |
| `message` | The message the button is attached to (`null` for inline messages). |
| `inline_message_id` | Set for buttons of inline messages. |
| `is_inline`, `is_game`, `game_short_name` | `is_inline` is true when the button belongs to an inline message; `is_game` when it belongs to a game. |
| `matches`, `params` | Captures from `callback_data` filters. |

| Method | What it does |
| --- | --- |
| `answer(text, opts)` | Answer the query: a short notice, or `{ show_alert: true }`, `{ url }`, `{ cache_time }`. |
| `answer_alert(text)`, `answer_url(url)`, `answer_game(url)` | Quick forms: a pop-up the user must close, a link to open (for example `t.me/your_bot?start=...`), a game to open. |
| `edit(text)`, `edit_text(text)` | Edit the text of the message of the button. Also works for buttons of inline messages. |
| `edit_caption`, `edit_media`, `edit_reply_markup` | Edit the caption, the media or the keyboard of the message of the button (or of the inline message). |
| `delete()`, `pin()`, `unpin()` | Delete, pin or unpin the message of the button. |
| `reply`, `reply_text`, `reply_photo`, `reply_video`, `reply_document`, `reply_audio`, `reply_voice`, `reply_animation`, `reply_sticker`, `reply_location` | Send something new into the chat of the button; `{ quote: true }` replies to the message of the button. |

An **inline message** is a message sent through inline mode. Its buttons have no `message` and so no chat: the `edit_*` methods work, while `delete`, `pin`, `unpin` and the `reply_*` methods throw a `TypeError` with a clear message. `answer_game` throws a `TypeError` for a button that is not a game's.

```js
bot.on_callback_query(filters.callback_data("buy"), async (q) => {
  if (q.is_inline) return q.answer_alert("Open the bot to buy.");
  await q.edit_reply_markup();             // the buttons disappear, so nobody taps twice
  await q.reply("Order received ☕", { quote: true });
  return q.answer();
});
```

## InlineQuery

| Member | What it does |
| --- | --- |
| `id`, `query`, `offset`, `from`, `chat_type`, `location` | The query as typed, the paging offset, the user, the kind of chat and (when asked for) the location. |
| `answer(results, opts)` | Answer the query with Bot API `InlineQueryResult` objects. |
| `paginate(results, { page_size })` | Cut a long list into pages (1 to 50 per page, default 20). It reads `q.offset` and returns `{ results, next_offset }`; `next_offset` is `""` on the last page. A bad offset is read as the first page. |

```js
bot.on_inline_query(filters.inline_query.prefix("items"), (q) => {
  const page = q.paginate(all_results, { page_size: 20 });
  return q.answer(page.results, { next_offset: page.next_offset, cache_time: 60 });
});
```

## User

| Member | Notes |
| --- | --- |
| `id`, `is_bot`, `first_name`, `last_name`, `username`, `language_code`, `is_premium` | Fields as in the Bot API. |
| `full_name` | First and last name joined. |
| `mention` | A mention of the user. |
| `send_message(text)` | Write to the user privately. Telegram refuses with `403` until the user has started the bot. |
| `profile_photos({ limit, offset })` | Resolves to `{ total_count, photos }`, each photo in several sizes (smallest first). |

## Chat

| Member | Notes |
| --- | --- |
| `id`, `type`, `title`, `username`, `first_name`, `last_name` | Fields as in the Bot API. |
| `is_private`, `is_group`, `is_channel` | Handy tests (`is_group` covers groups and supergroups). |
| `send_message(text)` | Send a message to the chat. |
| `get_member(user)` | A typed `ChatMember`. `user` is a user id or a `User`. |
| `get_admins()`, `get_member_count()` | The administrators (not counting bots) and the number of members. |
| `ban_member(user)`, `unban_member(user)`, `restrict_member(user, permissions)` | Manage members. |
| `leave()` | Make the bot leave the chat. |

`get_member`, `get_admins` and `get_member_count` ask Telegram, so their answer cannot be faked by a message.

## Other typed objects

| Object | Methods |
| --- | --- |
| `ChatJoinRequest` | `approve()`, `decline()`, `reply(text)` to write to the person who asked to join (allowed for 5 minutes, until the request is handled), `ban()`. |
| `PreCheckoutQuery` | `answer(ok, error_message)`, `approve()`, `decline(reason)`. `decline` has a default reason because Telegram requires one. |
| `ShippingQuery` | `answer(ok, opts)`, `approve(shipping_options)`, `decline(reason)`. |
| `ChosenInlineResult` | `edit_text`, `edit_caption`, `edit_media`, `edit_reply_markup` edit the inline message the result created. They throw a `TypeError` when `inline_message_id` is null: Telegram sends it only for results sent with an inline keyboard. |
| `ChatMemberUpdated` | `chat`, `from`, `date`, `old_chat_member`, `new_chat_member` ([Groups and members](11-groups-and-members.md)). |
| `MessageReactionUpdated` | `chat`, `message_id`, `user`, `old_reaction`, `new_reaction`. |
| `PollAnswer` | `poll_id`, `user`, `option_ids`. |

```js
bot.on_chat_join_request(async (r) => {
  await r.reply("Welcome! A moderator will approve you shortly.");   // allowed for 5 minutes
  await r.approve();
});

bot.on_pre_checkout_query((q) => (in_stock(q.invoice_payload) ? q.approve() : q.decline("Sold out")));
```

## Bot: the same things by ids

For when you have ids instead of an object (a scheduled task, a broadcast):

| Method | What it does |
| --- | --- |
| `send_poll(chat_id, question, options)`, `send_dice(chat_id, emoji)`, `send_contact(chat_id, phone, first_name)`, `send_venue(chat_id, lat, lon, title, address)`, `send_video_note(chat_id, file_id)` | Each resolves to the `Message`. |
| `edit_message_caption(target, caption)`, `edit_message_media(target, media)`, `edit_message_reply_markup(target, markup)` | `target` is `{ chat_id, message_id }` or `{ inline_message_id }`; inline messages resolve to `true`. |
| `pin_message(chat_id, message_id)`, `unpin_message(chat_id, message_id)`, `set_reaction(chat_id, message_id, reaction)` | Pin, unpin, or react (`null` removes the reaction). |
| `ban_chat_member`, `unban_chat_member`, `restrict_chat_member(chat_id, user_id, permissions)` | Manage members (the bot needs the right to restrict members). |
| `get_chat(chat_id)`, `get_chat_member(chat_id, user_id)` | A typed `Chat`, and a typed `ChatMember` whose `status` is `creator`, `administrator`, `member`, `restricted`, `left` or `kicked`. |

## Which one should I use?

| Situation | Use |
| --- | --- |
| Answering the update you are handling | The shortcut on the object: `msg.reply(...)`, `q.edit(...)`. |
| Several steps on one message you sent | Keep the `Message` that `reply()` returned and call methods on it. |
| Work with stored ids (tasks, broadcasts, other chats) | The `bot.*` method. |
| A Bot API method without a shortcut | `bot.call("methodName", params)`. |

Every method on this page has a runnable example in [the examples](18-examples.md).

## Next

[Formatting](09-formatting.md): bold, links, and saving messages with their formatting.
