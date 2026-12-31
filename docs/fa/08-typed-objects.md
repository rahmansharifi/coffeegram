# شیءهای تایپ‌شده

<!-- nav -->
[قبلی: ارسال](07-sending.md) · [فهرست](README.md) · [بعدی: قالب‌بندی](09-formatting.md)
<!-- /nav -->

هر آپدیت به‌شکل یک **شیء تایپ‌شده** می‌رسد: کلاسی با فیلدهای Bot API به‌عنوان ویژگی و، برای حالت‌های رایج، متدهایی که کار بدیهی را انجام می‌دهند. `msg.reply("Hi")` به‌جای `bot.send_message(msg.chat.id, "Hi")`، و `q.edit("Done")` به‌جای یک فراخوانی `edit_message_text` با شناسه‌ها.

- هر شیء تایپ‌شده دادهٔ اصلی را روی `.raw` نگه می‌دارد و `JSON.stringify(obj)` آن را برمی‌گرداند.
- کلاس‌هایی که با دست نوشته شده‌اند (`Message`، `CallbackQuery`، `InlineQuery`، `User`، `Chat`، اعضای چت و کلاس‌های رسانه) فقط فیلدهایی را کپی می‌کنند که کتابخانه می‌شناسد. فیلدی که تلگرام بعداً اضافه کرده روی `.raw` است تا کتابخانه آن را فهرست کند. بسیاری از نوع‌های دیگر (مثلاً درخواست عضویت) هر فیلدی را که می‌گیرند کپی می‌کنند.
- گزینه‌های هر متد همان گزینه‌های Bot API با snake_case هستند. هر `reply_*` گزینهٔ `{ quote: true }` را هم می‌گیرد.
- فایل یک `file_id` یا یک URL با HTTPS است.

## Message

### ویژگی‌ها

| ویژگی | نوع | نکته |
| --- | --- | --- |
| `id` | number | شناسهٔ پیام (Bot API آن را `message_id` می‌نامد). |
| `date` | `Date \| null` | زمان ارسال. |
| `chat` | `Chat` | جایی که ارسال شده. |
| `from` | `User \| null` | فرستنده (در کانال‌ها `null`). |
| `sender_chat` | `Chat \| null` | چت فرستنده، برای پیام‌هایی که از طرف یک کانال یا گروه فرستاده شده. |
| `text`، `caption` | `string \| null` | متن پیام متنی، یا کپشن پیام رسانه‌ای. |
| `entities` | `MessageEntity[]` | قالب‌بندی متن (یا کپشن وقتی متنی نباشد). |
| `photo`، `photo_sizes` | `Photo \| null`، `Photo[] \| null` | `photo` **بزرگ‌ترین** اندازه است؛ `photo_sizes` همه را دارد. |
| `video`، `document`، `audio`، `voice`، `animation`، `video_note`، `sticker` | کلاس رسانه یا `null` | هرکدام `file_id`، `file_unique_id`، `file_size` و فیلدهای خودش را دارد (`duration`، `width`، `file_name`، `mime_type`...). |
| `location`، `contact`، `venue`، `poll`، `dice` | کلاس یا `null` | |
| `reply_to_message` | `Message \| null` | پیامی که این پیام به آن جواب می‌دهد. |
| `media_group_id` | `string \| null` | بین پیام‌های یک آلبوم مشترک است. |
| `command`، `args`، `command_args`، `command_target`، `is_command` | | [دستورها](04-handlers.md). |
| `start_param` | `string \| null` | پارامتر یک دیپ‌لینک (`/start ref-123` مقدار `"ref-123"` را می‌دهد)، یا `null`. [پارامترهای start](05-filters.md) را ببینید. |
| `matches`، `params` | | [گروه‌های تطبیق regex](05-filters.md). |

### پاسخ دادن

