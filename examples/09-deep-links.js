// Deep links and routes: the start parameter, the inline query and the callback data all work the same way, and a route
// builds the text it matches. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/09-deep-links.js
//
// Filters shown: filters.start, start.prefix, start.route, start.empty, start.any, start.link, route.build, route.link;
// filters.inline_query.route; filters.callback_data.route; Message.start_param.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

// One definition for each: the place that creates the text and the handler that reads it can never drift apart.
const referral = filters.start.route("ref-:id");                    // https://t.me/your_bot?start=ref-123456789
const item_link = filters.start.route("item-:sku");                 // https://t.me/your_bot?start=item-mug
const search = filters.inline_query.route("find :kind");            // @your_bot find cafes
const order = filters.callback_data.route("order/:id/:action");     // the data of a button: order/12/cancel

const ITEMS = { mug: "Coffee mug ☕", beans: "Coffee beans 🫘" };

// ---- a plain /start: show the user their own links
bot.on_message(filters.start.empty, (msg) =>
  msg.reply([
    "Hello! Share me with friends:",
    referral.link(bot.username, { id: msg.from.id }),                // https://t.me/<bot>?start=ref-<your id>
    "",
    "Or open an item directly:",
    item_link.link(bot.username, { sku: "mug" }),
  ].join("\n"), {
    reply_markup: { inline_keyboard: [[
      { text: "Find cafes", switch_inline_query_current_chat: search.build({ kind: "cafes" }) },   // types "find cafes" for the user
      { text: "Order a mug", callback_data: order.build({ id: 1, action: "buy" }) },
    ]] },
  }));

// ---- /start ref-123456789: a referral. The id is only what the link claims, so it is a hint, never proof.
bot.on_message(referral, (msg) => {
  const referrer = Number(msg.params.id);
  if (referrer === msg.from.id) return msg.reply("That is your own link 🙂");
  return msg.reply(`Welcome! You were invited by ${referrer}.`);
});

// ---- /start item-mug: a link to one item
bot.on_message(item_link, (msg) => {
  const title = ITEMS[msg.params.sku];                               // typed by whoever made the link: look it up, never trust it
  return title ? msg.reply(`Here it is: ${title}`) : msg.reply("That item is gone.");
});

// ---- /start promo-summer: a prefix, and msg.start_param holds the whole parameter
bot.on_message(filters.start.prefix("promo-"), (msg) => msg.reply(`Promo code ${msg.start_param.slice("promo-".length)} noted.`));

// ---- /start help: an exact parameter
bot.on_message(filters.start("help"), (msg) => msg.reply("This is the help you asked for in the link."));

// ---- a /start with a parameter that nothing above knows (the lowest priority of the group, so it runs last)
bot.on_message(filters.start.any, (msg) => msg.reply("Sorry, I do not know that link."), { priority: -1 });

// ---- inline mode: @your_bot find cafes
bot.on_inline_query(search, (q) =>
  q.answer([{ type: "article", id: "1", title: `Looking for ${q.params.kind}`, input_message_content: { message_text: `Let us find ${q.params.kind}` } }], { cache_time: 30 }));

// ---- the buttons built with order.build(...)
bot.on_callback_query(order, async (q) => {
  const id = Number(q.params.id);
  if (!Number.isInteger(id)) return q.answer("Bad order");           // the data comes from the client: validate it
  await q.answer();
  return q.reply(`Order ${id}: ${q.params.action}`);
});

bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 });

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));
