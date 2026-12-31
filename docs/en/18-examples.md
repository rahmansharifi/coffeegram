# Examples

<!-- nav -->
[← Previous: create-coffeegram](17-create-coffeegram.md) · [Contents](README.md) · [Next: Testing →](19-testing.md)
<!-- /nav -->

The [`examples`](../../examples/README.md) folder of this repository has **nine small bots**. Together they call **every method** that this guide describes for typed objects and for the bot, and use the filters that build deep links and buttons. Each one is runnable on its own.

## Running an example

Run an example from a project where `coffeegram` is installed: copy the file next to your code, or install the package here.

```sh
npm install coffeegram
BOT_TOKEN=<production bot token> DEV_TOKEN=<development bot token> node examples/01-replies.js
```

Each runs on the **development** bot by long polling, as in the [Quick start](02-quick-start.md). Where an example needs a file, it uses an `https://example.com/...` address: replace it with your own file or a `file_id`.

## The nine examples

| Example | What it shows | Learn more |
| --- | --- | --- |
| [`01-replies.js`](../../examples/01-replies.js) | Send a file back, an album, "typing...", a very long text, a quote. | [Typed objects](08-typed-objects.md#replying) |
| [`02-polls-dice-places.js`](../../examples/02-polls-dice-places.js) | Polls, quizzes, dice, contacts, venues, closing a poll; the same by chat id with `bot.send_*`. | [Typed objects](08-typed-objects.md) |
| [`03-edit-and-pin.js`](../../examples/03-edit-and-pin.js) | Edit, pin and react to messages, on the objects and by ids. | [Sending](07-sending.md#editing-deleting-forwarding-copying) |
| [`04-buttons.js`](../../examples/04-buttons.js) | Everything a button can do: alerts, links, edits, deletes, replies with files, game and inline buttons. | [Buttons and inline mode](10-buttons-and-inline.md) |
| [`05-inline.js`](../../examples/05-inline.js) | Inline mode with 120 results in pages, and editing the message of a chosen result. | [Buttons and inline mode](10-buttons-and-inline.md#inline-mode) |
| [`06-saving-text.js`](../../examples/06-saving-text.js) | Keep a formatted message and send it again, with `html()` and `markdown()`. | [Formatting](09-formatting.md) |
| [`07-groups.js`](../../examples/07-groups.js) | Admins, bans, restrictions, kicks, join requests and channels. | [Groups and members](11-groups-and-members.md) |
| [`08-users-and-payments.js`](../../examples/08-users-and-payments.js) | Write to a user privately, profile photos, and the answers a payment needs. | [Payments and Mini Apps](12-payments-and-mini-apps.md) |
| [`09-deep-links.js`](../../examples/09-deep-links.js) | Referral and item links, `switch_inline_query` buttons and order buttons, each built and matched by one route. | [Filters](05-filters.md#start-parameters-deep-links) |

A tenth entry, the folder [`examples/testing`](../../examples/testing), is a tiny bot with a complete test suite: see [Testing](19-testing.md).

## Which method is shown where

| Class | Methods | Example |
| --- | --- | --- |
| `Message` | `reply`, `reply_document`, `reply_audio`, `reply_voice`, `reply_animation`, `reply_sticker`, `reply_video_note`, `reply_media_group`, `reply_chat_action`, `reply_long` | 01 |
| `Message` | `reply_poll`, `reply_dice`, `reply_contact`, `reply_venue`, `stop_poll` | 02 |
| `Message` | `edit`, `edit_caption`, `edit_media`, `edit_reply_markup`, `pin`, `unpin`, `react` | 03 |
| `Message` | `html`, `markdown` | 06 |
| `CallbackQuery` | `answer_alert`, `answer_url`, `answer_game`, `edit`, `edit_caption`, `edit_media`, `edit_reply_markup`, `delete`, `pin`, `unpin`, `reply`, `reply_text`, `reply_photo`, `reply_video`, `reply_document`, `reply_audio`, `reply_voice`, `reply_animation`, `reply_sticker`, `reply_location`, `is_inline`, `is_game`, `game_short_name` | 04 |
| `InlineQuery`, `ChosenInlineResult` | `paginate`; `edit_text`, `edit_caption`, `edit_media`, `edit_reply_markup` | 05 |
| `Chat`, `ChatJoinRequest` | `is_private`, `is_group`, `is_channel`, `send_message`, `get_member`, `get_admins`, `get_member_count`, `ban_member`, `unban_member`, `restrict_member`, `leave`; `reply`, `ban` | 07 |
| `User`, `PreCheckoutQuery`, `ShippingQuery` | `send_message`, `profile_photos`; `approve`, `decline` | 08 |
| Filters | `filters.start` (`prefix`, `route`, `empty`, `any`, `link`), `filters.inline_query.route`, `filters.callback_data.route`, `route.build`, `Message.start_param` | 09 |
| `Bot` | `send_poll`, `send_dice`, `send_contact`, `send_venue`, `send_video_note`, `edit_message_caption`, `edit_message_media`, `edit_message_reply_markup`, `pin_message`, `unpin_message`, `set_reaction`, `ban_chat_member`, `unban_chat_member`, `restrict_chat_member`, `get_chat`, `get_chat_member` | 01, 02, 03, 07 |

## How the examples are checked

A script in this repository, `scripts/test-examples.js`, loads each example, feeds it realistic updates through a **mocked Bot API**, and checks two things: every one of the 81 methods and 6 properties listed in `scripts/methods.json` is called directly by example code, and no handler throws. Run it after `npm install` with `npm run test:examples`.

## Next

[Testing](19-testing.md).
