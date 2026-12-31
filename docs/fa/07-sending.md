# ارسال

<!-- nav -->
[قبلی: کانتکست‌ها](06-contexts.md) · [فهرست](README.md) · [بعدی: شیءهای تایپ‌شده](08-typed-objects.md)
<!-- /nav -->

هر چیزی که ربات شما می‌گوید از Bot API می‌گذرد. این صفحه متدهای `bot`، نحوهٔ کار فایل‌ها و گزینه‌ها، متن‌های بلند، ارسال همگانی و محدودیت نرخی که پشت صحنه اتفاق می‌افتد را پوشش می‌دهد. فرم‌های کوتاه‌تر روی شیءهای تایپ‌شده (`msg.reply(...)`) در [شیءهای تایپ‌شده](08-typed-objects.md) هستند.

## قاعده‌های هر فراخوانی

- **همهٔ پارامترها snake_case هستند**، مثل Bot API. کلیدی مثل `parseMode` یک `TypeError` می‌دهد که املای درست (`parse_mode`) را نام می‌برد. این بررسی کلیدهای تو در تو را هم می‌گیرد.
- برای `reply_markup`، نتیجه‌های اینلاین و گروه‌های رسانه **شیءهای ساده** بدهید، و برای `parse_mode` رشته‌های ساده مثل `"HTML"`.
- هر فراخوانی به چیزی که تلگرام برمی‌گرداند resolve می‌شود، و اگر شیء تایپ‌شده‌ای وجود داشته باشد داخل آن پیچیده می‌شود (`send_message` به یک `Message` resolve می‌شود).
- فراخوانی ناموفق یک [`TelegramError`](15-errors-and-limits.md) پرتاب می‌کند.

## متدهای روی ربات

| متد | چه چیزی می‌فرستد یا چه می‌کند |
| --- | --- |
| `send_message`، `send_photo`، `send_video`، `send_document`، `send_audio`، `send_voice`، `send_animation`، `send_sticker`، `send_location`، `send_media_group`، `send_chat_action` | ارسال. |
| `send_poll`، `send_dice`، `send_contact`، `send_venue`، `send_video_note` | ارسال نظرسنجی، تاس، مخاطب، مکان با آدرس یا ویدیوی گرد. |
| `send_long_message` | ارسال متنی بیش از 4,096 نویسه به‌صورت چند پیام. |
| `edit_message_text`، `edit_message_caption`، `edit_message_media`، `edit_message_reply_markup` | ویرایش یک پیام. |
| `delete_message`، `forward_message`، `copy_message` | حذف، فوروارد یا کپی. |
| `pin_message`، `unpin_message`، `set_reaction` | پین، آن‌پین یا واکنش از طرف ربات. |
| `ban_chat_member`، `unban_chat_member`، `restrict_chat_member`، `get_chat`، `get_chat_member` | اعضا و چت‌ها. |
| `answer_callback_query`، `answer_inline_query` | پاسخ دادن. |
| `get_me`، `get_file` | اطلاعات (`get_file` مقدار `file_path` را برمی‌گرداند). |
| `set_webhook`، `allowed_updates()` | ثبت وب‌هوک. |
| `call(method, params)` | هر متد دیگر Bot API. |

```js
await bot.send_message(chat_id, "<b>Hello</b>", {
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: [[{ text: "Buy", callback_data: "buy:42" }]] },
});

await bot.send_photo(chat_id, "https://example.com/cat.jpg", { caption: "A cat" });
await bot.send_location(chat_id, 52.5163, 13.3777);
await bot.send_chat_action(chat_id, "typing");
```

`chat_id` یک عدد است، یا `@username` یک کانال یا سوپرگروه عمومی.

### هر متد دیگر

برای متد Bot API که میان‌بر ندارد، `bot.call(method, params)`:

```js
await bot.call("setMyCommands", { commands: [{ command: "start", description: "Begin" }] });
await bot.call("setChatTitle", { chat_id, title: "New title" });
const count = await bot.call("getChatMemberCount", { chat_id });
```

`call` به `result` خام پاسخ تلگرام resolve می‌شود (بدون پیچیدن در تایپ). پارامترهایش از همان قاعدهٔ snake_case پیروی می‌کنند.

## فایل‌ها

Coffeegram درخواست‌ها را به‌صورت JSON می‌فرستد، پس فایل همیشه یکی از این‌هاست:

