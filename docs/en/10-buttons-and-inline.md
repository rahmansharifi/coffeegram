# Buttons and inline mode

<!-- nav -->
[← Previous: Formatting](09-formatting.md) · [Contents](README.md) · [Next: Groups and members →](11-groups-and-members.md)
<!-- /nav -->

Telegram has four kinds of buttons and one special mode:

| Kind | Where it appears | Sent as | Arrives as |
| --- | --- | --- | --- |
| **Inline keyboard** | Under a message | `reply_markup: { inline_keyboard }` | A `CallbackQuery` when tapped |
| **Reply keyboard** | Replaces the phone keyboard | `reply_markup: { keyboard }` | An ordinary message with the button's text |
| **Force reply** | Opens a reply box | `reply_markup: { force_reply: true }` | A reply to the bot's message |
| **Inline mode** | `@your_bot query` in any chat | You answer an `InlineQuery` | A `ChosenInlineResult` when one is picked |

## Inline keyboards and callback queries

```js
const keyboard = {
  inline_keyboard: [
    [{ text: "👍 Yes", callback_data: "vote:yes" }, { text: "👎 No", callback_data: "vote:no" }],
    [{ text: "Open site", url: "https://example.com" }],
  ],
};

bot.on_message(filters.command("vote"), (msg) => msg.reply("Do you like coffee?", { reply_markup: keyboard }));

bot.on_callback_query(filters.callback_data.prefix("vote:"), async (q) => {
  const choice = q.data.slice("vote:".length);
  await q.answer(`You voted ${choice}`);                   // ALWAYS answer
  await q.edit(`Thanks! Your vote: ${choice}`);            // replaces the text and the buttons
});
```

A button has **exactly one** action: `callback_data` (your bot gets a query), `url`, `web_app`, `switch_inline_query`, `login_url`, `pay` and a few others.

### The three rules of callback buttons

