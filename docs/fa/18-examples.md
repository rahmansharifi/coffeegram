# مثال‌ها

<!-- nav -->
[قبلی: create-coffeegram](17-create-coffeegram.md) · [فهرست](README.md) · [بعدی: تست](19-testing.md)
<!-- /nav -->

پوشهٔ [`examples`](../../examples/README.fa.md) این مخزن **نه ربات کوچک** دارد. با هم **هر متدی** را که این راهنما برای شیءهای تایپ‌شده و برای ربات توضیح می‌دهد صدا می‌زنند و فیلترهایی را که دیپ‌لینک و دکمه می‌سازند به کار می‌برند. هرکدام به‌تنهایی اجراشدنی است.

## اجرای یک مثال

یک مثال را از پروژه‌ای اجرا کنید که `coffeegram` در آن نصب است: فایل را کنار کد خودتان کپی کنید، یا بسته را اینجا نصب کنید.

```sh
npm install coffeegram
BOT_TOKEN=<production bot token> DEV_TOKEN=<development bot token> node examples/01-replies.js
```

هرکدام روی ربات **توسعه** با لانگ‌پولینگ اجرا می‌شود، مثل [شروع سریع](02-quick-start.md). جایی که یک مثال فایل لازم دارد از یک آدرس `https://example.com/...` استفاده می‌کند: آن را با فایل خودتان یا یک `file_id` عوض کنید.

## نه مثال

| مثال | چه نشان می‌دهد | بیشتر بخوانید |
| --- | --- | --- |
| [`01-replies.js`](../../examples/01-replies.js) | پس فرستادن فایل، آلبوم، «در حال تایپ...»، متن بسیار بلند، نقل‌قول. | [شیءهای تایپ‌شده](08-typed-objects.md) |
| [`02-polls-dice-places.js`](../../examples/02-polls-dice-places.js) | نظرسنجی، کوییز، تاس، مخاطب، مکان با آدرس، بستن نظرسنجی؛ همان‌ها با شناسهٔ چت از `bot.send_*`. | [شیءهای تایپ‌شده](08-typed-objects.md) |
| [`03-edit-and-pin.js`](../../examples/03-edit-and-pin.js) | ویرایش، پین و واکنش به پیام‌ها، روی شیءها و با شناسه. | [ارسال](07-sending.md) |
| [`04-buttons.js`](../../examples/04-buttons.js) | هر کاری که یک دکمه می‌تواند: پنجره‌های هشدار، لینک، ویرایش، حذف، پاسخ با فایل، دکمه‌های بازی و اینلاین. | [دکمه‌ها و حالت اینلاین](10-buttons-and-inline.md) |
| [`05-inline.js`](../../examples/05-inline.js) | حالت اینلاین با 120 نتیجه در صفحه‌ها، و ویرایش پیام یک نتیجهٔ انتخاب‌شده. | [دکمه‌ها و حالت اینلاین](10-buttons-and-inline.md) |
| [`06-saving-text.js`](../../examples/06-saving-text.js) | نگه داشتن یک پیام قالب‌دار و فرستادن دوبارهٔ آن، با `html()` و `markdown()`. | [قالب‌بندی](09-formatting.md) |
| [`07-groups.js`](../../examples/07-groups.js) | ادمین‌ها، بن‌ها، محدودیت‌ها، اخراج‌ها، درخواست‌های عضویت و کانال‌ها. | [گروه‌ها و اعضا](11-groups-and-members.md) |
| [`08-users-and-payments.js`](../../examples/08-users-and-payments.js) | نوشتن خصوصی به کاربر، عکس پروفایل، و جواب‌هایی که پرداخت لازم دارد. | [پرداخت‌ها و مینی‌اپ‌ها](12-payments-and-mini-apps.md) |
| [`09-deep-links.js`](../../examples/09-deep-links.js) | لینک رفرال و آیتم، دکمه‌های `switch_inline_query` و دکمه‌های سفارش، هرکدام با یک روت ساخته و تطبیق داده می‌شود. | [فیلترها](05-filters.md) |

مورد دهم، پوشهٔ [`examples/testing`](../../examples/testing)، یک ربات کوچک با مجموعه‌تست کامل است: [تست](19-testing.md) را ببینید.

## کدام متد کجا نشان داده شده

| کلاس | متدها | مثال |
| --- | --- | --- |
| `Message` | `reply`، `reply_document`، `reply_audio`، `reply_voice`، `reply_animation`، `reply_sticker`، `reply_video_note`، `reply_media_group`، `reply_chat_action`، `reply_long` | 01 |
| `Message` | `reply_poll`، `reply_dice`، `reply_contact`، `reply_venue`، `stop_poll` | 02 |
| `Message` | `edit`، `edit_caption`، `edit_media`، `edit_reply_markup`، `pin`، `unpin`، `react` | 03 |
| `Message` | `html`، `markdown` | 06 |
| `CallbackQuery` | `answer_alert`، `answer_url`، `answer_game`، `edit`، `edit_caption`، `edit_media`، `edit_reply_markup`، `delete`، `pin`، `unpin`، `reply`، `reply_text`، `reply_photo`، `reply_video`، `reply_document`، `reply_audio`، `reply_voice`، `reply_animation`، `reply_sticker`، `reply_location`، `is_inline`، `is_game`، `game_short_name` | 04 |
| `InlineQuery`، `ChosenInlineResult` | `paginate`؛ `edit_text`، `edit_caption`، `edit_media`، `edit_reply_markup` | 05 |
| `Chat`، `ChatJoinRequest` | `is_private`، `is_group`، `is_channel`، `send_message`، `get_member`، `get_admins`، `get_member_count`، `ban_member`، `unban_member`، `restrict_member`، `leave`؛ `reply`، `ban` | 07 |
| `User`، `PreCheckoutQuery`، `ShippingQuery` | `send_message`، `profile_photos`؛ `approve`، `decline` | 08 |
| فیلترها | `filters.start` (`prefix`، `route`، `empty`، `any`، `link`)، `filters.inline_query.route`، `filters.callback_data.route`، `route.build`، `Message.start_param` | 09 |
| `Bot` | `send_poll`، `send_dice`، `send_contact`، `send_venue`، `send_video_note`، `edit_message_caption`، `edit_message_media`، `edit_message_reply_markup`، `pin_message`، `unpin_message`، `set_reaction`، `ban_chat_member`، `unban_chat_member`، `restrict_chat_member`، `get_chat`، `get_chat_member` | 01، 02، 03، 07 |

## مثال‌ها چطور بررسی می‌شوند

یک اسکریپت در این مخزن، `scripts/test-examples.js`، هر مثال را بارگذاری می‌کند، آپدیت‌های واقع‌گرایانه را از طریق یک **Bot API شبیه‌سازی‌شده (mock)** به آن می‌دهد و دو چیز را بررسی می‌کند: هر یک از 81 متد و 6 ویژگی فهرست‌شده در `scripts/methods.json` مستقیماً توسط کد مثال صدا زده شده، و هیچ هندلری خطا نمی‌دهد. بعد از `npm install` با `npm run test:examples` اجرایش کنید.

## بعدی

[تست](19-testing.md).
