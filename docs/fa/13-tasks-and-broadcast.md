# تسک‌ها و ارسال همگانی

<!-- nav -->
[قبلی: پرداخت‌ها و مینی‌اپ‌ها](12-payments-and-mini-apps.md) · [فهرست](README.md) · [بعدی: دیپلوی و امنیت](14-deployment-and-security.md)
<!-- /nav -->

همه‌چیز با کاربر شروع نمی‌شود. یک پیام صبحگاهی، یادآوری‌ای که موعدش رسیده، پاک‌سازی شبانه: این‌ها **تسک** هستند. تسک تابعی با نام از شماست که یک زمان‌بند با صدا زدن یک URL از اپ شما آن را اجرا می‌کند.

> [!IMPORTANT]
> **هیچ چیز خودش اجرا نمی‌شود.** `bot.task` فقط کد شما را ثبت می‌کند. باید چیزی هم باشد که **روت را صدا بزند**، وگرنه تسک هرگز اجرا نمی‌شود: Vercel Cron، یک سرویس cron بیرونی، GitHub Actions یا crontab سرور شما.

## ثبت یک تسک

```js
const bot = new Bot(process.env.BOT_TOKEN, {
  dev_token: process.env.DEV_TOKEN,
  cron_secret: process.env.CRON_SECRET,          // optional, but strongly recommended
});

bot.task("daily-ping", async ({ task_id, params }) => {
  await bot.send_message(params.chat_id, "Good morning ☕");
});
```

هندلر یک آرگومان می‌گیرد، `{ task_id, params }`. از `bot` در محدودهٔ خودتان استفاده کنید.

## صدا زدن آن

روت `/tasks/<task_id>` است (حرف، رقم، `_` و `-`)، با `GET` یا `POST`. مقدارهای query string و بدنهٔ JSON در `params` ادغام می‌شوند و **بدنه برنده است**.

```sh
curl -fsS -X POST "https://your-app.vercel.app/tasks/daily-ping?chat_id=123" \
  -H "Authorization: Bearer $CRON_SECRET"
```

| رفتار | |
| --- | --- |
| `200` | تسک تمام شد. |
| `500` | تسک خطا داد. خطا با `{ task_id, params }` به‌عنوان آپدیت به `on_error` می‌رود. |
| `401` | `cron_secret` تنظیم شده و هدر `Authorization: Bearer ...` نیست یا اشتباه است. |
| `404` | شناسهٔ تسک ناشناخته. وقتی راز تنظیم شده، راز **اول** بررسی می‌شود، پس کسی که آن را ندارد چیزی از شناسه‌های موجود نمی‌فهمد. |

تسک **تا پایان و پیش از پاسخ** اجرا می‌شود، با همان بودجهٔ انتظار 20 ثانیه‌ای آپدیت، و جزو محدودیت زمانی تابع شما حساب می‌شود. `bot.contexts` در تسک خالی است (آپدیتی نیست).

> [!WARNING]
> **مجوز اختیاری است و بدون راز هر کسی که URL را بداند می‌تواند تسک‌های شما را اجرا کند.** هر وقت روت تسک دارید `cron_secret` را تنظیم کنید.

## گزینه‌های زمان‌بندی

### Vercel Cron

یک ورودی `crons` به `vercel.json` اضافه کنید. اگر پروژه متغیر محیطی `CRON_SECRET` داشته باشد، Vercel آن را به‌صورت `Authorization: Bearer ...` می‌فرستد که دقیقاً همان چیزی است که `cron_secret` بررسی می‌کند:

```json
{ "crons": [{ "path": "/tasks/daily-ping?chat_id=123", "schedule": "0 9 * * *" }] }
```

زمان‌بندی‌ها به **UTC** هستند و طرح رایگان Vercel ممکن است cron را به اجرای روزانه محدود کند (محدودیت‌های فعلی‌شان را بررسی کنید).

### GitHub Actions

برای زمان‌بندی پرتکرارتر از چیزی که طرح شما اجازه می‌دهد خوب است:

```yaml
name: ping
on:
  schedule:
    - cron: "*/10 * * * *"
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "https://your-app.vercel.app/tasks/process-due" -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

### سرور خودتان

```sh
0 9 * * *  curl -fsS -X POST "https://your-app.vercel.app/tasks/daily-ping?chat_id=123" -H "Authorization: Bearer $CRON_SECRET"
```

## الگوها

### مشترک‌ها و پیام روزانه

```js
bot.on_message(filters.command("subscribe"), async (msg) => {
  await db.add_subscriber(msg.chat.id);
  return msg.reply("Subscribed ☕ You will hear from me every morning.");
});

