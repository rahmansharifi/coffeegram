# مستندات Coffeegram

[English](README.md) | **فارسی**

راهنمای کامل [Coffeegram](https://www.npmjs.com/package/coffeegram) نسخهٔ 2.0، فریم‌ورکی برای ربات‌های تلگرام با Node.js: از اولین ربات تا محیط عملیاتی. همه‌چیز به **انگلیسی و فارسی** است، با مثال اجراشدنی برای هر متد.

## از کجا شروع کنیم

| | |
| --- | --- |
| **یاد بگیرید** | [راهنما](docs/fa/README.md): 20 صفحه، از [مقدمه](docs/fa/01-introduction.md) و [شروع سریع](docs/fa/02-quick-start.md) تا [دیپلوی و امنیت](docs/fa/14-deployment-and-security.md) و [تست](docs/fa/19-testing.md). |
| **چیزی را جست‌وجو کنید** | [مرجع](docs/fa/reference/README.md): هر کلاس، متد، فیلتر و نوع، تولیدشده از تعریف‌های TypeScript. |
| **کد کارا کپی کنید** | [نه ربات نمونه](examples/README.fa.md) که هر متد را صدا می‌زنند و [یک ربات تست‌شده](examples/testing). |
| **پروژه شروع کنید** | `npm create coffeegram`: 22 قالب، JavaScript یا TypeScript ([create-coffeegram](docs/fa/17-create-coffeegram.md)). |
| **گیر کرده‌اید** | [پرسش‌های متداول و رفع اشکال](docs/fa/20-faq.md). |

## یک ربات در شش خط

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });

bot.on_message(filters.command("start"), (msg) => msg.reply("Hello ☕"));

module.exports = bot;
```

## این مخزن چه دارد

```
docs/
  en/            راهنما به انگلیسی (20 صفحه و مرجع)
  fa/            راهنما به فارسی (همان صفحه‌ها، همان ساختار)
examples/        نه ربات نمونه و یک ربات تست‌شده
scripts/
  check-docs.js          لینک‌ها، anchorها، بلوک‌های کد، هم‌خوانی انگلیسی و فارسی
  generate-reference.js  مرجع را از تعریف‌های TypeScript می‌سازد
  test-examples.js       هر مثال را روی یک Bot API شبیه‌سازی‌شده اجرا می‌کند
```

## کار روی مستندات

```sh
npm install                # coffeegram و typescript را نصب می‌کند
npm run check              # لینک‌ها، anchorها، بلوک‌های کد، هم‌خوانی انگلیسی و فارسی (نصب لازم ندارد)
npm run test:examples      # هر مثال اجرا می‌شود و هر متد فهرست‌شده صدا زده می‌شود
npm run reference          # صفحه‌های مرجع را از node_modules/coffeegram دوباره می‌سازد
```

بررسی‌ها با هر push از طریق [GitHub Actions](.github/workflows/check.yml) اجرا می‌شوند. سبک نوشتن، قاعده‌های ترجمه و واژه‌نامه در [CONTRIBUTING.md](CONTRIBUTING.md) است.

## مجوز

[MIT](LICENSE)
