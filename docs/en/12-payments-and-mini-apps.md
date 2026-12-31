# Payments and Mini Apps

<!-- nav -->
[← Previous: Groups and members](11-groups-and-members.md) · [Contents](README.md) · [Next: Tasks and broadcast →](13-tasks-and-broadcast.md)
<!-- /nav -->

Telegram can take payments inside a chat and can open your web page as an app. Coffeegram gives you typed objects and one-word answers for both.

## Telegram Stars (digital goods)

Stars (`XTR`) need **no payment provider and no provider token**. The flow has four steps:

| Step | Who | What |
| --- | --- | --- |
| 1 | You | Send an invoice with `sendInvoice`. |
| 2 | Telegram | Sends a `PreCheckoutQuery`: "is this still for sale?" You must answer within **10 seconds**. |
| 3 | Telegram | Charges the user and sends a message with `successful_payment`. |
| 4 | You | Deliver the product (and keep the charge id if you may refund). |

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

### Refunds

Keep `telegram_payment_charge_id` and call `refundStarPayment`:

```js
bot.on_message(filters.command("refund"), async (msg) => {
  const purchase = await db.last_purchase(msg.from.id);
  if (!purchase) return msg.reply("There is nothing to refund.");
  await bot.call("refundStarPayment", { user_id: msg.from.id, telegram_payment_charge_id: purchase.charge_id });
  return msg.reply("Refunded ⭐");
});
```

## Payments with a provider (physical goods)

With a payment provider (set up in @BotFather, `/mybots`, Payments) you use the provider's token and a real currency. If the product needs delivery, Telegram also asks for **shipping options**:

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

Rules to remember:

- `amount` is in the **smallest unit** of the currency (cents).
- `decline()` always sends a reason (a default one if you give none), because Telegram refuses a `false` answer without it.
- Both answers have deadlines: pre-checkout within 10 seconds, so keep these handlers fast (no slow database calls).
- Treat `invoice_payload` as **yours, but not secret**: verify it against your own data instead of trusting anything inside it.
- Never deliver a product before `successful_payment` arrives.

## Mini Apps (Web Apps)

A Mini App is a web page that opens inside Telegram. Your bot opens it from a button and can receive data back.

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

The page itself talks to Telegram with the official script (`https://telegram.org/js/telegram-web-app.js`):

```html
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script>
  const tg = window.Telegram.WebApp;
  tg.ready();
  document.querySelector("button").onclick = () => tg.sendData(JSON.stringify({ choice: "Tea" }));
</script>
```

> [!WARNING]
> Data from a Mini App is chosen by the page, and so by anyone who can open it. Parse it defensively, check its size and values, and never trust a user id or a price that the page sends.

On Vercel, a file in `public/` (for example `public/app.html`) is served as a static file, next to your bot's function. The `create-coffeegram` template "Mini App launcher" includes a ready demo page ([create-coffeegram](17-create-coffeegram.md)).

## Other commerce and account updates

| Handler | Update |
| --- | --- |
| `on_purchased_paid_media` | A user bought paid media you posted. |
| `on_subscription` | A Stars subscription changed (`BotSubscriptionUpdated`). |
| `on_business_connection` | The bot was connected to or disconnected from a business account. |
| `on_business_message`, `on_edited_business_message` | A message in a connected business account; the `reply_*` shortcuts answer **on behalf of the account**. |
| `on_deleted_business_messages` | Messages were deleted in a business chat. |

```js
bot.on_business_message(filters.text, (msg) => msg.reply("Thanks for writing! We will answer soon."));
```

## Next

[Tasks and broadcast](13-tasks-and-broadcast.md).
