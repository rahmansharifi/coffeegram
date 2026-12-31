# پرداخت‌ها و مینی‌اپ‌ها

<!-- nav -->
[قبلی: گروه‌ها و اعضا](11-groups-and-members.md) · [فهرست](README.md) · [بعدی: تسک‌ها و ارسال همگانی](13-tasks-and-broadcast.md)
<!-- /nav -->

تلگرام می‌تواند داخل چت پرداخت بگیرد و می‌تواند صفحهٔ وب شما را به‌صورت اپ باز کند. Coffeegram برای هر دو شیءهای تایپ‌شده و پاسخ‌های یک‌کلمه‌ای می‌دهد.

## Telegram Stars (کالای دیجیتال)

Stars (`XTR`) **به ارائه‌دهندهٔ پرداخت و توکن ارائه‌دهنده نیاز ندارد**. جریان چهار قدم دارد:

| قدم | چه کسی | چه می‌کند |
| --- | --- | --- |
| 1 | شما | با `sendInvoice` یک فاکتور می‌فرستید. |
| 2 | تلگرام | یک `PreCheckoutQuery` می‌فرستد: «هنوز برای فروش است؟» باید در **10 ثانیه** جواب بدهید. |
| 3 | تلگرام | از کاربر پول می‌گیرد و پیامی با `successful_payment` می‌فرستد. |
| 4 | شما | محصول را تحویل می‌دهید (و اگر ممکن است برگردانید، شناسهٔ پرداخت را نگه می‌دارید). |

```js
const PRODUCT = { title: "Coffee ☕", description: "One virtual coffee", payload: "coffee-1", price: 5 };

bot.on_message(filters.command("buy"), (msg) =>
  bot.call("sendInvoice", {
    chat_id: msg.chat.id,
    title: PRODUCT.title,
    description: PRODUCT.description,
    payload: PRODUCT.payload,
    currency: "XTR",
    prices: [{ label: PRODUCT.title, amount: PRODUCT.price }],
  }));

// check what is being bought: payload, currency and amount
bot.on_pre_checkout_query((q) =>
  q.invoice_payload === PRODUCT.payload && q.currency === "XTR" && q.total_amount === PRODUCT.price
    ? q.approve()
    : q.decline("This product is no longer available."));

bot.on_message(filters.create((m) => !!m.successful_payment, "payment"), async (msg) => {
  const payment = msg.successful_payment;
  await db.save_purchase(msg.from.id, { charge_id: payment.telegram_payment_charge_id, amount: payment.total_amount });
  await msg.reply("Thank you! Your coffee is on its way ☕");
});
```

### بازپرداخت

`telegram_payment_charge_id` را نگه دارید و `refundStarPayment` را صدا بزنید:

```js
bot.on_message(filters.command("refund"), async (msg) => {
  const purchase = await db.last_purchase(msg.from.id);
  if (!purchase) return msg.reply("There is nothing to refund.");
  await bot.call("refundStarPayment", { user_id: msg.from.id, telegram_payment_charge_id: purchase.charge_id });
  return msg.reply("Refunded ⭐");
});
```

## پرداخت با ارائه‌دهنده (کالای فیزیکی)

با یک ارائه‌دهندهٔ پرداخت (در @BotFather، `/mybots`، Payments تنظیم می‌شود) از توکن ارائه‌دهنده و یک ارز واقعی استفاده می‌کنید. اگر محصول ارسال می‌خواهد، تلگرام **گزینه‌های ارسال** را هم می‌پرسد:

```js
bot.on_message(filters.command("buy"), (msg) =>
  bot.call("sendInvoice", {
    chat_id: msg.chat.id,
    title: "Coffee mug",
    description: "A mug for your coffee",
    payload: "mug-1",
    provider_token: process.env.PAYMENT_TOKEN,
    currency: "EUR",
    prices: [{ label: "Coffee mug", amount: 1500 }],       // the smallest unit: 15.00
    need_shipping_address: true,
    is_flexible: true,                                      // Telegram will ask for shipping options
  }));

bot.on_shipping_query((q) =>
  q.shipping_address.country_code === "DE"
    ? q.approve([{ id: "post", title: "Post", prices: [{ label: "Post", amount: 500 }] }])
    : q.decline("Sorry, we only deliver to Germany."));

bot.on_pre_checkout_query((q) => (q.invoice_payload === "mug-1" ? q.approve() : q.decline("Unknown product.")));
```

