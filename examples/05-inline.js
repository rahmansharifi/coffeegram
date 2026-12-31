// Inline mode: a long list of results in pages, and what to do when one is chosen. Run it with:  BOT_TOKEN=... DEV_TOKEN=... node examples/05-inline.js
// In @BotFather: /setinline for the bot, and /setinlinefeedback (set it to 100%) so that the bot is told which result was chosen.
//
// Methods shown: InlineQuery.paginate; ChosenInlineResult.edit_text, edit_caption, edit_media, edit_reply_markup;
// CallbackQuery.edit and is_inline for the buttons of inline messages.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

// Replace this with your own photo: an HTTPS URL.
const PHOTO = "https://example.com/photo-1.jpg";
const BUTTON = { inline_keyboard: [[{ text: "Like", callback_data: "like" }]] };   // a result needs a keyboard to be edited later

const results = [
  { type: "photo", id: "photo-1", photo_url: PHOTO, thumbnail_url: PHOTO, caption: "A photo", reply_markup: BUTTON },
  ...Array.from({ length: 119 }, (_, i) => ({
    type: "article",
    id: `text-${i + 1}`,
    title: `Item ${i + 2}`,
    input_message_content: { message_text: `Item ${i + 2}` },
    reply_markup: BUTTON,
  })),
];

// Telegram asks for the next page when the user scrolls, sending back the next_offset it was given.
// paginate() reads q.offset, so there is no offset arithmetic to write.
bot.on_inline_query((q) => {
  const page = q.paginate(results, { page_size: 20 });              // 1 to 50 results per page
  return q.answer(page.results, { next_offset: page.next_offset, cache_time: 30 });
});

// The chosen result became an inline message; Telegram sends inline_message_id only for results that had a keyboard.
bot.on_chosen_inline_result(async (r) => {
  if (!r.inline_message_id) return;
  if (r.result_id.startsWith("photo")) {
    await r.edit_caption("The photo was chosen");
    await r.edit_media({ type: "photo", media: PHOTO, caption: "The photo was chosen, and swapped" });
  } else {
    await r.edit_text(`${r.result_id} was chosen`);
    await r.edit_reply_markup();                                    // no argument: the buttons disappear
  }
});

// A tap on "Like" in an inline message arrives with is_inline set: there is no chat, but it can be edited.
bot.on_callback_query(filters.callback_data("like"), (q) => (q.is_inline ? q.edit("Liked ❤️") : q.answer("Liked")));

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));