| متد | چه می‌کند |
| --- | --- |
| `reply(text)`، `reply_text(text)` | یک پیام متنی به چت می‌فرستد (این دو نام یک متد هستند). |
| `reply_photo`، `reply_video`، `reply_document`، `reply_audio`، `reply_voice`، `reply_animation`، `reply_sticker` | یک فایل می‌فرستد: `msg.reply_document(file_id, { caption: "Report" })`. |
| `reply_video_note(file_id)` | یک ویدیوی گرد می‌فرستد (فقط با `file_id`). |
| `reply_media_group(media)` | آلبومی از 2 تا 10 آیتم `InputMedia` می‌فرستد؛ به یک `Message` برای هر آیتم resolve می‌شود. |
| `reply_poll(question, options)` | نظرسنجی یا کوییز می‌فرستد. `options` رشته یا شیء `{ text }` است. |
| `reply_dice(emoji)` | یک 🎲 (پیش‌فرض)، 🎯، 🏀، ⚽، 🎳 یا 🎰 متحرک می‌فرستد. نتیجه `.dice.value` پیام برگشتی است. |
| `reply_location(lat, lon)`، `reply_venue(lat, lon, title, address)`، `reply_contact(phone, first_name)` | مکان، مکان با آدرس یا مخاطب می‌فرستد. |
| `reply_long(text)` | متنی بلندتر از 4096 نویسه را به‌صورت چند پیام می‌فرستد. |
| `reply_chat_action(action)` | «در حال تایپ...» (پیش‌فرض) یا `upload_photo`، `record_voice`... را 5 ثانیه نشان می‌دهد. |

```js
bot.on_message(filters.command("report"), async (msg) => {
  await msg.reply_chat_action("upload_document");
  await msg.reply_document("https://example.com/report.pdf", { caption: "Your report", quote: true });
});

bot.on_message(filters.command("poll"), (msg) =>
  msg.reply_poll("Best drink?", ["Coffee ☕", "Tea 🍵"], { is_anonymous: false }));
```

### ویرایش، جابه‌جایی و عمل روی یک پیام

این‌ها روی **پیام‌هایی که ربات فرستاده** کار می‌کنند (ربات فقط پیام‌های خودش را ویرایش می‌کند)، به‌جز عمل‌های چت که به دسترسی ربات نیاز دارند.

| متد | چه می‌کند |
| --- | --- |
| `edit(text)`، `edit_text(text)` | متن این پیام را ویرایش می‌کند (این دو نام یک متد هستند). |
| `edit_caption(caption)`، `edit_media(media)`، `edit_reply_markup(markup)` | کپشن، رسانه یا کیبورد را ویرایش می‌کند. `edit_reply_markup()` بدون آرگومان کیبورد را برمی‌دارد. |
| `delete()`، `forward(chat_id)`، `copy(chat_id)` | این پیام را حذف، فوروارد یا کپی می‌کند. |
| `pin(opts)`، `unpin()` | پین یا آن‌پین: `msg.pin({ disable_notification: true })`. |
| `react(reaction)` | از طرف ربات واکنش می‌دهد: `msg.react("🔥")`. `null` یا `[]` واکنش را برمی‌دارد؛ برای ایموجی سفارشی شیء `ReactionType` بدهید. |
| `stop_poll()` | نظرسنجی این پیام را می‌بندد؛ به `Poll` نهایی resolve می‌شود. |
| `html()`، `markdown()` | متن را با قالب‌بندی‌اش به‌صورت HTML یا MarkdownV2 تلگرام می‌دهد ([قالب‌بندی](09-formatting.md)). فقط پیام‌های متنی. |

```js
bot.on_message(filters.command("work"), async (msg) => {
  const status = await msg.reply("Working...");      // reply() resolves to the Message we sent
  await status.edit("Still working...");
  await status.react("🔥");
  await status.edit("Done ✅");
});
```

## CallbackQuery

ضربهٔ یک دکمهٔ کیبورد اینلاین.

| ویژگی | نکته |
| --- | --- |
| `id`، `data`، `from` | شناسهٔ کوئری، دادهٔ دکمه، کاربری که ضربه زد. |
| `message` | پیامی که دکمه به آن وصل است (برای پیام‌های اینلاین `null`). |
| `inline_message_id` | برای دکمه‌های پیام‌های اینلاین تنظیم است. |
| `is_inline`، `is_game`، `game_short_name` | `is_inline` وقتی درست است که دکمه به یک پیام اینلاین تعلق دارد؛ `is_game` وقتی به یک بازی. |
| `matches`، `params` | گروه‌های تطبیق از فیلترهای `callback_data`. |

