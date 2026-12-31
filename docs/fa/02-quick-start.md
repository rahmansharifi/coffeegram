# شروع سریع

<!-- nav -->
[قبلی: مقدمه](01-introduction.md) · [فهرست](README.md) · [بعدی: چطور کار می‌کند](03-how-it-works.md)
<!-- /nav -->

یک ربات می‌سازید، روی کامپیوتر خودتان اجرایش می‌کنید، دیپلوی می‌کنید و تلگرام را به آن وصل می‌کنید. دو راه دارد: بگذارید `create-coffeegram` پروژه را تولید کند، یا چهار فایل کوچک را خودتان بنویسید. هر دو به یک‌جا می‌رسند.

## 1. دو ربات بسازید

[@BotFather](https://t.me/BotFather) را باز کنید، `/newbot` را بفرستید و **دو** ربات بسازید:

| ربات | برای | توکن به کجا می‌رود |
| --- | --- | --- |
| `coffee_bot` (ربات اصلی) | محیط عملیاتی، با وب‌هوک | `BOT_TOKEN` |
| `coffee_dev_bot` (هر نامی) | توسعه روی کامپیوتر شما، با پولینگ | `DEV_TOKEN` |

> [!NOTE]
> **چرا دو تا؟** تلگرام اجازه می‌دهد یک ربات آپدیت‌ها را در هر لحظه فقط به یک روش بگیرد: وب‌هوک **یا** `getUpdates`. اگر یک ربات هر دو کار را بکند، باید مدام `setWebhook` و `deleteWebhook` را صدا بزنید و یک قدم فراموش‌شده ربات اصلی را ساکت می‌کند. با دو ربات، ربات اصلی وب‌هوکش را برای همیشه نگه می‌دارد و شما روی دیگری توسعه می‌دهید. Coffeegram این را اجباری می‌کند: خارج از محیط عملیاتی از `dev_token` استفاده می‌کند و بدون آن شروع نمی‌شود.

## 2a. راه سریع: `create-coffeegram`

```sh
npm create coffeegram
```

به پرسش‌ها جواب بدهید (نام، JavaScript یا TypeScript، یکی از 22 قالب، URL دیپلوی به‌صورت اختیاری) و پروژه‌ای می‌گیرید با `bot`، `api/index`، `dev`، `register-webhook`، `vercel.json`، `.env.example`، `.gitignore` و یک README. همهٔ کارهایی که انجام می‌دهد در [create-coffeegram](17-create-coffeegram.md) آمده است. بعد به [قدم 3](02-quick-start.md) بروید.

## 2b. راه دستی

چهار فایل کافی است.

**`bot.js`** ربات را می‌سازد. محیط عملیاتی و توسعه آن را به اشتراک می‌گذارند:

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, {
  dev_token: process.env.DEV_TOKEN,       // the second bot, used outside production
  secret_token: process.env.BOT_SECRET,   // protects the webhook (recommended)
});

bot.on_message(filters.command("start"), (msg) => msg.reply("Hello ☕"));
bot.on_message(filters.text, (msg) => msg.reply(msg.text));   // echo everything else

module.exports = bot;
```

**`dev.js`** ربات را با لانگ‌پولینگ اجرا می‌کند:

```js
const bot = require("./bot");

bot.poll(() => console.log(`Talk to @${bot.username}`));
```

**`api/index.js`** تابع Vercel است. `bot.app()` یک اپ Express است:

```js
module.exports = require("../bot").app();
```

**`vercel.json`** هر مسیر را به همان تابع می‌فرستد:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "rewrites": [{ "source": "/(.*)", "destination": "/api" }]
}
```

کتابخانه را نصب کنید:

```sh
npm install coffeegram
```

## 3. روی کامپیوتر خودتان اجرا کنید

Coffeegram هرگز فایل `.env` نمی‌خواند: شما تصمیم می‌گیرید متغیرها چطور به پردازش برسند. در macOS و Linux:

```sh
BOT_TOKEN=123:real-token DEV_TOKEN=456:dev-token node dev.js
```

در PowerShell ویندوز:

