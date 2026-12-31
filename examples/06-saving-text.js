// Store a message the way it was written, with its formatting, and send it again later. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/06-saving-text.js
//
// Methods shown: Message.html, Message.markdown. They exist for text messages only: on a photo, a sticker or anything without
// text they throw a TypeError (a caption is not text), so check msg.text first.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

const saved = new Map();   // user id -> { html, markdown }. Use your own database here.

bot.on_message(filters.command("start"), (msg) =>
  msg.reply("Send me formatted text (bold, italic, links, code...) and I will keep it.\n\n/show: send it again as it was\n/html and /markdown: the markup I stored"));

// A text that is not a /command: store it. html() and markdown() are plain strings, safe to put in any database.
bot.on_message(filters.text.not(filters.regex(/^\//)), (msg) => {
  saved.set(msg.from.id, { html: msg.html(), markdown: msg.markdown() });
  return msg.reply("Saved. Try /show, /html and /markdown.");
});

// Send it again, formatted: tell Telegram which markup it is.
bot.on_message(filters.command("show"), async (msg) => {
  const mine = saved.get(msg.from.id);
  if (!mine) return msg.reply("Send me some text first.");
  await msg.reply(mine.html, { parse_mode: "HTML" });
  await msg.reply(mine.markdown, { parse_mode: "MarkdownV2" });      // the same text, from the other markup
});

// Show the markup itself: without a parse_mode it is just text.
bot.on_message(filters.command("html"), (msg) => msg.reply(saved.get(msg.from.id)?.html ?? "Send me some text first."));
bot.on_message(filters.command("markdown"), (msg) => msg.reply(saved.get(msg.from.id)?.markdown ?? "Send me some text first."));

// Anything else that is not text (a photo, a sticker...) has no html() or markdown(): they throw a TypeError.
bot.on_message(filters.create((m) => m.text === null && !m.is_command, "not text"), (msg) => msg.reply("Only text messages can be stored."), { priority: -10 });

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));
