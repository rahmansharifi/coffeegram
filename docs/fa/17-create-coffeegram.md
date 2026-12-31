# create-coffeegram

<!-- nav -->
[قبلی: TypeScript](16-typescript.md) · [فهرست](README.md) · [بعدی: مثال‌ها](18-examples.md)
<!-- /nav -->

`create-coffeegram` یک scaffolder است: چند پرسش می‌پرسد و یک پروژهٔ آماده (JavaScript یا TypeScript، برای Vercel) با ربات کارا می‌نویسد، تا از چیزی شروع کنید که اجرا می‌شود.

```sh
npm create coffeegram
```

با `pnpm create coffeegram`، `yarn create coffeegram` و `bun create coffeegram` هم کار می‌کند؛ مدیر بسته‌ای که آن را اجرا کرده همانی است که برای نصب وابستگی‌ها استفاده می‌کند. Node.js نسخهٔ 18 یا بالاتر. **هیچ وابستگی** ندارد.

## چه می‌پرسد

همه‌چیز تعاملی پرسیده می‌شود؛ پرچم (flag) ندارد.

| # | پرسش | نکته |
| --- | --- | --- |
| 1 | **نام پروژه** | پوشه و نام بستهٔ npm: حرف کوچک، رقم، `.`، `_` و `-`. |
| 2 | **زبان** | JavaScript، یا TypeScript (در توسعه با `tsx` اجرا می‌شود). |
| 3 | **قالب** | یکی از 22 مورد، در شش گروه (پایین). |
| 4 | **URL دیپلوی** (اختیاری) | پیش‌فرض اسکریپت `register-webhook` می‌شود. رد کنید و بعداً URL را به‌عنوان آرگومان بدهید. باید `https://` باشد. |
| 5 | **وابستگی‌ها نصب شود؟** | با مدیر بسته‌ای که CLI را اجرا کرده. |
| 6 | **مخزن git ساخته شود؟** | وقتی پوشه از قبل داخل یک مخزن است رد می‌شود. |

اگر پوشه از قبل وجود داشته باشد و خالی نباشد، می‌پرسد **ادغام** (فایل‌های موجود را نگه دارد، آنچه نیست را اضافه کند و اسکریپت‌ها و وابستگی‌های گم‌شدهٔ `package.json` را بیفزاید)، **بازنویسی** (بعد از تأیید دوم، اول پوشه را خالی می‌کند) یا **لغو**.

## چه می‌گیرید

```
my-coffee-bot/
  bot.js | bot.ts            your bot: handlers, filters, contexts
  api/index.js | .ts         the Vercel function: the Express app of the bot
  dev.js | .ts               long polling, on the development bot
  register-webhook.js | .ts  registers the production webhook
  db.js | .ts                (templates that store data) placeholder storage
  public/app.html            (Mini App template only) a demo page
  vercel.json  package.json  .env.example  .gitignore  README.md
  tsconfig.json              (TypeScript only)
```

- **دو ربات.** `BOT_TOKEN` عملیاتی است، `DEV_TOKEN` ربات دوم برای توسعه. `BOT_SECRET` رازِ وب‌هوک است.
- **Coffeegram `^6.0.0`** وابستگی است. پروژه‌های TypeScript `typescript`، `tsx`، `@types/node` و `@types/express` را اضافه می‌کنند.
- **بدون بارگذاری `.env`.** پروژه‌های تولیدشده فایل `.env` را بارگذاری نمی‌کنند (بدون `dotenv`): متغیرها را در شل یا تنظیمات Vercel بدهید. `.env.example` نام‌ها را فهرست می‌کند.
- **`register-webhook`** همیشه از `BOT_TOKEN` استفاده می‌کند، `NODE_ENV` هر چه باشد، `/webhook` را خودش به URL اضافه می‌کند و راز و `allowed_updates` را می‌فرستد.
- **یک README** در پروژه توسعه، دیپلوی و ثبت وب‌هوک را توضیح می‌دهد، از جمله متغیرهایی که قالب لازم دارد.

اسکریپت‌ها (`npm run ...`): `dev` پولینگ را شروع می‌کند؛ `register -- <url>` وب‌هوک را ثبت می‌کند؛ پروژه‌های TypeScript `typecheck` هم دارند.

## 22 قالب

### مبانی

| قالب | چه نشان می‌دهد |
| --- | --- |
| **Echo bot** | کوچک‌ترین ربات: `/start` سلام می‌کند و هر متن دیگر پس فرستاده می‌شود. |
| **Commands with arguments** | `/help`، `/roll [sides]`، `/sum 1 2 3`، `/about` با `msg.args`، و یک fallback با اولویت پایین برای دستورهای ناشناخته که دستورهای ربات‌های دیگر را نادیده می‌گیرد. |
| **Reply keyboard** | دکمه‌های منو، دکمه‌هایی که مکان یا مخاطب کاربر را می‌خواهند، هندلر هر دو، و دکمه‌ای که کیبورد را پنهان می‌کند. |
| **Media handlers** | عکس (با `file_id` پس فرستاده می‌شود)، سند، صدا، آهنگ، ویدیو و استیکر. |
| **Deep links and referrals** | `t.me/bot?start=ref_123`: رفرال `ref_<id>`، کد `promo_<code>` و لینک دعوت هر کاربر؛ payloadها بررسی می‌شوند. |

