# مثال‌ها

[English](README.md) | **فارسی**

نه ربات کوچک که هرکدام به‌تنهایی اجراشدنی است و هر متد شیءهای تایپ‌شده (`Message`، `CallbackQuery`، `InlineQuery`، `User`، `Chat`، `ChatJoinRequest`،
`PreCheckoutQuery`، `ShippingQuery`، `ChosenInlineResult`) و `Bot` را نشان می‌دهد، به‌علاوهٔ فیلترهایی که دیپ‌لینک و دکمه می‌سازند. در [راهنما](../docs/fa/README.md) توضیح داده شده‌اند.

یک مثال را از پروژه‌ای اجرا کنید که `coffeegram` در آن نصب است: در این مخزن نصبش کنید (`npm install`)، یا فایل را کنار کد خودتان کپی کنید.

```sh
npm install
BOT_TOKEN=<production bot token> DEV_TOKEN=<development bot token> node examples/01-replies.js
```

هرکدام مثل README روی ربات توسعه با لانگ‌پولینگ اجرا می‌شود. جایی که یک مثال فایل لازم دارد از آدرس `https://example.com/...` استفاده می‌کند:
آن را با فایل خودتان یا یک `file_id` عوض کنید. کامنت‌های داخل کد انگلیسی هستند.

| مثال | چه نشان می‌دهد | متدها |
| --- | --- | --- |
| [`01-replies.js`](01-replies.js) | پس فرستادن فایل، آلبوم، «در حال تایپ...»، متن بسیار بلند | `Message.reply`، `reply_document`، `reply_audio`، `reply_voice`، `reply_animation`، `reply_sticker`، `reply_video_note`، `reply_media_group`، `reply_chat_action`، `reply_long`؛ `Bot.send_video_note` |
| [`02-polls-dice-places.js`](02-polls-dice-places.js) | نظرسنجی، کوییز، تاس، مخاطب، مکان با آدرس، بستن نظرسنجی | `Message.reply_poll`، `reply_dice`، `reply_contact`، `reply_venue`، `stop_poll`؛ `Bot.send_poll`، `send_dice`، `send_contact`، `send_venue` |
| [`03-edit-and-pin.js`](03-edit-and-pin.js) | ویرایش، پین و واکنش به پیام‌ها، روی شیءها و با شناسه | `Message.edit`، `edit_caption`، `edit_media`، `edit_reply_markup`، `pin`، `unpin`، `react`؛ `Bot.edit_message_caption`، `edit_message_media`، `edit_message_reply_markup`، `pin_message`، `unpin_message`، `set_reaction` |
| [`04-buttons.js`](04-buttons.js) | هر کاری که یک دکمه می‌تواند | `CallbackQuery.answer_alert`، `answer_url`، `answer_game`، `edit`، `edit_caption`، `edit_media`، `edit_reply_markup`، `delete`، `pin`، `unpin`، `reply`، `reply_text`، `reply_photo`، `reply_video`، `reply_document`، `reply_audio`، `reply_voice`، `reply_animation`، `reply_sticker`، `reply_location`، `is_inline`، `is_game`، `game_short_name` |
| [`05-inline.js`](05-inline.js) | حالت اینلاین با 120 نتیجه در صفحه‌ها، و آنچه بعد از انتخاب یکی اتفاق می‌افتد | `InlineQuery.paginate`؛ `ChosenInlineResult.edit_text`، `edit_caption`، `edit_media`، `edit_reply_markup` |
| [`06-saving-text.js`](06-saving-text.js) | نگه داشتن پیام قالب‌دار و فرستادن دوبارهٔ آن | `Message.html`، `markdown` |
| [`07-groups.js`](07-groups.js) | ادمین‌ها، بن‌ها، محدودیت‌ها، درخواست‌های عضویت، کانال‌ها | `Chat.is_private`، `is_group`، `is_channel`، `send_message`، `get_member`، `get_admins`، `get_member_count`، `ban_member`، `unban_member`، `restrict_member`، `leave`؛ `ChatJoinRequest.reply`، `ban`؛ `Bot.get_chat`، `get_chat_member`، `ban_chat_member`، `unban_chat_member`، `restrict_chat_member` |
| [`08-users-and-payments.js`](08-users-and-payments.js) | نوشتن خصوصی به کاربر، عکس پروفایل، جواب‌هایی که پرداخت لازم دارد | `User.send_message`، `profile_photos`؛ `PreCheckoutQuery.approve`، `decline`؛ `ShippingQuery.approve`، `decline` |
| [`09-deep-links.js`](09-deep-links.js) | دیپ‌لینک‌ها و روت‌ها: لینک رفرال و آیتم، دکمه‌های `switch_inline_query`، دکمه‌های سفارش، همه با یک تعریف ساخته و تطبیق داده می‌شوند | `filters.start`، `start.prefix`، `start.route`، `start.empty`، `start.any`، `start.link`؛ `filters.inline_query.route`؛ `filters.callback_data.route`؛ `route.build`؛ `Message.start_param` |

پوشهٔ `testing/` یک ربات کوچک با مجموعه‌تست کامل است (صفحهٔ [تست](../docs/fa/19-testing.md) را ببینید). برای بررسی اینکه همهٔ مثال‌ها هنوز کار می‌کنند، `npm run test:examples` را اجرا کنید.
