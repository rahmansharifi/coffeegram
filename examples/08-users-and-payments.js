// Writing to a user privately, profile photos, and the two answers a payment needs. Run it with:
//   BOT_TOKEN=... DEV_TOKEN=... PAYMENT_TOKEN=<provider token from @BotFather> node examples/08-users-and-payments.js
//
// Methods shown: User.send_message, profile_photos; PreCheckoutQuery.approve, decline; ShippingQuery.approve, decline.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

const PRODUCT = { title: "Coffee mug", description: "A mug for your coffee", payload: "mug-1", price: 1500 };   // 15.00 in the smallest unit

bot.on_message(filters.command("start"), (msg) => msg.reply("/avatar: your profile photo\n/pm: a private message (in a group)\n/buy: buy a mug"));

// A User can be written to privately: it works only after the user has started the bot (Telegram answers 403 before).
bot.on_message(filters.group.and(filters.command("pm")), async (msg) => {
  try {
    await msg.from.send_message("Here is your private message 🤫");
    return await msg.reply("I sent you a private message.");
  } catch {
    return msg.reply("Start the bot in a private chat first, then try again.");
  }
});

// Profile photos: each photo comes in several sizes, smallest first.
bot.on_message(filters.command("avatar"), async (msg) => {
  const { total_count, photos } = await msg.from.profile_photos({ limit: 1 });
  if (total_count === 0) return msg.reply("You have no profile photo.");
  return msg.reply_photo(photos[0].at(-1).file_id, { caption: `You have ${total_count} profile photos.` });
});

// An invoice for a physical product that needs a shipping address.
bot.on_message(filters.command("buy"), (msg) =>
  bot.call("sendInvoice", {
    chat_id: msg.chat.id,
    title: PRODUCT.title,
    description: PRODUCT.description,
    payload: PRODUCT.payload,
    provider_token: process.env.PAYMENT_TOKEN,
    currency: "EUR",
    prices: [{ label: PRODUCT.title, amount: PRODUCT.price }],
    need_shipping_address: true,
    is_flexible: true,
  }));

// Telegram asks which shipping options exist for the address.
bot.on_shipping_query((q) =>
  q.shipping_address.country_code === "DE"
    ? q.approve([{ id: "post", title: "Post", prices: [{ label: "Post", amount: 500 }] }])
    : q.decline("Sorry, we only deliver to Germany."));

// ...and asks for the last confirmation before charging: answer within 10 seconds.
bot.on_pre_checkout_query((q) =>
  q.invoice_payload === PRODUCT.payload ? q.approve() : q.decline("This product is no longer available."));

bot.on_message(filters.create((m) => !!m.successful_payment, "a payment"), (msg) => msg.reply("Thank you! Your mug is on its way ☕"));

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));
