# قالب‌بندی

<!-- nav -->
[قبلی: شیءهای تایپ‌شده](08-typed-objects.md) · [فهرست](README.md) · [بعدی: دکمه‌ها و حالت اینلاین](10-buttons-and-inline.md)
<!-- /nav -->

تلگرام می‌تواند پررنگ، کج، لینک، کد و بیشتر را نمایش دهد. این را با **parse mode** می‌خواهید، یا با فرستادن **entityها** به‌صورت مستقیم. Coffeegram کار برعکس را هم می‌کند: `msg.html()` و `msg.markdown()` پیام دریافتی را دوباره به markup تبدیل می‌کنند، تا بتوانید آن را دقیقاً همان‌طور که نوشته شده ذخیره کنید.

## حالت‌های parse

| `parse_mode` | پررنگ | کج | لینک | کد |
| --- | --- | --- | --- | --- |
| `"HTML"` | `<b>x</b>` | `<i>x</i>` | `<a href="https://example.com">x</a>` | `<code>x</code>` |
| `"MarkdownV2"` | `*x*` | `_x_` | `[x](https://example.com)` | `` `x` `` |

```js
await msg.reply("<b>Total:</b> 5 ☕ — <a href=\"https://example.com\">details</a>", { parse_mode: "HTML" });
await msg.reply("*Total:* 5 ☕ — [details](https://example.com)", { parse_mode: "MarkdownV2" });
```

HTML راحت‌تر درست در می‌آید: فقط `<`، `>` و `&` باید escape شوند. MarkdownV2 سخت‌گیر است: این نویسه‌ها باید با بک‌اسلش، همه‌جا بیرون از کد، escape شوند: `` _ * [ ] ( ) ~ ` > # + - = | { } . ! `` (و خود بک‌اسلش).

### escape کردن متن کاربر

> [!WARNING]
> هرگز متنی را که کاربر تایپ کرده در پیامی با `parse_mode` بدون escape نگذارید. نامی مثل `<b>` یا `a_b` پیام را خراب می‌کند (تلگرام `400: can't parse entities` می‌دهد) یا به کاربر اجازهٔ تزریق قالب‌بندی می‌دهد.

کمک‌کننده‌های کوچک کافی‌اند:

```js
const escape_html = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escape_md = (s) => s.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, "\\$&");

await msg.reply(`Hello, <b>${escape_html(msg.from.first_name)}</b>`, { parse_mode: "HTML" });
await msg.reply(`Hello, *${escape_md(msg.from.first_name)}*`, { parse_mode: "MarkdownV2" });
```

## هر چیزی که markup می‌تواند بیان کند

| سبک | HTML | MarkdownV2 |
| --- | --- | --- |
| پررنگ | `<b>`، `<strong>` | `*x*` |
| کج | `<i>`، `<em>` | `_x_` |
| خط زیر | `<u>` | `__x__` |
| خط وسط | `<s>` | `~x~` |
| اسپویلر | `<tg-spoiler>` | `\|\|x\|\|` |
| کد درون‌خطی | `<code>` | `` `x` `` |
| بلوک کد | `<pre>` یا `<pre><code class="language-js">` | ```` ```js ```` ... ```` ``` ```` |
| لینک | `<a href="url">` | `[x](url)` |
| منشن کاربر | `<a href="tg://user?id=123">` | `[x](tg://user?id=123)` |
| ایموجی سفارشی | `<tg-emoji emoji-id="123">😀</tg-emoji>` | `![😀](tg://emoji?id=123)` |
| نقل‌قول | `<blockquote>` | خط‌هایی که با `>` شروع می‌شوند |
| نقل‌قول بازشونده | `<blockquote expandable>` | خط اول `**>` و `\|\|` در انتها |

قالب‌بندی می‌تواند تو در تو باشد (`<b>bold <i>and italic</i></b>`). منشن‌ها، هشتگ‌ها، `/command`ها، ایمیل‌ها، شماره‌تلفن‌ها و URLهای ساده به markup نیاز ندارند: تلگرام خودش آن‌ها را تشخیص می‌دهد.

## ذخیرهٔ پیام همان‌طور که نوشته شده

