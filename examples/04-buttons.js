// What a button can do: every kind of answer, edit and reply of a callback query. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/04-buttons.js
//
// Methods shown: CallbackQuery.answer_alert, answer_url, answer_game, edit, edit_caption, edit_media, edit_reply_markup,
// delete, pin, unpin, reply, reply_text, reply_photo, reply_video, reply_document, reply_audio, reply_voice, reply_animation,
// reply_sticker, reply_location; CallbackQuery.is_inline, is_game and game_short_name.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

// Replace these with your own files: a file_id, or an HTTPS URL.
const URL = {
  photo: "https://example.com/photo-1.jpg",
  photo_2: "https://example.com/photo-2.jpg",
  video: "https://example.com/clip.mp4",
  document: "https://example.com/report.pdf",
  audio: "https://example.com/song.mp3",
  voice: "https://example.com/voice.ogg",
  animation: "https://example.com/funny.gif",
  sticker: "https://example.com/sticker.webp",
};

const MENU = {
  inline_keyboard: [
    [{ text: "Alert", callback_data: "alert" }, { text: "Open the bot", callback_data: "link" }],
    [{ text: "Reply", callback_data: "reply" }, { text: "Send files", callback_data: "files" }],
    [{ text: "Edit this", callback_data: "edit" }, { text: "Pin", callback_data: "pin" }, { text: "Unpin", callback_data: "unpin" }],
    [{ text: "Delete", callback_data: "delete" }],
  ],
};
const PHOTO_BUTTONS = {
  inline_keyboard: [[{ text: "New caption", callback_data: "caption" }, { text: "New photo", callback_data: "swap" }, { text: "Hide buttons", callback_data: "hide" }]],
};

bot.on_message(filters.command("start"), (msg) => msg.reply("Tap a button:", { reply_markup: MENU }));
bot.on_message(filters.command("photo"), (msg) => msg.reply_photo(URL.photo, { caption: "A photo", reply_markup: PHOTO_BUTTONS }));

// A button of a game opens the game.
bot.on_callback_query(filters.create((q) => q.is_game, "a game button"), (q) => q.answer_game(`https://example.com/games/${q.game_short_name}`));

// The button of an inline message (sent through inline mode) has no chat: only edit() and the answers work there.
bot.on_callback_query(filters.create((q) => q.is_inline, "an inline button"), (q) => q.edit("Tapped from an inline message"));

// A pop-up the user must close.
bot.on_callback_query(filters.callback_data("alert"), (q) => q.answer_alert("This is an alert: close it to go on."));

// Open a t.me link (for example this bot with a start parameter), or the URL of a game.
bot.on_callback_query(filters.callback_data("link"), (q) => q.answer_url(`https://t.me/${bot.username}?start=from_button`));

// Send something new into the chat of the button.
bot.on_callback_query(filters.callback_data("reply"), async (q) => {
  await q.answer();
  await q.reply("A new message in this chat");                       // the short name of reply_text()
  await q.reply_text("And one that quotes the message of the button", { quote: true });
});

bot.on_callback_query(filters.callback_data("files"), async (q) => {
  await q.answer("Sending...");
  await q.reply_photo(URL.photo);
  await q.reply_video(URL.video);
  await q.reply_document(URL.document);
  await q.reply_audio(URL.audio);
  await q.reply_voice(URL.voice);
  await q.reply_animation(URL.animation);
  await q.reply_sticker(URL.sticker);
  await q.reply_location(52.5163, 13.3777);
});

// edit() is the short name of edit_text(); both work for inline messages too.
bot.on_callback_query(filters.callback_data("edit"), async (q) => {
  await q.answer();
  await q.edit("Edited ✏️ (the buttons are gone)");
});

// Pin, unpin and delete act on the message the button is attached to.
bot.on_callback_query(filters.callback_data("pin"), async (q) => { await q.answer("Pinned"); await q.pin({ disable_notification: true }); });
bot.on_callback_query(filters.callback_data("unpin"), async (q) => { await q.answer("Unpinned"); await q.unpin(); });
bot.on_callback_query(filters.callback_data("delete"), async (q) => { await q.answer(); await q.delete(); });

// The buttons of /photo edit the photo message.
bot.on_callback_query(filters.callback_data("caption"), async (q) => { await q.answer(); await q.edit_caption("A new caption", { reply_markup: PHOTO_BUTTONS }); });
bot.on_callback_query(filters.callback_data("swap"), async (q) => { await q.answer(); await q.edit_media({ type: "photo", media: URL.photo_2 }, { reply_markup: PHOTO_BUTTONS }); });
bot.on_callback_query(filters.callback_data("hide"), async (q) => { await q.answer(); await q.edit_reply_markup(); });   // no argument: the buttons disappear

// Answer every callback query, or its button keeps spinning. Lowest priority: it runs only when nothing above matched.
bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 });

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));
