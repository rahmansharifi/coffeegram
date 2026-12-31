# Formatting

<!-- nav -->
[← Previous: Typed objects](08-typed-objects.md) · [Contents](README.md) · [Next: Buttons and inline mode →](10-buttons-and-inline.md)
<!-- /nav -->

Telegram can render bold, italics, links, code and more. You ask for it with a **parse mode**, or by sending **entities** yourself. Coffeegram also does the opposite: `msg.html()` and `msg.markdown()` turn a received message back into markup, so you can save it exactly as it was written.

## Parse modes

| `parse_mode` | Bold | Italic | Link | Code |
| --- | --- | --- | --- | --- |
| `"HTML"` | `<b>x</b>` | `<i>x</i>` | `<a href="https://example.com">x</a>` | `<code>x</code>` |
| `"MarkdownV2"` | `*x*` | `_x_` | `[x](https://example.com)` | `` `x` `` |

```js
await msg.reply("<b>Total:</b> 5 ☕ — <a href=\"https://example.com\">details</a>", { parse_mode: "HTML" });
await msg.reply("*Total:* 5 ☕ — [details](https://example.com)", { parse_mode: "MarkdownV2" });
```

HTML is the easier one to get right: only `<`, `>` and `&` need escaping. MarkdownV2 is strict: these characters must be escaped with a backslash everywhere outside code: `` _ * [ ] ( ) ~ ` > # + - = | { } . ! `` (and the backslash itself).

### Escaping user text

> [!WARNING]
> Never put text typed by a user into a message with a `parse_mode` without escaping it. A name such as `<b>` or `a_b` would break the message (Telegram answers `400: can't parse entities`) or let the user inject formatting.

Small helpers are enough:

```js
const escape_html = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escape_md = (s) => s.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, "\\$&");

await msg.reply(`Hello, <b>${escape_html(msg.from.first_name)}</b>`, { parse_mode: "HTML" });
await msg.reply(`Hello, *${escape_md(msg.from.first_name)}*`, { parse_mode: "MarkdownV2" });
```

## Everything the markup can express

| Style | HTML | MarkdownV2 |
| --- | --- | --- |
| Bold | `<b>`, `<strong>` | `*x*` |
| Italic | `<i>`, `<em>` | `_x_` |
| Underline | `<u>` | `__x__` |
| Strikethrough | `<s>` | `~x~` |
| Spoiler | `<tg-spoiler>` | `\|\|x\|\|` |
| Inline code | `<code>` | `` `x` `` |
| Code block | `<pre>` or `<pre><code class="language-js">` | ```` ```js ```` ... ```` ``` ```` |
| Link | `<a href="url">` | `[x](url)` |
| Mention of a user | `<a href="tg://user?id=123">` | `[x](tg://user?id=123)` |
| Custom emoji | `<tg-emoji emoji-id="123">😀</tg-emoji>` | `![😀](tg://emoji?id=123)` |
| Quotation | `<blockquote>` | lines starting with `>` |
| Expandable quotation | `<blockquote expandable>` | `**>` first line, `\|\|` at the end |

Formatting can nest (`<b>bold <i>and italic</i></b>`). Mentions, hashtags, `/commands`, emails, phone numbers and plain URLs need no markup: Telegram recognizes them by itself.

## Saving a message the way it was written

A user sends a formatted message; you want to store it and show it again later, formatting intact. `msg.html()` and `msg.markdown()` give you strings to put in any database:

```js
bot.on_message(filters.text, async (msg) => {
  await db.save(msg.id, { html: msg.html() });
});

// later, anywhere, even from a task:
const saved = await db.get(message_id);
await bot.send_message(chat_id, saved.html, { parse_mode: "HTML" });
```

For a message whose text is `Hi Ann & co., see this` with `Ann` in bold and `this` as a link:

| Call | Result |
| --- | --- |
| `msg.html()` | `Hi <b>Ann</b> &amp; co., see <a href="https://example.com">this</a>` |
| `msg.markdown()` | ``Hi *Ann* & co\., see [this](https://example.com)`` |

What they do:

- **They keep** bold, italic, underline, strikethrough, spoilers, inline code, `pre` blocks (with their language), quotations (also expandable), links, mentions of users **without** a username (`text_mention`) and custom emoji.
- **They escape** special characters the way each format requires.
- **They leave as plain text** mentions, hashtags, cashtags, commands, emails, phone numbers and plain URLs, because Telegram finds them again by itself.
- They handle **nested and overlapping** entities (an entity that overlaps another without being contained in it is closed and reopened around the break), and they count positions in UTF-16 units, so emoji are never cut.
- `markdown()` is **MarkdownV2**: send it with `parse_mode: "MarkdownV2"`. Italic next to underline gets an invisible `\r` between the markers so that they never read as `___`.

> [!IMPORTANT]
> `html()` and `markdown()` exist for **text messages only**. On a photo, a sticker or any message without `text` they throw a `TypeError` that says so. A **caption is not text**: check `msg.text` first (or use a `filters.text` filter).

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

## Entities directly

If you prefer not to generate markup, send the text and the entities yourself:

```js
await bot.send_message(chat_id, "Hello world", {
  entities: [{ type: "bold", offset: 0, length: 5 }],
});
```

Offsets and lengths count **UTF-16 code units**, exactly like the indexes of a JavaScript string, so `text.indexOf("world")` is the right offset even with emoji before it. Received messages carry `msg.entities`, objects with `type`, `offset`, `length` and, depending on the type, `url`, `user`, `language` or `custom_emoji_id`.

```js
const links = msg.entities.filter((e) => e.type === "url").map((e) => msg.text.slice(e.offset, e.offset + e.length));
```

## Formatting and long texts

`send_long_message` and `msg.reply_long` split text **as it is**. With a `parse_mode`, a split inside a tag or entity makes Telegram reject that chunk. Either send long formatted text yourself in safe pieces, or split before formatting.

## Next

[Buttons and inline mode](10-buttons-and-inline.md).
