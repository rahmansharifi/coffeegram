# دکمه‌ها و حالت اینلاین

<!-- nav -->
[قبلی: قالب‌بندی](09-formatting.md) · [فهرست](README.md) · [بعدی: گروه‌ها و اعضا](11-groups-and-members.md)
<!-- /nav -->

تلگرام چهار نوع دکمه و یک حالت ویژه دارد:

| نوع | کجا دیده می‌شود | چطور فرستاده می‌شود | چطور می‌رسد |
| --- | --- | --- | --- |
| **کیبورد اینلاین** | زیر یک پیام | `reply_markup: { inline_keyboard }` | با لمس شدن یک `CallbackQuery` |
| **کیبورد پاسخ** | جای کیبورد گوشی | `reply_markup: { keyboard }` | یک پیام معمولی با متن دکمه |
| **Force reply** | یک جعبهٔ پاسخ باز می‌کند | `reply_markup: { force_reply: true }` | یک پاسخ به پیام ربات |
| **حالت اینلاین** | `@your_bot query` در هر چتی | شما یک `InlineQuery` را جواب می‌دهید | با انتخاب یک نتیجه یک `ChosenInlineResult` |

## کیبوردهای اینلاین و کالبک‌کوئری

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

یک دکمه **دقیقاً یک** عمل دارد: `callback_data` (ربات شما یک کوئری می‌گیرد)، `url`، `web_app`، `switch_inline_query`، `login_url`، `pay` و چند مورد دیگر.

### سه قاعدهٔ دکمه‌های کالبک

1. **هر کوئری را جواب بدهید.** کتابخانه هرگز این کار را برای شما نمی‌کند. تا جواب ندهید دکمه چرخش نشان می‌دهد. یک fallback با اولویت پایین اضافه کنید ([فیلترها](05-filters.md)).
2. **داده غیرقابل‌اعتماد است.** اعتبارسنجی‌اش کنید و بررسی کنید `q.from` اجازهٔ آنچه را خواسته شده دارد.
3. **حداکثر 64 بایت.** داده را کوتاه نگه دارید: شناسه، نه متن. `route.build()` حد را بررسی می‌کند.

### روت‌ها: دادهٔ که می‌سازد و تطبیق می‌دهد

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

### کارهایی که هندلر کالبک می‌تواند انجام دهد

| می‌خواهید | صدا بزنید |
| --- | --- |
| اعلان کوچک نشان دهید | `q.answer("Saved")` |
| پنجره‌ای نشان دهید که کاربر باید ببندد | `q.answer_alert("Out of stock")` |
| یک لینک `t.me` یا بازی باز کنید | `q.answer_url(url)`، `q.answer_game(url)` |
| پیام را عوض کنید | `q.edit(text)`، `q.edit_caption(c)`، `q.edit_media(m)`، `q.edit_reply_markup(k)` |
| دکمه‌ها را بردارید | `q.edit_reply_markup()` |
| چیز تازه‌ای در چت بگویید | `q.reply("...")`، `q.reply_photo(...)` و بقیهٔ `reply_*` |
| پیام را حذف یا پین کنید | `q.delete()`، `q.pin()`، `q.unpin()` |

ویرایش راه معمول ساخت **منو** است: یک پیام که متن و دکمه‌هایش با گشت‌وگذار کاربر عوض می‌شود.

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
> تلگرام ویرایشی را که چیزی را عوض نمی‌کند رد می‌کند (`message is not modified`). اگر یک دکمه می‌تواند به صفحه‌ای ببرد که کاربر همان‌جاست، آن خطا را بگیرید یا ویرایش را رد کنید.

### دکمه‌های پیام‌های اینلاین

پیامی که از حالت اینلاین فرستاده شده شناسهٔ چت ندارد، پس دکمه‌هایش با `q.message === null` و `q.is_inline === true` می‌رسند. `edit_*` با `inline_message_id` هنوز کار می‌کند؛ `delete`، `pin` و متدهای `reply_*` `TypeError` می‌دهند. وقتی یک دکمه می‌تواند در هر دو نوع پیام باشد، اول `q.is_inline` را بررسی کنید.

## کیبوردهای پاسخ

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

