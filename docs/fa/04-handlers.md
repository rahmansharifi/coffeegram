# هندلرها

<!-- nav -->
[قبلی: چطور کار می‌کند](03-how-it-works.md) · [فهرست](README.md) · [بعدی: فیلترها](05-filters.md)
<!-- /nav -->

هندلر تابعی است که به یک نوع آپدیت وصل می‌کنید. این صفحه نشان می‌دهد هندلر را چطور ثبت کنید، چه انواعی وجود دارد، و قاعده‌هایی که تعیین می‌کنند **کدام** هندلر و به چه ترتیبی اجرا شود.

## ثبت یک هندلر

هر متد `on_*` چهار شکل را می‌پذیرد:

```js
bot.on_message(handler);                                   // every message
bot.on_message(handler, { group: 1, priority: 5 });        // with ordering options
bot.on_message(filters.text, handler);                     // only when the filter matches
bot.on_message(filters.text, handler, { group: 1 });       // both
```

هندلر **شیء تایپ‌شده** و ربات را می‌گیرد:

```js
bot.on_message(filters.text, async (msg, bot) => {
  await msg.reply(`You wrote ${msg.text.length} characters`);
});
```

همهٔ متدهای `on_*` ربات را برمی‌گردانند، پس می‌توان آن‌ها را زنجیر کرد. هندلر می‌تواند `async` باشد؛ مقدار بازگشتی نادیده گرفته می‌شود.

## همهٔ انواع آپدیت

Bot API نسخهٔ 10.5 دارای 29 فیلد آپدیت است. این‌ها به **27** هندلر می‌رسند، چون `channel_post` و `edited_channel_post` هندلر `on_channel_post` را مشترک دارند، و `my_chat_member` و `chat_member` هندلر `on_chat_member_updated` را (آپدیت خام روی `obj.raw` تفاوتشان را نشان می‌دهد).

| متد | چه چیزی می‌گیرد |
| --- | --- |
| `on_message`، `on_edited_message`، `on_channel_post` | `Message` |
| `on_callback_query` | `CallbackQuery`. دادهٔ دکمه را با `filters.callback_data(...)` تطبیق دهید. |
| `on_inline_query` | `InlineQuery`. با `filters.inline_query(...)` تطبیقش دهید. |
| `on_chosen_inline_result` | `ChosenInlineResult` |
| `on_chat_member_updated` | `ChatMemberUpdated` (`my_chat_member` خود ربات و `chat_member` اعضای دیگر) |
| `on_chat_join_request` | `ChatJoinRequest` |
| `on_message_reaction`، `on_message_reaction_count` | `MessageReactionUpdated`، `MessageReactionCountUpdated` |
| `on_shipping_query`، `on_pre_checkout_query` | `ShippingQuery`، `PreCheckoutQuery` |
| `on_poll`، `on_poll_answer` | `Poll`، `PollAnswer` |
| `on_chat_boost`، `on_removed_chat_boost` | `ChatBoostUpdated`، `ChatBoostRemoved` |
| `on_business_connection` | `BusinessConnection`: ربات به یک حساب بیزینس وصل یا از آن جدا شد، یا اتصال ویرایش شد. |
| `on_business_message`، `on_edited_business_message` | `Message` از یک حساب بیزینس متصل. میان‌برهای `reply_*` **از طرف حساب** جواب می‌دهند. |
| `on_deleted_business_messages` | `BusinessMessagesDeleted` |
| `on_guest_message` | `Message`: ربات در چتی که عضوش نیست فراخوانده شد. با `answerGuestQuery` و `msg.guest_query_id` از طریق `bot.call` جواب دهید. |
| `on_widget_query`، `on_shared_widget_query` | `WidgetQuery`، `SharedWidgetQuery`: یک کوئری از یک ویجت. `q.answer(data)` در 15 ثانیه. |
| `on_purchased_paid_media` | `PaidMediaPurchased` |
| `on_managed_bot` | `ManagedBotUpdated` |
| `on_subscription` | `BotSubscriptionUpdated` |
| `on_stopped_message_generation` | `MessageGenerationStopped` |
| `on_raw_update` | آپدیت خام، پیش از مسیریابی تایپ‌شده. نوع‌هایی را هم می‌بیند که تلگرام بعد از این نسخه اضافه می‌کند (برای دریافتشان `allowed_updates` بدهید). |
| `on_error((err, update, bot) => ...)` | خطاهایی که فیلترها، لودرها و هندلرها پرتاب می‌کنند. |

