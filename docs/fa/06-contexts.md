# کانتکست‌ها

<!-- nav -->
[قبلی: فیلترها](05-filters.md) · [فهرست](README.md) · [بعدی: ارسال](07-sending.md)
<!-- /nav -->

کانتکست مقداری است که برای هر آپدیت **پیش از اجرای هر فیلتر یا هندلر** بارگذاری می‌شود، تا کد شما آن را بدون انتظار بخواند. کاربرد کلاسیک: کاربر فعلی از پایگاه‌داده.

## مبانی

یک لودر را یک بار، بیرون از هر هندلر، ثبت کنید و مقدار را به‌صورت `bot.contexts.<id>` بخوانید:

```js
bot.context("user", (obj) => db.users.get(obj.from.id));

bot.on_message(filters.command("me"), (msg) =>
  msg.reply(JSON.stringify(bot.contexts.user)));   // already loaded: no await
```

لودر `(obj, bot)` را می‌گیرد: شیء تایپ‌شدهٔ آپدیت (`Message`، `CallbackQuery` و...). می‌تواند مقدار یا Promise برگرداند.

## قاعده‌ها

- `bot.contexts.user` مقدار آپدیتی است که در حال پردازش است. در **هندلرها و فیلترها** کار می‌کند، پس یک فیلتر می‌تواند `bot.contexts.user.is_admin` را هم‌زمان بررسی کند.
- شیء **فریز شده** است: هندلر نمی‌تواند یک کانتکست را بازنویسی کند.
- شناسهٔ ناشناخته (مثلاً غلط تایپی `bot.contexts.usr`) و هر خواندن بیرون از یک آپدیت تایپ‌شده `undefined` می‌دهد.
- شناسه می‌تواند حرف، رقم و `_` داشته باشد و نباید با رقم شروع شود. ثبت دوبارهٔ یک شناسه خطا می‌دهد.
- هر آپدیتی فرستنده ندارد (پست کانال ندارد)، پس در لودر `obj.from` را بررسی کنید.
- **هر آپدیتی که برای نوعش هندلر دارد، همهٔ لودرها را اجرا می‌کند**، حتی وقتی هیچ هندلری به مقدار نیاز نداشته باشد. هر کانتکست برای هر آپدیت یک جست‌وجو هزینه دارد. لودرها موازی اجرا می‌شوند و نمی‌توانند یکدیگر را بخوانند.
- اگر لودری خطا بدهد یا reject شود، **هیچ‌کدام از هندلرهای آن آپدیت اجرا نمی‌شوند** و `on_error` خطا را می‌گیرد، با شیء تایپ‌شده به‌عنوان آپدیت.
- لودرها بودجهٔ انتظار آپدیت را [مشترکاً](15-errors-and-limits.md) مصرف می‌کنند. چیزی بین آپدیت‌ها نگه داشته نمی‌شود.
- کانتکست‌ها برای هندلرهای `on_raw_update` و تسک‌ها بارگذاری **نمی‌شوند**: `bot.contexts` آنجا مقداری ندارد.
- مقدارها تایپ ندارند (`bot.contexts` از نوع `Record<string, any>` است)؛ یک کمک‌کنندهٔ کوچک در [TypeScript](16-typescript.md) هست.

## الگوها

### یک دروازهٔ دسترسی

کاربر را بارگذاری کنید، بعد کاربران مسدودشده را در یک گروه زودتر متوقف کنید:

```js
const { StopPropagation } = require("coffeegram");

bot.context("user", async (obj) => {
  if (!obj.from) return null;
  return (await db.get_user(obj.from.id)) ?? { id: obj.from.id, banned: false, role: "user" };
});

bot.on_message(() => {
  if (bot.contexts.user?.banned) throw new StopPropagation();
}, { group: -1 });

const admin = filters.create(() => bot.contexts.user?.role === "admin", "admin");
bot.on_message(filters.command("stats").and(admin), (msg) => msg.reply("Secret stats"));
```

### بارگذاری چیز دیگر

