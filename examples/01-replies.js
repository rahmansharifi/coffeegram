// Replies of every kind. Send the bot a document, an audio file, a voice message, a GIF, a sticker or a round video,
// and it sends the same thing back. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/01-replies.js
//
// Methods shown: Message.reply, reply_document, reply_audio, reply_voice, reply_animation, reply_sticker, reply_video_note,
// reply_media_group, reply_chat_action, reply_long; Bot.send_video_note.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

// Replace these with your own photos: a file_id, or an HTTPS URL.
const PHOTO_1 = "https://example.com/photo-1.jpg";
const PHOTO_2 = "https://example.com/photo-2.jpg";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// reply() is the short name of reply_text().
bot.on_message(filters.command("start"), (msg) =>
  msg.reply("Send me a document, audio, voice message, GIF, sticker or round video and I send it back.\n\n/album  /typing  /long  /quote"));

// Every file has a file_id: sending it again uploads nothing.
bot.on_message(filters.document, (msg) => msg.reply_document(msg.document.file_id, { caption: "Your document, back again" }));
bot.on_message(filters.audio, (msg) => msg.reply_audio(msg.audio.file_id));
bot.on_message(filters.voice, (msg) => msg.reply_voice(msg.voice.file_id));
bot.on_message(filters.create((m) => !!m.animation, "a GIF"), (msg) => msg.reply_animation(msg.animation.file_id));
bot.on_message(filters.create((m) => !!m.sticker, "a sticker"), (msg) => msg.reply_sticker(msg.sticker.file_id));

bot.on_message(filters.create((m) => !!m.video_note, "a round video"), async (msg) => {
  await msg.reply_video_note(msg.video_note.file_id);
  // The same thing by chat id: bot.send_video_note takes a file_id, or the received media object itself.
  await bot.send_video_note(msg.chat.id, msg.video_note);
});

// An album of 2 to 10 photos, videos, documents or audio files. It resolves to one Message per item.
bot.on_message(filters.command("album"), (msg) =>
  msg.reply_media_group([{ type: "photo", media: PHOTO_1, caption: "Two photos" }, { type: "photo", media: PHOTO_2 }]));

// "typing..." shows for 5 seconds, or until the bot sends something.
bot.on_message(filters.command("typing"), async (msg) => {
  await msg.reply_chat_action("typing");
  await sleep(1500);
  await msg.reply("Done thinking.");
});

// A text longer than 4096 characters, as several messages cut at paragraph, line or word breaks.
bot.on_message(filters.command("long"), (msg) => msg.reply_long("A paragraph of text that goes on and on.\n\n".repeat(300)));

// { quote: true } makes a reply to the message that is answered.
bot.on_message(filters.command("quote"), (msg) => msg.reply("This one quotes your message", { quote: true }));

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));