نکته‌هایی که باید یادتان بماند:

- `amount` به **کوچک‌ترین واحد** ارز است (سنت).
- `decline()` همیشه دلیلی می‌فرستد (اگر ندهید یک دلیل پیش‌فرض)، چون تلگرام پاسخ `false` بدون آن را رد می‌کند.
- هر دو جواب مهلت دارند: pre-checkout در 10 ثانیه، پس این هندلرها را سریع نگه دارید (بدون فراخوانی کند پایگاه‌داده).
- `invoice_payload` را **مال خودتان، اما نه محرمانه** بگیرید: آن را با داده‌های خودتان بسنجید، به چیزی داخلش اعتماد نکنید.
- هرگز پیش از رسیدن `successful_payment` محصول را تحویل ندهید.

## مینی‌اپ‌ها (Web Apps)

مینی‌اپ یک صفحهٔ وب است که داخل تلگرام باز می‌شود. ربات شما آن را از یک دکمه باز می‌کند و می‌تواند داده را پس بگیرد.

```js
const WEBAPP_URL = process.env.WEBAPP_URL;     // https only

bot.on_message(filters.command("start"), (msg) =>
  msg.reply("Open the app:", {
    reply_markup: { keyboard: [[{ text: "Open app", web_app: { url: WEBAPP_URL } }]], resize_keyboard: true },
  }));

// Data sent with Telegram.WebApp.sendData() arrives as a message with web_app_data,
// but only when the app was opened from a KEYBOARD button like the one above.
bot.on_message(filters.create((m) => !!m.web_app_data, "web app data"), (msg) => {
  let choice = "";
  try {
    choice = String(JSON.parse(msg.web_app_data.data).choice ?? "").slice(0, 50);
  } catch {
    // not JSON
  }
  return msg.reply(choice ? `You chose: ${choice}` : "I could not read that.");
});
```

خود صفحه با اسکریپت رسمی (`https://telegram.org/js/telegram-web-app.js`) با تلگرام صحبت می‌کند:

```html
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script>
  const tg = window.Telegram.WebApp;
  tg.ready();
  document.querySelector("button").onclick = () => tg.sendData(JSON.stringify({ choice: "Tea" }));
</script>
```

> [!WARNING]
> دادهٔ یک مینی‌اپ را خود صفحه (و هر کسی که می‌تواند آن را باز کند) انتخاب می‌کند. آن را محتاطانه تجزیه کنید، اندازه و مقدارها را بررسی کنید و هرگز به شناسهٔ کاربر یا قیمتی که صفحه می‌فرستد اعتماد نکنید.

روی Vercel، فایلی در `public/` (مثلاً `public/app.html`) به‌صورت فایل استاتیک، کنار تابع ربات سرو می‌شود. قالب «Mini App launcher» در `create-coffeegram` یک صفحهٔ دموی آماده دارد ([create-coffeegram](17-create-coffeegram.md)).

## آپدیت‌های دیگر تجارت و حساب

| هندلر | آپدیت |
| --- | --- |
| `on_purchased_paid_media` | کاربری رسانهٔ پولی‌ای را که گذاشته بودید خرید. |
| `on_subscription` | اشتراک Stars تغییر کرد (`BotSubscriptionUpdated`). |
| `on_business_connection` | ربات به یک حساب بیزینس وصل یا از آن جدا شد. |
| `on_business_message`، `on_edited_business_message` | پیامی در یک حساب بیزینس متصل؛ میان‌برهای `reply_*` **از طرف حساب** جواب می‌دهند. |
| `on_deleted_business_messages` | پیام‌هایی در یک چت بیزینس حذف شدند. |

```js
bot.on_business_message(filters.text, (msg) => msg.reply("Thanks for writing! We will answer soon."));
```

## بعدی

[تسک‌ها و ارسال همگانی](13-tasks-and-broadcast.md).