1. **Answer every query.** The library never does it for you. Until you answer, the button shows a spinner. Add a low-priority fallback ([Filters](05-filters.md#answer-every-callback-query)).
2. **The data is untrusted.** Validate it and check that `q.from` may do what it asks.
3. **64 bytes at most.** Keep data short: ids, not text. `route.build()` checks the limit.

### Routes: data that builds and matches

```js
const item = filters.callback_data.route("item/:id/:action");

const buttons = (id) => ({
  inline_keyboard: [[
    { text: "Order", callback_data: item.build({ id, action: "order" }) },
    { text: "Info", callback_data: item.build({ id, action: "info" }) },
  ]],
});

bot.on_callback_query(item, async (q) => {
  const id = Number(q.params.id);
  if (!Number.isInteger(id)) return q.answer("Bad item");
  if (q.params.action === "order") return q.answer_alert(`Ordered item ${id}`);
  return q.answer(`Item ${id}`);
});
```

### Things a callback handler can do

| You want to | Call |
| --- | --- |
| Show a small notice | `q.answer("Saved")` |
| Show a pop-up the user must close | `q.answer_alert("Out of stock")` |
| Open a `t.me` link or a game | `q.answer_url(url)`, `q.answer_game(url)` |
| Change the message | `q.edit(text)`, `q.edit_caption(c)`, `q.edit_media(m)`, `q.edit_reply_markup(k)` |
| Remove the buttons | `q.edit_reply_markup()` |
| Say something new in the chat | `q.reply("...")`, `q.reply_photo(...)`, and the other `reply_*` |
| Delete or pin the message | `q.delete()`, `q.pin()`, `q.unpin()` |

Editing is the usual way to build **menus**: one message whose text and buttons change as the user navigates.

```js
const pages = {
  main: { text: "Main menu", kb: [[{ text: "Settings", callback_data: "go:settings" }]] },
  settings: { text: "Settings", kb: [[{ text: "« Back", callback_data: "go:main" }]] },
};
const render = (name) => ({ text: pages[name].text, reply_markup: { inline_keyboard: pages[name].kb } });

bot.on_message(filters.command("menu"), (msg) => msg.reply(render("main").text, { reply_markup: render("main").reply_markup }));

bot.on_callback_query(filters.callback_data.prefix("go:"), async (q) => {
  const page = q.data.slice(3);
  if (!pages[page]) return q.answer("Unknown page");
  await q.answer();
  await q.edit(render(page).text, { reply_markup: render(page).reply_markup });
});
```

> [!NOTE]
> Telegram rejects an edit that changes nothing (`message is not modified`). If a button can lead to the page the user is already on, catch that error or skip the edit.

### Buttons of inline messages

A message sent through inline mode has no chat id, so its buttons arrive with `q.message === null` and `q.is_inline === true`. `edit_*` still works through `inline_message_id`; `delete`, `pin` and the `reply_*` methods throw a `TypeError`. Check `q.is_inline` first when the same button can appear in both kinds of message.

## Reply keyboards

```js
const menu = {
  keyboard: [
    [{ text: "📍 Share location", request_location: true }, { text: "📞 Share contact", request_contact: true }],
    [{ text: "ℹ️ About" }, { text: "❌ Hide keyboard" }],
  ],
  resize_keyboard: true,
};

bot.on_message(filters.command("start"), (msg) => msg.reply("Choose an option:", { reply_markup: menu }));

bot.on_message(filters.location, (msg) => msg.reply(`Got ${msg.location.latitude}, ${msg.location.longitude}`));
bot.on_message(filters.contact, (msg) => msg.reply(`Thanks, ${msg.contact.first_name}`));
bot.on_message(filters.regex(/^ℹ️ About$/), (msg) => msg.reply("A bot built with Coffeegram ☕"));
bot.on_message(filters.regex(/^❌ Hide keyboard$/), (msg) => msg.reply("Hidden.", { reply_markup: { remove_keyboard: true } }));
```

Pressing a text button sends its text as a **normal message**, so match it exactly (a regex anchored with `^...$` is the safest). Buttons with `request_contact`, `request_location`, `request_poll` and `web_app` answer with the matching message type.

## Force reply: questions without storage

```js
await bot.send_message(chat_id, "What is your name?", { reply_markup: { force_reply: true } });

bot.on_message(filters.reply_to(/^What is your name/), (msg) => msg.reply(`Nice to meet you, ${msg.text}!`));
```

`filters.reply_to` matches replies to the bot's **own** messages and can check the replied text. For longer flows, use a [context with a step](06-contexts.md#a-multi-step-conversation).

## Inline mode

A user types `@your_bot photo cats` in **any** chat and picks a result. Turn inline mode on first: in @BotFather, `/setinline` (and `/setinlinegeo` if you need the location). To be told which result was picked, set `/setinlinefeedback`.

### Answering queries

```js
const article = (id, title, text) => ({ type: "article", id, title, input_message_content: { message_text: text } });

// @your_bot            -> suggestions (the same for everyone, so Telegram may cache them)
bot.on_inline_query(filters.inline_query.empty, (q) =>
  q.answer([article("h1", "Try: photo cats", "photo cats"), article("h2", "Try: items", "items")], { cache_time: 300 }));

// @your_bot photo cats  -> the tag is a named group, typed by the user, so the pattern limits it
bot.on_inline_query(filters.inline_query(/^photo (?<tag>[a-z]{2,20})$/), (q) =>
  q.answer([article("p1", `A ${q.params.tag} photo`, `Here is a photo of ${q.params.tag}`)], { cache_time: 60 }));

// only in the private chat with the user (the bot is not a member of that chat)
bot.on_inline_query(filters.all(filters.inline_query("me"), filters.inline_query.chat_type("sender")), (q) =>
  q.answer([article("me", `You are ${q.from.first_name}`, `I am ${q.from.first_name}`)], { is_personal: true, cache_time: 0 }));

// everything else: answer with no results so the user is not left waiting
bot.on_inline_query((q) => q.answer([]), { priority: -100 });
```

A route works for inline queries too (`filters.inline_query.route("photo :tag")`, values in `q.params`) and **builds** the text, which is what a `switch_inline_query` button needs ([Filters](05-filters.md#inline-queries)).

All the handlers share one group, so the first that matches answers, and the fallback answers only when none did. An answer holds at most **50 results**. Useful answer options: `cache_time` (seconds Telegram may cache it), `is_personal` (the answer differs per user), `next_offset` (paging), `button` (a button above the results).

Result types include `article`, `photo`, `gif`, `video`, `audio`, `document`, `location`, `venue`, `contact`, `sticker` and `game`. See the Bot API's `InlineQueryResult` for each one's fields.

### Paging

When the user scrolls, Telegram asks for the next page and sends back the `next_offset` you gave. `paginate()` does the arithmetic:

```js
const items = Array.from({ length: 120 }, (_, i) => article(`i${i}`, `Item ${i + 1}`, `Item ${i + 1}`));

bot.on_inline_query(filters.inline_query.prefix("items"), (q) => {
  const page = q.paginate(items, { page_size: 20 });
  return q.answer(page.results, { cache_time: 60, next_offset: page.next_offset });
});
```

`paginate` reads `q.offset`, returns `{ results, next_offset }` (`next_offset` is `""` on the last page, which tells Telegram there is nothing more), clamps a bad offset to the first page, and throws a `RangeError` unless `page_size` is an integer from 1 to 50. The same list can be split in two handlers with `filters.inline_query.first_page` and `.next_page` if you prefer.

### After a result is chosen

With feedback enabled, you get a `ChosenInlineResult`. If the result had an inline keyboard, `inline_message_id` is set and you can edit the message the result created:

```js
const BUTTON = { inline_keyboard: [[{ text: "Like", callback_data: "like" }]] };   // a keyboard on the result makes it editable

bot.on_chosen_inline_result(async (r) => {
  if (!r.inline_message_id) return;                       // otherwise the edit_* methods throw a TypeError
  await r.edit_text(`${r.result_id} was chosen`);
  await r.edit_reply_markup();                            // no argument: the buttons disappear
});

bot.on_callback_query(filters.callback_data("like"), (q) => (q.is_inline ? q.edit("Liked ❤️") : q.answer("Liked")));
```

> [!WARNING]
> The query text is typed by the user. If you echo it into a message with a `parse_mode`, escape it ([Formatting](09-formatting.md#escaping-user-text)).

## Next

[Groups and members](11-groups-and-members.md).
