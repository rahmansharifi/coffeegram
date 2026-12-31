// Editing, pinning and reacting, on the objects and by ids. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/03-edit-and-pin.js
//
// Methods shown: Message.edit, edit_caption, edit_media, edit_reply_markup, pin, unpin, react;
// Bot.edit_message_caption, edit_message_media, edit_message_reply_markup, pin_message, unpin_message, set_reaction.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

// Replace these with your own photos: a file_id, or an HTTPS URL.
const PHOTO_1 = "https://example.com/photo-1.jpg";
const PHOTO_2 = "https://example.com/photo-2.jpg";
const KEYBOARD = { inline_keyboard: [[{ text: "A button", callback_data: "nothing" }]] };

bot.on_message(filters.command("start"), (msg) => msg.reply("/demo edits our own messages, /byid does the same with ids, /react reacts to a message."));

// reply() resolves to the Message we sent, and a Message can be edited, pinned and reacted to.
bot.on_message(filters.command("demo"), async (msg) => {
  const status = await msg.reply("Working...");
  await status.edit("Still working...");                          // edit() is the short name of edit_text()
  await status.react("🔥");                                       // react(null) removes the reaction again
  await status.pin({ disable_notification: true });               // the bot needs the right to pin messages
  await status.unpin();

  const photo = await msg.reply_photo(PHOTO_1, { caption: "A photo", reply_markup: KEYBOARD });
  await photo.edit_caption("A new caption");
  await photo.edit_media({ type: "photo", media: PHOTO_2, caption: "Another photo" });
  await photo.edit_reply_markup();                                // no argument: the buttons disappear
  await status.edit("Done ✅");
});

// The same by ids: handy when you stored a chat id and a message id earlier.
bot.on_message(filters.command("byid"), async (msg) => {
  const chat_id = msg.chat.id;
  const photo = await bot.send_photo(chat_id, PHOTO_1, { caption: "A photo", reply_markup: KEYBOARD });
  const target = { chat_id, message_id: photo.id };               // or { inline_message_id } for an inline message
  await bot.edit_message_caption(target, "A new caption");
  await bot.edit_message_media(target, { type: "photo", media: PHOTO_2 });
  await bot.edit_message_reply_markup(target, { inline_keyboard: [[{ text: "Another button", callback_data: "nothing" }]] });
  await bot.pin_message(chat_id, photo.id);
  await bot.unpin_message(chat_id, photo.id);
  await bot.set_reaction(chat_id, photo.id, "👍", { is_big: true });
});

// Reply to any message with /react: the bot reacts 👍 to it (to your command when it is not a reply).
bot.on_message(filters.command("react"), (msg) => (msg.reply_to_message ?? msg).react("👍"));

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));