### دکمه‌ها و حالت اینلاین

| قالب | چه نشان می‌دهد |
| --- | --- |
| **Inline keyboard and callback routes** | دکمه‌هایی که دادهشان با یک روت ساخته و تطبیق داده می‌شود، با fallback تا هیچ دکمه‌ای تا ابد نچرخد. |
| **Paginated list** | `/list` صفحهٔ 1 از 47 آیتم را نشان می‌دهد؛ قبلی و بعدی همان پیام را از طریق روت `page/:n` ویرایش می‌کنند. |
| **Inline bot** | پیشنهادها برای کوئری خالی، الگو با گروه نام‌دار، 120 نتیجه در صفحه‌ها، کوئری فقط‌چت‌خصوصی و fallback. |

### گفتگوها و اپ‌های کوچک

| قالب | چه نشان می‌دهد |
| --- | --- |
| **Multi-step conversation** | نام، بعد سن، با یک `step` برای هر کاربر که به‌عنوان کانتکست بارگذاری می‌شود. |
| **To-do list** | کارها به‌شکل دکمهٔ اینلاین: افزودن، تیک زدن، حذف؛ هر کار مال کاربری است که لمس کرده. |
| **Multiple languages** | انگلیسی، اسپانیایی و آلمانی: یک کانتکست `lang` و منوی `/language`. |
| **Polls and quizzes** | `/poll`، `/quiz`، ثبت رأی‌ها با `poll_answer` و `/results`. |
| **Dice game** | `/duel` دو تاس را در برابر ربات می‌اندازد؛ تاس‌هایی که کاربر می‌فرستد جواب می‌گیرند. |

### گروه‌ها و کانال‌ها

| قالب | چه نشان می‌دهد |
| --- | --- |
| **Welcome new members** | به اعضای جدید خوش‌آمد می‌گوید، `/rules`، ادمین‌های جدید را اعلام می‌کند. |
| **Moderation** | `/ban`، `/unban`، `/mute` برای ادمین‌ها (با تلگرام بررسی می‌شود) و حذف لینک غیرادمین‌ها. |
| **Join request gate** | کسانی را که «I'm human» را لمس می‌کنند تأیید می‌کند؛ دکمه فقط برای شخصی کار می‌کند که برایش فرستاده شده. |
| **Reactions** | `/react` و تشکر وقتی کسی با ❤ واکنش می‌دهد. |

### پرداخت‌ها و مینی‌اپ‌ها

| قالب | چه نشان می‌دهد |
| --- | --- |
| **Payments with Telegram Stars** | `/buy`، بررسی‌های pre-checkout، ثبت خرید و `/refund`. بدون توکن ارائه‌دهنده. |
| **Mini App launcher** | دکمه‌ای که `WEBAPP_URL` را باز می‌کند و دادهٔ صفحه که خوانده و بررسی می‌شود. `public/app.html` را دارد. |

### اتوماسیون

| قالب | چه نشان می‌دهد |
| --- | --- |
| **Handler pipeline** | لاگر در گروه -2، کنترل سیل در گروه -1 با `StopPropagation` و `ContinuePropagation` در گروه 0. |
| **Scheduled messages with Vercel Cron** | `/subscribe` و تسک روزانه‌ای که Vercel Cron ساعت 09:00 UTC صدا می‌زند، با `bot.broadcast` فرستاده می‌شود. ورودی `crons` و `CRON_SECRET` را اضافه می‌کند. |
| **Admin broadcast and stats** | کاربران را به خاطر می‌سپارد؛ `/stats` و `/broadcast <text>` برای شناسه‌های `ADMIN_IDS`. |

قالب‌هایی که آماده‌سازی بیشتر می‌خواهند در README تولیدشدهٔ خودشان می‌گویند: متغیرهای محیطی که می‌خوانند (`WEBAPP_URL`، `CRON_SECRET`، `ADMIN_IDS`)، قدم‌های BotFather (`/setinline`، دسترسی‌های ادمین گروه) و نکته‌هایی مثل «طرح رایگان Vercel فقط cronهای روزانه می‌دهد».

> [!WARNING]
> ذخیره‌سازی در قالب‌هایی که داده نگه می‌دارند یک **جایگزین درون‌حافظه** (`db.js`) است. با ری‌استارت همه‌چیز را فراموش می‌کند و هر اینستنس سرورلس نسخهٔ خودش را دارد. پیش از محیط عملیاتی با پایگاه‌دادهٔ خودتان عوضش کنید؛ Coffeegram به آن دست نمی‌زند ([کانتکست‌ها](06-contexts.md)).

## استفاده از یک قالب به‌عنوان نقطهٔ شروع

1. تولید کنید، نصب کنید، `BOT_TOKEN` و `DEV_TOKEN` را بدهید، `npm run dev` را اجرا کنید.
2. `bot.js` را بخوانید: هر قالب یک فایل کوتاه با توضیح «چرا» است.
3. تغییرش دهید، روی Vercel دیپلوی کنید، `npm run register -- https://your-app.vercel.app` را اجرا کنید.

## بعدی

[مثال‌ها](18-examples.md): نه نمایش بزرگ‌تر از هر متد.