| متد | چه می‌کند |
| --- | --- |
| `answer(text, opts)` | به کوئری جواب می‌دهد: یک اعلان کوتاه، یا `{ show_alert: true }`، `{ url }`، `{ cache_time }`. |
| `answer_alert(text)`، `answer_url(url)`، `answer_game(url)` | فرم‌های سریع: پنجره‌ای که کاربر باید ببندد، لینکی برای باز شدن (مثلاً `t.me/your_bot?start=...`)، بازی‌ای برای باز شدن. |
| `edit(text)`، `edit_text(text)` | متن پیام دکمه را ویرایش می‌کند. برای دکمه‌های پیام‌های اینلاین هم کار می‌کند. |
| `edit_caption`، `edit_media`، `edit_reply_markup` | کپشن، رسانه یا کیبورد پیام دکمه (یا پیام اینلاین) را ویرایش می‌کنند. |
| `delete()`، `pin()`، `unpin()` | پیام دکمه را حذف، پین یا آن‌پین می‌کنند. |
| `reply`، `reply_text`، `reply_photo`، `reply_video`، `reply_document`، `reply_audio`، `reply_voice`، `reply_animation`، `reply_sticker`، `reply_location` | چیز تازه‌ای به چت دکمه می‌فرستند؛ `{ quote: true }` به پیام دکمه جواب می‌دهد. |

**پیام اینلاین** پیامی است که از حالت اینلاین فرستاده شده. دکمه‌های آن `message` ندارند و پس چت هم ندارند: متدهای `edit_*` کار می‌کنند، در حالی که `delete`، `pin`، `unpin` و متدهای `reply_*` یک `TypeError` با پیام روشن پرتاب می‌کنند. `answer_game` برای دکمه‌ای که مال بازی نیست `TypeError` می‌دهد.

```js
bot.on_callback_query(filters.callback_data("buy"), async (q) => {
  if (q.is_inline) return q.answer_alert("Open the bot to buy.");
  await q.edit_reply_markup();             // the buttons disappear, so nobody taps twice
  await q.reply("Order received ☕", { quote: true });
  return q.answer();
});
```

## InlineQuery

| عضو | چه می‌کند |
| --- | --- |
| `id`، `query`، `offset`، `from`، `chat_type`، `location` | کوئری همان‌طور که تایپ شده، offset صفحه‌بندی، کاربر، نوع چت و (وقتی خواسته شود) مکان. |
| `answer(results, opts)` | با شیءهای `InlineQueryResult` Bot API به کوئری جواب می‌دهد. |
| `paginate(results, { page_size })` | فهرست بلند را به صفحه‌ها تقسیم می‌کند (1 تا 50 در هر صفحه، پیش‌فرض 20). `q.offset` را می‌خواند و `{ results, next_offset }` برمی‌گرداند؛ `next_offset` در صفحهٔ آخر `""` است. offset بد به‌عنوان صفحهٔ اول خوانده می‌شود. |

```js
bot.on_inline_query(filters.inline_query.prefix("items"), (q) => {
  const page = q.paginate(all_results, { page_size: 20 });
  return q.answer(page.results, { next_offset: page.next_offset, cache_time: 60 });
});
```

## User

| عضو | نکته |
| --- | --- |
| `id`، `is_bot`، `first_name`، `last_name`، `username`، `language_code`، `is_premium` | فیلدها مثل Bot API. |
| `full_name` | نام و نام خانوادگی کنار هم. |
| `mention` | یک منشن از کاربر. |
| `send_message(text)` | به کاربر خصوصی می‌نویسد. تا وقتی کاربر ربات را start نکرده تلگرام با `403` رد می‌کند. |
| `profile_photos({ limit, offset })` | به `{ total_count, photos }` resolve می‌شود، هر عکس در چند اندازه (کوچک‌ترین اول). |

## Chat

| عضو | نکته |
| --- | --- |
| `id`، `type`، `title`، `username`، `first_name`، `last_name` | فیلدها مثل Bot API. |
| `is_private`، `is_group`، `is_channel` | آزمون‌های دم‌دست (`is_group` گروه و سوپرگروه را پوشش می‌دهد). |
| `send_message(text)` | یک پیام به چت می‌فرستد. |
| `get_member(user)` | یک `ChatMember` تایپ‌شده. `user` شناسهٔ کاربر یا یک `User` است. |
| `get_admins()`، `get_member_count()` | ادمین‌ها (بدون شمردن ربات‌ها) و تعداد اعضا. |
| `ban_member(user)`، `unban_member(user)`، `restrict_member(user, permissions)` | مدیریت اعضا. |
| `leave()` | ربات را از چت خارج می‌کند. |