کانتکست لازم نیست کاربر باشد. هر واقعیتی دربارهٔ یک آپدیت کار می‌کند: تنظیمات چت، زبان، یک feature flag.

```js
bot.context("settings", (obj) => {
  const chat = obj.chat ?? obj.message?.chat;      // a Message has chat, a CallbackQuery has message.chat
  return chat ? db.settings.get(chat.id) : null;
});

bot.context("lang", async (obj) => {
  const saved = obj.from ? await db.get_lang(obj.from.id) : null;
  return saved ?? (obj.from?.language_code ?? "en").slice(0, 2);
});
```

### گفتگوی چندمرحله‌ای

برای هر کاربر یک `step` ذخیره کنید، آن را در یک کانتکست بارگذاری کنید و با یک فیلتر سفارشی به هر مرحله هندلر خودش را بدهید:

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });

bot.context("user", async (obj) => {
  if (!obj.from) return null;
  return (await db.get_user(obj.from.id)) ?? { id: obj.from.id, step: "start" };
});

// true when the loaded user is at one of the given steps (reads the context synchronously)
const step = (...names) => filters.create(() => names.includes(bot.contexts.user?.step), "step");
const answer = filters.text.not(filters.regex(/^\//));   // text that is not a /command

bot.on_message(filters.command("start"), async (msg) => {
  await db.save_user({ id: msg.from.id, step: "ask_name" });
  await msg.reply("Welcome! What's your name?");
}, { priority: 10 });

bot.on_message(answer.and(step("ask_name")), async (msg) => {
  await db.save_user({ ...bot.contexts.user, name: msg.text, step: "ask_age" });
  await msg.reply(`Nice to meet you, ${msg.text}! How old are you?`);
});

bot.on_message(answer.and(step("ask_age")), async (msg) => {
  const age = Number(msg.text);
  if (!Number.isInteger(age) || age < 1 || age > 120) return msg.reply("Please send a valid age.");
  await db.save_user({ ...bot.contexts.user, age, step: "done" });
  await msg.reply("Thanks, you're all set.");
});

// same group, lowest priority: runs only when nothing above matched
bot.on_message(filters.private, (msg) => msg.reply("Send /start to begin."), { priority: -10 });
```

نکته‌ها:

- در هر گروه فقط یک هندلر اجرا می‌شود و مرحله‌ها یکدیگر را کنار می‌زنند، پس دقیقاً یکی منطبق می‌شود.
- کانتکست **برای آپدیت فریز است**: بعد از ذخیرهٔ `step` جدید، `bot.contexts.user` تا آپدیت بعدی مقدار قدیمی را نشان می‌دهد. برای همین هندلرها کاربر قبلی را در یک شیء **جدید** پخش می‌کنند.
- دو پیام سریع از یک کاربر می‌توانند یک مرحله را بخوانند. برای جریان‌هایی که این مهم است، ذخیره را با یک به‌روزرسانی شرطی (`WHERE step = 'ask_name'`) یا بررسی نسخه محافظت کنید.

## انتخاب پایگاه‌داده

Coffeegram به ذخیره‌سازی شما دست نمی‌زند، پس هر چیزی کار می‌کند. یک قاعدهٔ معقول برای دیپلوی سرورلس: پایگاه‌داده‌ای را استفاده کنید که از طریق HTTP یا یک اتصال pool‌شده در دسترس باشد (Postgres از طریق pooler، Redis، Firebase، SQLite روی سرور خودتان). قالب‌های `create-coffeegram` یک جایگزین درون‌حافظه (`db.js`) دارند که شما آن را عوض می‌کنید ([create-coffeegram](17-create-coffeegram.md)).

> [!WARNING]
> ذخیره‌سازی درون‌حافظه با ری‌استارت همه‌چیز را فراموش می‌کند و **هر اینستنس سرورلس نسخهٔ خودش را دارد**. برای دمو خوب است و برای محیط عملیاتی غلط.

## بعدی

[ارسال](07-sending.md): هر چیزی که یک ربات می‌تواند بگوید.