| چه می‌دهید | تلگرام چه می‌کند |
| --- | --- |
| یک **`file_id`** که قبلاً گرفته‌اید (`msg.photo.file_id`) | فایل را بدون آپلود دوباره می‌فرستد. سریع‌ترین و رایگان. |
| یک **URL با HTTPS** | خودش فایل را دانلود می‌کند (طبق تلگرام تا 5 مگابایت برای عکس و 20 مگابایت برای نوع‌های دیگر). |

آپلود فایل از دیسک (multipart) پشتیبانی نمی‌شود. برای استفادهٔ مجدد از یک فایل، آن را یک بار به راه دیگری بفرستید، `file_id` آن را نگه دارید و از آن به بعد شناسه را بفرستید.

```js
bot.on_message(filters.photo, (msg) => {
  const photo = msg.photo;            // the largest size
  return msg.reply_photo(photo.file_id, { caption: `${photo.width}x${photo.height}` });
});
```

متدهایی که فایل می‌گیرند یک شیء رسانهٔ دریافت‌شده را هم می‌پذیرند (`bot.send_video_note(chat_id, msg.video_note)`)؛ کتابخانه `file_id` آن را می‌خواند.

برای **دانلود** فایلی که کاربر فرستاده، `get_file` را صدا بزنید و خودتان از تلگرام بگیریدش:

```js
const file = await bot.get_file(msg.document.file_id);          // has file_path
// https://api.telegram.org/file/bot<TOKEN>/<file_path>  (the URL contains your token: never log it or show it)
```

## گزینه‌هایی که زیاد استفاده می‌کنید

| گزینه | معنی |
| --- | --- |
| `parse_mode` | `"HTML"` یا `"MarkdownV2"` ([قالب‌بندی](09-formatting.md)). |
| `reply_markup` | کیبورد اینلاین، کیبورد پاسخ، `remove_keyboard` یا `force_reply` ([دکمه‌ها](10-buttons-and-inline.md)). |
| `quote: true` | گزینهٔ خود Coffeegram روی میان‌برهای `reply_*`: پاسخ به پیامی که جواب داده می‌شود. |
| `reply_parameters` | فرم خود Bot API (`{ message_id }`) وقتی از `bot.send_*` استفاده می‌کنید. |
| `disable_notification` | ارسال بی‌صدا. |
| `protect_content` | ممنوع کردن فوروارد و ذخیره. |
| `message_thread_id` | ارسال به یک تاپیک فروم. (میان‌برهای `reply_*` تاپیک را خودکار نگه می‌دارند.) |
| `link_preview_options` | کنترل پیش‌نمایش لینک (`{ is_disabled: true }`). |

پاسخی که با یک میان‌بر `reply_*` ارسال شود **در تاپیک** یک گروه فروم می‌ماند و پاسخ به پیام *بیزینس* **از طرف حساب بیزینس** ارسال می‌شود. لازم نیست این شناسه‌ها را بدهید.

## متن‌های بلند

پیام‌های تلگرام حداکثر 4,096 نویسه دارند. `send_long_message` متن بلندتر را در یک خط خالی، بعد در یک شکست خط، بعد در یک فاصله (هرگز وسط یک ایموجی) می‌برد و تکه‌ها را به ترتیب می‌فرستد. به ازای هر تکه یک `Message` resolve می‌شود.

```js
const parts = await bot.send_long_message(chat_id, very_long_text);
// or, as a reply:
await msg.reply_long(very_long_text);
```