bot.task("daily-digest", async ({ params }) => {
  // parameters come from the URL or the body of the call: check them
  const text = typeof params.text === "string" && params.text ? params.text.slice(0, 500) : "☕ Good morning!";
  const result = await bot.broadcast(await db.list_subscribers(), (chat_id) => bot.send_message(chat_id, text), { per_second: 20 });

  // 403 means the person blocked the bot: stop sending to them
  for (const failure of result.failed) {
    if (failure.error.code === 403) await db.remove_subscriber(Number(failure.chat_id));
  }
  console.log(`daily-digest: sent ${result.sent}, failed ${result.failed.length}`);
});
```

### یادآورها: آنچه موعدش رسیده را بپرسید

در Bot API چیزی مثل «این را یک بار ساعت 17:03 اجرا کن» نیست. الگوی قابل‌اعتماد این است: **زمان موعد را ذخیره کنید و یک تسک پرتکرار آنچه را موعدش رسیده بفرستد**.

```js
bot.on_message(filters.command("remind"), async (msg) => {
  const minutes = Number(msg.args[0]);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return msg.reply("Usage: /remind <minutes> <text>");
  await db.add_reminder({ chat_id: msg.chat.id, due: Date.now() + minutes * 60000, text: msg.args.slice(1).join(" ") });
  return msg.reply(`I will remind you in ${minutes} minutes.`);
});

bot.task("process-due", async () => {
  for (const reminder of await db.take_due_reminders(Date.now())) {     // takes AND marks them done
    await bot.send_message(reminder.chat_id, `⏰ ${reminder.text}`);
  }
});
```

`process-due` را هر دقیقه صدا بزنید (GitHub Actions یا یک زمان‌بند بیرونی) و `take_due_reminders` را اتمی کنید تا دو اجرای هم‌پوشان هرگز دوبار نفرستند.

### پاک‌سازی

```js
bot.task("nightly", async () => {
  await db.delete_old_sessions(Date.now() - 30 * 24 * 3600 * 1000);
});
```

## ارسال همگانی

`bot.broadcast(chat_ids, fn)` برای هر شناسه `fn(chat_id)` را اجرا می‌کند و **در هر ثانیه حداکثر `per_second` فراخوانی شروع می‌کند** (پیش‌فرض 25؛ تلگرام حدود 30 را در همهٔ چت‌ها اجازه می‌دهد) و شکست‌ها را به‌جای پرتاب جمع می‌کند:

```js
const { sent, failed } = await bot.broadcast(chat_ids, (id) => bot.send_message(id, "News!"), { per_second: 20 });

for (const { chat_id, error } of failed) {
  console.log(chat_id, error.code, error.description);     // 403 blocked, 400 chat not found, ...
}
```

- با `429` سازگار می‌شود: تلگرام می‌خواهد صبر کند، صبر می‌کند، **سرعتش را نصف می‌کند**، همان چت را دوباره امتحان می‌کند (تا 3 بار)، و بعد دوباره سرعت می‌گیرد.
- تا تمام شدن همهٔ چت‌ها صبر می‌کند. 10,000 چت با 25 در ثانیه 400 ثانیه طول می‌کشد: **فهرست‌های بلند را تقسیم کنید** بین چند اجرا (مثلاً 5,000 شناسه برای هر فراخوانی تسک، و پیگیری اینکه کجا ایستاده‌اید).
- `per_second` باید بالاتر از 0 باشد (وگرنه `RangeError`).
- ارسال یک *عکس* یا *هر چیز دیگر* همان است: `fn` شما ارسال را انجام می‌دهد.

### تقسیم یک فهرست بلند

```js
bot.task("announce", async ({ params }) => {
  const offset = Number(params.offset ?? 0);
  const batch = (await db.list_users()).slice(offset, offset + 5000);
  const { failed } = await bot.broadcast(batch, (id) => bot.send_message(id, "Big news ☕"), { per_second: 25 });
  for (const f of failed) if (f.error.code === 403) await db.remove_user(Number(f.chat_id));
  // call the task again with offset+5000 until the list is done
  if (batch.length === 5000) await fetch(`${process.env.SELF_URL}/tasks/announce?offset=${offset + 5000}`, {
    method: "POST", headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
});
```

## بعدی

[دیپلوی و امنیت](14-deployment-and-security.md).