هر شیء تایپ‌شده دادهٔ اصلی را روی `.raw` نگه می‌دارد و `JSON.stringify(obj)` آن را برمی‌گرداند.

> [!IMPORTANT]
> نوع‌هایی که تلگرام **برای شما می‌فرستد** به هندلرهایی که ثبت کرده‌اید بستگی دارد: `bot.allowed_updates()` از آن‌ها ساخته می‌شود. بعد از افزودن هندلر برای یک نوع جدید، [وب‌هوک را دوباره ثبت کنید](02-quick-start.md).

## گروه‌ها و اولویت

سه قاعده تعیین می‌کند چه چیزی اجرا شود:

1. هندلرها در **گروه‌ها** سازمان یافته‌اند (یک عدد، پیش‌فرض `0`). گروه‌ها به ترتیب صعودی اجرا می‌شوند. **هر گروه برای هر آپدیت اجرا می‌شود.**
2. داخل هر گروه، هندلرها به ترتیب **اولویت** (بالاتر اول، پیش‌فرض `0`) و بعد ترتیب ثبت مرتب می‌شوند.
3. داخل هر گروه، **فقط اولین هندلری که فیلترش منطبق است اجرا می‌شود**.

```js
bot.on_message(filters.command("start"), (msg) => msg.reply("Welcome!"));          // group 0, priority 0
bot.on_message(filters.command("help"), (msg) => msg.reply("Help..."));            // group 0, priority 0
bot.on_message(filters.text, (msg) => msg.reply("I do not know that command"));    // group 0, priority 0
```

اینجا `/start` هندلر اول را اجرا می‌کند و `/help` هندلر دوم را. هندلر سوم با هر متنی منطبق است، اما **اولین تطبیق برنده است**، پس برای `/start` هرگز اجرا نمی‌شود. به همین دلیل ترتیب مهم است و `priority` وجود دارد:

```js
bot.on_message(filters.text, (msg) => msg.reply("catch-all"), { priority: -10 });   // tried last
bot.on_message(filters.command("start"), (msg) => msg.reply("Welcome!"));            // tried first
```

### هدایت با استثناها

| چه پرتاب می‌کنید | اثر |
| --- | --- |
| `new StopPropagation()` | آپدیت تمام می‌شود: هیچ هندلر یا گروه بعدی اجرا نمی‌شود. |
| `new ContinuePropagation()` | هندلر منطبق بعدی **همان گروه** نوبت خود را می‌گیرد. |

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

هیچ‌کدام از این دو استثنا خطا نیستند: هرگز به `on_error` نمی‌رسند.

### الگوها

**یک دروازه یا یک مرحلهٔ آماده‌سازی** را در یک گروه زودتر (`-1`، `-2`) بگذارید. گروه‌های بعدی بعد از آن هم اجرا می‌شوند، بدون نیاز به `ContinuePropagation`.

```js
bot.on_message((msg) => console.log(`[${msg.chat.id}] ${msg.text ?? "(not text)"}`), { group: -2 });   // a logger
```

**یک پاسخ پشتیبان (fallback) هندلر یک گروه دیرتر نیست.** هر گروه برای هر آپدیت اجرا می‌شود، پس fallback در گروه دیرتر بعد از هر هندلری که قبلاً جواب داده هم جواب می‌دهد. fallback یک هندلر با **اولویت بسیار پایین در همان گروه** است که فقط وقتی هیچ‌کدام از بقیه منطبق نبودند اجرا می‌شود:

```js
bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 });
bot.on_inline_query((q) => q.answer([]), { priority: -100 });
bot.on_message(filters.private, (msg) => msg.reply("Send /start to begin."), { priority: -10 });
```

**محدودکنندهٔ نرخ در گروه -1:**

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

(`Map` در یک اینستنس زندگی می‌کند. برای محدودیتی که بین همهٔ اینستنس‌ها مشترک باشد از پایگاه‌داده یا Redis استفاده کنید.)

## دستورها

`Message` دستور خود را برای شما تجزیه می‌کند:

| ویژگی | مثال برای `/ban 123 spam` | |
| --- | --- | --- |
| `msg.command` | `"ban"` | نام بدون `/` و بدون `@bot`؛ اگر دستور برای این ربات نباشد `null`. |
| `msg.args` | `["123", "spam"]` | کلمه‌های بعد از دستور. |
| `msg.command_args` | `"123 spam"` | همان‌ها به‌صورت یک رشتهٔ trim‌شده (اگر نباشد `""`). |
| `msg.command_target` | `null` | بخش `@bot` که فرستنده نوشته، بدون `@`. |
| `msg.is_command` | `true` | |
| `msg.start_param` | `null` | برای دیپ‌لینک (`/start ref-123`) پارامتر، وگرنه `null` ([پارامترهای start](05-filters.md)). |

یک `/command@other_bot` به **ربات دیگری** خطاب شده، پس `msg.command` برابر `null` و `msg.is_command` برابر `false` است. برای تشخیص، ربات به نام کاربری خودش نیاز دارد: `username` را در گزینه‌ها بدهید، یا کتابخانه یک بار `getMe` را می‌پرسد. این در گروه‌ها که چند ربات دستورهایی مثل `/help` را مشترک دارند مهم است.

```js
bot.on_message(filters.command("ban"), async (msg) => {
  const [user_id, ...reason] = msg.args;
  await msg.reply(`Banning ${user_id}. Reason: ${reason.join(" ") || "none"}`);
});
```

## مدیریت خطاها

```js
bot.on_error((err, update, bot) => {
  console.error("handler error:", err.message);
});
```

`on_error` خطاهایی را می‌گیرد که فیلترها، لودرهای کانتکست و هندلرها پرتاب می‌کنند. بدون آن خطاها لاگ می‌شوند: پیام برای `TelegramError`، و stack کامل برای هر چیز دیگر. برای لودرها، `update` همان شیء تایپ‌شده است؛ برای [تسک‌ها](13-tasks-and-broadcast.md)، `{ task_id, params }`. [خطاها و محدودیت‌ها](15-errors-and-limits.md) را ببینید.

## آپدیت‌های خام

`on_raw_update` پیش از تایپ‌گذاری، برای هر آپدیتی که از محافظ تکرار بگذرد اجرا می‌شود. برای لاگ، شمارش، یا دیدن انواعی که این نسخه هنوز نمی‌شناسد:

```js
bot.on_raw_update((update) => {
  console.log(Object.keys(update));    // for example [ "update_id", "message" ]
});
```

کانتکست‌ها برای هندلرهای خام بارگذاری **نمی‌شوند**.

## ترتیب عملیات، خلاصه

```mermaid
flowchart LR
  A[update] --> B[group -2]
  B --> C[group -1]
  C --> D[group 0]
  D --> E[group 1]
  B -. first match only .-> B
  D -. first match only .-> D
```

داخل هر جعبه فقط اولین هندلر منطبق اجرا می‌شود (اولویت بالاتر اول). `StopPropagation` کل زنجیره را ترک می‌کند.

## بعدی

[فیلترها](05-filters.md): هندلر چطور می‌گوید کدام آپدیت‌ها را می‌خواهد.