کاربری پیام قالب‌دار می‌فرستد؛ می‌خواهید آن را ذخیره کنید و بعداً با همان قالب‌بندی دوباره نشان دهید. `msg.html()` و `msg.markdown()` رشته‌هایی می‌دهند که در هر پایگاه‌داده‌ای می‌گذارید:

```js
bot.on_message(filters.text, async (msg) => {
  await db.save(msg.id, { html: msg.html() });
});

// later, anywhere, even from a task:
const saved = await db.get(message_id);
await bot.send_message(chat_id, saved.html, { parse_mode: "HTML" });
```

برای پیامی با متن `Hi Ann & co., see this` که `Ann` پررنگ و `this` لینک است:

| فراخوانی | نتیجه |
| --- | --- |
| `msg.html()` | `Hi <b>Ann</b> &amp; co., see <a href="https://example.com">this</a>` |
| `msg.markdown()` | ``Hi *Ann* & co\., see [this](https://example.com)`` |

کاری که انجام می‌دهند:

- **نگه می‌دارند**: پررنگ، کج، خط زیر، خط وسط، اسپویلر، کد درون‌خطی، بلوک‌های `pre` (با زبانشان)، نقل‌قول‌ها (بازشونده هم)، لینک‌ها، منشن کاربرانِ **بدون** نام کاربری (`text_mention`) و ایموجی سفارشی.
- **escape می‌کنند**: نویسه‌های خاص را همان‌طور که هر قالب می‌خواهد.
- **متن ساده می‌گذارند**: منشن، هشتگ، cashtag، دستور، ایمیل، شماره‌تلفن و URL ساده، چون تلگرام خودش دوباره آن‌ها را پیدا می‌کند.
- entityهای **تو در تو و هم‌پوشان** را مدیریت می‌کنند (entityی که با دیگری هم‌پوشانی دارد و داخلش نیست، بسته و دور شکاف دوباره باز می‌شود)، و موقعیت‌ها را با واحد UTF-16 می‌شمارند، پس ایموجی هرگز نصف نمی‌شود.
- `markdown()` همان **MarkdownV2** است: با `parse_mode: "MarkdownV2"` بفرستیدش. کج کنار خط زیر یک `\r` نامرئی بین نشانه‌ها می‌گیرد تا هرگز `___` خوانده نشوند.

> [!IMPORTANT]
> `html()` و `markdown()` فقط برای **پیام‌های متنی** وجود دارند. روی عکس، استیکر یا هر پیام بدون `text` یک `TypeError` با توضیح همین موضوع پرتاب می‌کنند. **کپشن متن نیست**: اول `msg.text` را بررسی کنید (یا از فیلتر `filters.text` استفاده کنید).

```js
bot.on_message(filters.text, (msg) => {
  const html = msg.html();       // safe: filters.text guarantees a text message
  return db.save(msg.id, html);
});

bot.on_message(filters.photo, (msg) => {
  // msg.html();  // would throw a TypeError: a photo has a caption, not text
  return msg.reply("I only keep text messages.");
});
```

## entityهای مستقیم

اگر نمی‌خواهید markup تولید کنید، متن و entityها را خودتان بفرستید:

```js
await bot.send_message(chat_id, "Hello world", {
  entities: [{ type: "bold", offset: 0, length: 5 }],
});
```

offset و length **واحد کد UTF-16** را می‌شمارند، دقیقاً مثل اندیس‌های یک رشتهٔ جاوااسکریپت، پس `text.indexOf("world")` حتی با ایموجی قبل از آن offset درست است. پیام‌های دریافتی `msg.entities` دارند، شیءهایی با `type`، `offset`، `length` و، بسته به نوع، `url`، `user`، `language` یا `custom_emoji_id`.

```js
const links = msg.entities.filter((e) => e.type === "url").map((e) => msg.text.slice(e.offset, e.offset + e.length));
```

## قالب‌بندی و متن‌های بلند

`send_long_message` و `msg.reply_long` متن را **همان‌طور که هست** تقسیم می‌کنند. با `parse_mode`، شکستن وسط تگ یا entity باعث می‌شود تلگرام آن تکه را رد کند. یا متن بلند قالب‌دار را خودتان در تکه‌های امن بفرستید، یا پیش از قالب‌بندی تقسیمش کنید.

## بعدی

[دکمه‌ها و حالت اینلاین](10-buttons-and-inline.md).