```powershell
$env:BOT_TOKEN="123:real-token"; $env:DEV_TOKEN="456:dev-token"; node dev.js
```

ربات **توسعهٔ** خود را در تلگرام باز کنید و `/start` را بفرستید. در ترمینال برای هر آپدیت یک خط لاگ می‌بینید:

```
[coffeegram] 14:03:41 #105 message private:7 @alice "/start"
```

> [!TIP]
> `BOT_TOKEN` حتی وقتی در توسعه فقط `DEV_TOKEN` استفاده می‌شود لازم است: کتابخانه بررسی می‌کند دو توکن مربوط به دو ربات متفاوت باشند و اگر یکی باشند اجرا نمی‌شود.

با Ctrl+C متوقفش کنید. پولینگ هیچ فایل یا پایگاه‌داده‌ای نگه نمی‌دارد، پس چیزی برای پاک‌سازی نیست.

## 4. روی Vercel دیپلوی کنید

1. پروژه را در یک مخزن Git بگذارید و در Vercel وارد کنید (یا از پوشه `vercel` را اجرا کنید).
2. در **Project settings، Environment Variables** مقدارهای `BOT_TOKEN` و `BOT_SECRET` را اضافه کنید (`BOT_SECRET` یک رشتهٔ تصادفی بلند از `A-Z a-z 0-9 _ -` است). `DEV_TOKEN` در محیط عملیاتی لازم نیست.
3. دیپلوی کنید. Vercel مقدار `NODE_ENV=production` را تنظیم می‌کند، پس ربات از `BOT_TOKEN` استفاده می‌کند و `dev_token` را نادیده می‌گیرد.

اگر ممکن است یک هندلر بیشتر از محدودیت پیش‌فرض تابع در طرح شما طول بکشد، آن را بالا ببرید:

```json
{ "functions": { "api/index.js": { "maxDuration": 30 } } }
```

## 5. وب‌هوک را ثبت کنید

تلگرام باید بداند ربات شما کجاست. این کار را **یک بار**، از کامپیوتر خودتان، با متغیرهای **محیط عملیاتی** و بعد از نوشتن هندلرها انجام دهید:

```js
// register-webhook.js
process.env.NODE_ENV = "production";   // use BOT_TOKEN, not the development bot

const bot = require("./bot");

bot.set_webhook("https://your-app.vercel.app/webhook").then(console.log);
```

```sh
BOT_TOKEN=123:real-token BOT_SECRET=your-secret node register-webhook.js
```

`set_webhook` خودش `secret_token` شما و فهرست `bot.allowed_updates()` را می‌فرستد. این فهرست به هندلرهای شما بستگی دارد، پس:

> [!WARNING]
> هر بار که هندلری برای یک نوع آپدیت جدید اضافه می‌کنید (کالبک‌کوئری، واکنش، عضو چت و...)، وب‌هوک را **دوباره** ثبت کنید. نوع آپدیتی که هنگام ثبت در فهرست نبوده هرگز نمی‌رسد.

می‌توانید تلگرام را خودتان هم صدا بزنید:

```sh
curl "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -d url=https://your-app.vercel.app/webhook \
  -d secret_token=<SECRET>
```

حالا `/start` را به ربات **اصلی** بفرستید. 🎉

## قدم بعدی

- بفهمید چه اتفاقی افتاد: [چطور کار می‌کند](03-how-it-works.md).
- منطق واقعی اضافه کنید: [هندلرها](04-handlers.md) و [فیلترها](05-filters.md).
- چیزی کار نمی‌کند؟ [پرسش‌های متداول و رفع اشکال](20-faq.md) را ببینید.

## چک‌لیست

- [ ] دو ربات ساخته شده، دو توکن.
- [ ] `new Bot(BOT_TOKEN, { dev_token })` در فایلی که `dev.js` و `api/index.js` به اشتراک می‌گذارند.
- [ ] `BOT_TOKEN` و `BOT_SECRET` در Vercel تنظیم شده‌اند.
- [ ] وب‌هوک **بعد از** نوشتن هندلرها و با همان راز ثبت شده است.
- [ ] `/start` توسط ربات عملیاتی جواب داده شد.