`get_member`، `get_admins` و `get_member_count` از تلگرام می‌پرسند، پس یک پیام نمی‌تواند جوابشان را جعل کند.

## شیءهای تایپ‌شدهٔ دیگر

| شیء | متدها |
| --- | --- |
| `ChatJoinRequest` | `approve()`، `decline()`، `reply(text)` برای نوشتن به کسی که درخواست عضویت داده (5 دقیقه، تا وقتی درخواست رسیدگی نشده)، `ban()`. |
| `PreCheckoutQuery` | `answer(ok, error_message)`، `approve()`، `decline(reason)`. `decline` دلیل پیش‌فرض دارد چون تلگرام آن را لازم دارد. |
| `ShippingQuery` | `answer(ok, opts)`، `approve(shipping_options)`، `decline(reason)`. |
| `ChosenInlineResult` | `edit_text`، `edit_caption`، `edit_media`، `edit_reply_markup` پیام اینلاینی را که نتیجه ساخته ویرایش می‌کنند. وقتی `inline_message_id` برابر null باشد `TypeError` می‌دهند: تلگرام آن را فقط برای نتیجه‌هایی می‌فرستد که با کیبورد اینلاین فرستاده شده‌اند. |
| `ChatMemberUpdated` | `chat`، `from`، `date`، `old_chat_member`، `new_chat_member` ([گروه‌ها و اعضا](11-groups-and-members.md)). |
| `MessageReactionUpdated` | `chat`، `message_id`، `user`، `old_reaction`، `new_reaction`. |
| `PollAnswer` | `poll_id`، `user`، `option_ids`. |

```js
bot.on_chat_join_request(async (r) => {
  await r.reply("Welcome! A moderator will approve you shortly.");   // allowed for 5 minutes
  await r.approve();
});

bot.on_pre_checkout_query((q) => (in_stock(q.invoice_payload) ? q.approve() : q.decline("Sold out")));
```

## Bot: همان کارها با شناسه

برای وقتی که به‌جای شیء، شناسه دارید (تسک زمان‌بندی‌شده، ارسال همگانی):

| متد | چه می‌کند |
| --- | --- |
| `send_poll(chat_id, question, options)`، `send_dice(chat_id, emoji)`، `send_contact(chat_id, phone, first_name)`، `send_venue(chat_id, lat, lon, title, address)`، `send_video_note(chat_id, file_id)` | هرکدام به `Message` resolve می‌شود. |
| `edit_message_caption(target, caption)`، `edit_message_media(target, media)`، `edit_message_reply_markup(target, markup)` | `target` برابر `{ chat_id, message_id }` یا `{ inline_message_id }` است؛ پیام‌های اینلاین به `true` resolve می‌شوند. |
| `pin_message(chat_id, message_id)`، `unpin_message(chat_id, message_id)`، `set_reaction(chat_id, message_id, reaction)` | پین، آن‌پین یا واکنش (`null` واکنش را برمی‌دارد). |
| `ban_chat_member`، `unban_chat_member`، `restrict_chat_member(chat_id, user_id, permissions)` | مدیریت اعضا (ربات به دسترسی محدود کردن اعضا نیاز دارد). |
| `get_chat(chat_id)`، `get_chat_member(chat_id, user_id)` | یک `Chat` تایپ‌شده، و یک `ChatMember` تایپ‌شده که `status` آن `creator`، `administrator`، `member`، `restricted`، `left` یا `kicked` است. |

## کدام را استفاده کنم؟

| وضعیت | استفاده |
| --- | --- |
| جواب دادن به آپدیتی که در حال مدیریتش هستید | میان‌بر روی شیء: `msg.reply(...)`، `q.edit(...)`. |
| چند قدم روی پیامی که ربات فرستاده | `Message`ای را که `reply()` برگرداند نگه دارید و روی آن متد صدا بزنید. |
| کار با شناسه‌های ذخیره‌شده (تسک، ارسال همگانی، چت‌های دیگر) | متد `bot.*`. |
| متد Bot API بدون میان‌بر | `bot.call("methodName", params)`. |

هر متد این صفحه یک مثال اجرایی در [مثال‌ها](18-examples.md) دارد.

## بعدی

[قالب‌بندی](09-formatting.md): پررنگ، لینک و ذخیرهٔ پیام‌ها با قالب‌بندی‌شان.