لمس یک دکمهٔ متنی متنش را به‌عنوان یک **پیام معمولی** می‌فرستد، پس دقیقاً تطبیقش دهید (regex با `^...$` امن‌ترین است). دکمه‌هایی با `request_contact`، `request_location`، `request_poll` و `web_app` با نوع پیام متناظرشان جواب می‌دهند.

## Force reply: پرسش بدون ذخیره‌سازی

```js
await bot.send_message(chat_id, "What is your name?", { reply_markup: { force_reply: true } });

bot.on_message(filters.reply_to(/^What is your name/), (msg) => msg.reply(`Nice to meet you, ${msg.text}!`));
```

`filters.reply_to` پاسخ‌ها به پیام‌های **خود ربات** را تطبیق می‌دهد و می‌تواند متن پیام پاسخ‌داده‌شده را بررسی کند. برای جریان‌های طولانی‌تر از [کانتکست با یک مرحله](06-contexts.md) استفاده کنید.

## حالت اینلاین

کاربر `@your_bot photo cats` را در **هر** چتی تایپ می‌کند و یک نتیجه برمی‌دارد. اول حالت اینلاین را روشن کنید: در @BotFather، `/setinline` (و اگر مکان لازم دارید `/setinlinegeo`). برای اینکه بدانید کدام نتیجه انتخاب شده، `/setinlinefeedback` را تنظیم کنید.

### جواب دادن به کوئری‌ها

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

همهٔ هندلرها یک گروه دارند، پس اولین هندلر منطبق جواب می‌دهد و fallback فقط وقتی جواب می‌دهد که هیچ‌کدام منطبق نبوده باشند. روت برای کوئری‌های اینلاین هم کار می‌کند (`filters.inline_query.route("photo :tag")`، مقدارها در `q.params`) و متن را **می‌سازد**، که دکمهٔ `switch_inline_query` لازم دارد ([فیلترها](05-filters.md)).

یک جواب حداکثر **50 نتیجه** دارد. گزینه‌های مفید جواب: `cache_time` (ثانیه‌هایی که تلگرام می‌تواند آن را کش کند)، `is_personal` (جواب برای هر کاربر فرق دارد)، `next_offset` (صفحه‌بندی)، `button` (دکمه‌ای بالای نتیجه‌ها).

نوع نتیجه‌ها شامل `article`، `photo`، `gif`، `video`، `audio`، `document`، `location`، `venue`، `contact`، `sticker` و `game` است. فیلدهای هرکدام را در `InlineQueryResult` Bot API ببینید.

### صفحه‌بندی

وقتی کاربر اسکرول می‌کند، تلگرام صفحهٔ بعد را می‌خواهد و `next_offset`ی را که داده بودید پس می‌فرستد. `paginate()` حساب‌وکتاب را انجام می‌دهد:

```js
const items = Array.from({ length: 120 }, (_, i) => article(`i${i}`, `Item ${i + 1}`, `Item ${i + 1}`));

bot.on_inline_query(filters.inline_query.prefix("items"), (q) => {
  const page = q.paginate(items, { page_size: 20 });
  return q.answer(page.results, { cache_time: 60, next_offset: page.next_offset });
});
```

`paginate` مقدار `q.offset` را می‌خواند، `{ results, next_offset }` برمی‌گرداند (`next_offset` در صفحهٔ آخر `""` است که به تلگرام می‌گوید چیز دیگری نیست)، offset بد را به صفحهٔ اول می‌برد و اگر `page_size` عدد صحیح از 1 تا 50 نباشد `RangeError` می‌دهد. اگر ترجیح می‌دهید، همین فهرست را می‌توان با `filters.inline_query.first_page` و `.next_page` در دو هندلر تقسیم کرد.

### بعد از انتخاب یک نتیجه

با روشن بودن بازخورد، یک `ChosenInlineResult` می‌گیرید. اگر نتیجه کیبورد اینلاین داشت، `inline_message_id` تنظیم است و می‌توانید پیامی را که نتیجه ساخته ویرایش کنید:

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
> متن کوئری را کاربر تایپ می‌کند. اگر آن را در پیامی با `parse_mode` تکرار می‌کنید، escape کنید ([قالب‌بندی](09-formatting.md)).

## بعدی

[گروه‌ها و اعضا](11-groups-and-members.md).
