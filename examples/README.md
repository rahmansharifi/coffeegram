# Examples

Nine small bots, each one runnable on its own, that show every method of the typed objects (`Message`, `CallbackQuery`, `InlineQuery`, `User`, `Chat`, `ChatJoinRequest`,
`PreCheckoutQuery`, `ShippingQuery`, `ChosenInlineResult`) and of `Bot`, and the filters that build deep links and buttons. They are described in [the guide](../docs/en/README.md) ([فارسی](README.fa.md)).

Run an example from a project where `coffeegram` is installed: install it in this repository (`npm install`), or copy the file next to your code.

```sh
npm install
BOT_TOKEN=<production bot token> DEV_TOKEN=<development bot token> node examples/01-replies.js
```

Each one runs on the development bot by long polling, as in the README. Where an example needs a file, it uses an `https://example.com/...` address:
replace it with your own file, or with a `file_id`.

| Example | What it shows | Methods |
| --- | --- | --- |
| [`01-replies.js`](01-replies.js) | Send a file back, an album, "typing...", a very long text | `Message.reply`, `reply_document`, `reply_audio`, `reply_voice`, `reply_animation`, `reply_sticker`, `reply_video_note`, `reply_media_group`, `reply_chat_action`, `reply_long`; `Bot.send_video_note` |
| [`02-polls-dice-places.js`](02-polls-dice-places.js) | Polls, quizzes, dice, contacts, venues, closing a poll | `Message.reply_poll`, `reply_dice`, `reply_contact`, `reply_venue`, `stop_poll`; `Bot.send_poll`, `send_dice`, `send_contact`, `send_venue` |
| [`03-edit-and-pin.js`](03-edit-and-pin.js) | Edit, pin and react to messages, on the objects and by ids | `Message.edit`, `edit_caption`, `edit_media`, `edit_reply_markup`, `pin`, `unpin`, `react`; `Bot.edit_message_caption`, `edit_message_media`, `edit_message_reply_markup`, `pin_message`, `unpin_message`, `set_reaction` |
| [`04-buttons.js`](04-buttons.js) | Everything a button can do | `CallbackQuery.answer_alert`, `answer_url`, `answer_game`, `edit`, `edit_caption`, `edit_media`, `edit_reply_markup`, `delete`, `pin`, `unpin`, `reply`, `reply_text`, `reply_photo`, `reply_video`, `reply_document`, `reply_audio`, `reply_voice`, `reply_animation`, `reply_sticker`, `reply_location`, `is_inline`, `is_game`, `game_short_name` |
| [`05-inline.js`](05-inline.js) | Inline mode with 120 results in pages, and what happens when one is chosen | `InlineQuery.paginate`; `ChosenInlineResult.edit_text`, `edit_caption`, `edit_media`, `edit_reply_markup` |
| [`06-saving-text.js`](06-saving-text.js) | Keep a formatted message and send it again | `Message.html`, `markdown` |
| [`07-groups.js`](07-groups.js) | Admins, bans, restrictions, join requests, channels | `Chat.is_private`, `is_group`, `is_channel`, `send_message`, `get_member`, `get_admins`, `get_member_count`, `ban_member`, `unban_member`, `restrict_member`, `leave`; `ChatJoinRequest.reply`, `ban`; `Bot.get_chat`, `get_chat_member`, `ban_chat_member`, `unban_chat_member`, `restrict_chat_member` |
| [`08-users-and-payments.js`](08-users-and-payments.js) | Write to a user privately, profile photos, the answers a payment needs | `User.send_message`, `profile_photos`; `PreCheckoutQuery.approve`, `decline`; `ShippingQuery.approve`, `decline` |
| [`09-deep-links.js`](09-deep-links.js) | Deep links and routes: referral and item links, `switch_inline_query` buttons, order buttons, all built and matched by one definition | `filters.start`, `start.prefix`, `start.route`, `start.empty`, `start.any`, `start.link`; `filters.inline_query.route`; `filters.callback_data.route`; `route.build`; `Message.start_param` |

`testing/` is a tiny bot with a complete test suite (see the [Testing](../docs/en/19-testing.md) page). To check that every example still works, run `npm run test:examples`.
