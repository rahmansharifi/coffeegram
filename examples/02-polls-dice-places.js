// Polls, quizzes, dice, contacts and venues, as replies and by chat id. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/02-polls-dice-places.js
//
// Methods shown: Message.reply_poll, reply_dice, reply_contact, reply_venue, stop_poll;
// Bot.send_poll, send_dice, send_contact, send_venue.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

bot.on_message(filters.command("start"), (msg) =>
  msg.reply("/poll  /quiz  /dice [emoji]  /contact  /venue  /all\nReply to a poll with /stop to close it."));

// Options are plain strings (or { text } objects).
bot.on_message(filters.command("poll"), (msg) => msg.reply_poll("What is the best drink?", ["Coffee ☕", "Tea 🍵", "Water 💧"], { is_anonymous: false }));

bot.on_message(filters.command("quiz"), (msg) =>
  msg.reply_poll("What is 2 + 2?", ["3", "4", "5"], { type: "quiz", correct_option_ids: [1], explanation: "Basic arithmetic." }));

// One of 🎲 🎯 🏀 ⚽ 🎳 🎰. The result is in .dice.value of the message that comes back.
bot.on_message(filters.command("dice"), async (msg) => {
  const sent = await msg.reply_dice(msg.args[0] ?? "🎲");
  console.log("the dice shows", sent.dice?.value);
});

bot.on_message(filters.command("contact"), (msg) => msg.reply_contact("+1234567890", "Coffee", { last_name: "Bot" }));
bot.on_message(filters.command("venue"), (msg) => msg.reply_venue(52.5163, 13.3777, "Brandenburg Gate", "Pariser Platz, Berlin"));

// Stop a poll: the Message of a poll has stop_poll(), which resolves to the final Poll.
bot.on_message(filters.command("stop"), async (msg) => {
  const target = msg.reply_to_message;
  if (!target?.poll) return msg.reply("Reply to a poll with /stop.");
  const closed = await target.stop_poll();
  return msg.reply(`Poll closed with ${closed.total_voter_count} votes.`);
});

// The same sends by chat id, for when there is no message to reply to (a schedule, a broadcast...).
bot.on_message(filters.command("all"), async (msg) => {
  const chat_id = msg.chat.id;
  await bot.send_poll(chat_id, "Tea or coffee?", ["Tea", "Coffee"]);
  await bot.send_dice(chat_id, "🎰");
  await bot.send_contact(chat_id, "+1234567890", "Coffee");
  await bot.send_venue(chat_id, 52.5163, 13.3777, "Brandenburg Gate", "Pariser Platz, Berlin");
});

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));