- `max_length` (از 1 تا 4096) یک گزینه است.
- `reply_parameters` با **اولین** پیام و `reply_markup` با **آخرین** پیام می‌رود.
- پیام‌های یک چت 1 ثانیه از هم فاصله دارند ([محدودیت نرخ](#محدودیت-نرخ)).

> [!WARNING]
> متن **همان‌طور که هست** تقسیم می‌شود. با `parse_mode`، تگ یا entity دوپاره‌شده باعث می‌شود تلگرام آن تکه را رد کند. متن قالب‌دار را خودتان در نقطه‌های امن تقسیم کنید، یا متن بلند را بدون parse mode بفرستید.

## ویرایش، حذف، فوروارد، کپی

```js
const sent = await bot.send_message(chat_id, "Working...");

await bot.edit_message_text({ chat_id, message_id: sent.id }, "Done ✅");
await bot.edit_message_caption({ chat_id, message_id: photo.id }, "New caption");
await bot.edit_message_reply_markup({ chat_id, message_id: sent.id });          // removes the keyboard
await bot.forward_message(other_chat, chat_id, sent.id);
await bot.copy_message(other_chat, chat_id, sent.id);                          // like forward, without the "forwarded" label
await bot.delete_message(chat_id, sent.id);
```

آرگومان اول متدهای `edit_*` یک **هدف** است: `{ chat_id, message_id }` برای پیام معمولی یا `{ inline_message_id }` برای پیامی که از حالت اینلاین فرستاده شده. پیام‌های اینلاین به `true` resolve می‌شوند.

روی یک شیء تایپ‌شده این‌ها یک کلمه‌اند: `sent.edit("Done ✅")`، `sent.delete()` ([شیءهای تایپ‌شده](08-typed-objects.md)).

## پاسخ دادن

```js
await bot.answer_callback_query(q.id, { text: "Saved", show_alert: false });
await bot.answer_inline_query(iq.id, results, { cache_time: 60 });
```

تقریباً همیشه به‌جای این‌ها از `q.answer(...)` استفاده می‌کنید ([دکمه‌ها](10-buttons-and-inline.md)).

## ارسال همگانی (Broadcast)

`bot.broadcast(chat_ids, fn)` برای هر شناسه `fn(chat_id)` را اجرا می‌کند و در هر ثانیه حداکثر `per_second` فراخوانی شروع می‌کند (پیش‌فرض 25؛ تلگرام حدود 30 پیام در ثانیه را در همهٔ چت‌ها اجازه می‌دهد). **شکست‌ها جمع می‌شوند، پرتاب نمی‌شوند.**

```js
const { sent, failed } = await bot.broadcast(chat_ids, (id) => bot.send_message(id, "Good morning"));

failed.forEach(({ chat_id, error }) => console.log(chat_id, error.description));   // for example 403: the user blocked the bot
```

اگر تلگرام حتی بعد از تلاش مجدد داخلی `429` بدهد، ارسال همگانی به اندازه‌ای که تلگرام می‌خواهد مکث می‌کند، **سرعتش را نصف می‌کند**، همان چت را دوباره امتحان می‌کند (تا 3 بار) و بعد دوباره سرعت می‌گیرد. تا تمام شدن همهٔ چت‌ها صبر می‌کند: 10,000 چت با 25 در ثانیه 400 ثانیه طول می‌کشد که ممکن است بیشتر از زمان مجاز تابع شما باشد، پس فهرست‌های طولانی را بین چند اجرا تقسیم کنید ([تسک‌ها و ارسال همگانی](13-tasks-and-broadcast.md)).

## محدودیت نرخ

تلگرام حدود یک پیام در ثانیه به هر چت و حدود 30 در ثانیه در مجموع اجازه می‌دهد. Coffeegram حالت‌های رایج را اداره می‌کند تا کمتر به آن فکر کنید:

- **فاصله‌گذاری برای هر چت.** ارسال، ویرایش، فوروارد، کپی و حذف به **یک چت** در صف می‌روند و یک ثانیه از هم فاصله دارند. (`send_chat_action` شامل نمی‌شود.) چت‌های متفاوت موازی اجرا می‌شوند.
- **یک بار تلاش مجدد بعد از `429`.** وقتی تلگرام می‌گوید «N ثانیه صبر کن» و N حداکثر 10 است، فراخوانی صبر می‌کند و یک بار دوباره امتحان می‌شود. انتظار طولانی‌تر یا تلاش مجدد ناموفق `TelegramError` را پرتاب می‌کند.
- **بودجهٔ انتظار 20 ثانیه برای هر آپدیت** (و هر تسک) که بین فاصله‌گذاری و انتظارهای تلاش مجدد مشترک است. وقتی تمام شد، ارسال‌ها بدون فاصله می‌روند و `429` به‌جای تلاش مجدد پرتاب می‌شود، تا یک هندلر پرکار نتواند از محدودیت زمانی تابع شما بیشتر در انتظار بماند.
- **تایم‌اوت 15 ثانیه‌ای** برای هر درخواست به تلگرام.

توصیهٔ عملی:

- چند پیام پشت‌سرهم به یک کاربر می‌فرستید؟ انتظار یک ثانیه فاصله داشته باشید؛ این کار همان فاصله‌گذاری است. تا جایی که می‌شود آن‌ها را در یک پیام جمع کنید.
- به چت‌های زیادی می‌فرستید؟ از `bot.broadcast` استفاده کنید، نه حلقه.
- حلقه‌هایی که داخل هندلر به یک چت می‌فرستند می‌توانند بودجهٔ انتظار را تمام کنند؛ یک متن بلندتر یا یک آلبوم بسازید.

## بعدی

[شیءهای تایپ‌شده](08-typed-objects.md): میان‌برهایی که بیشتر این‌ها را یک خط می‌کنند.
