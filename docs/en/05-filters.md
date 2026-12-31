# Filters

<!-- nav -->
[← Previous: Handlers](04-handlers.md) · [Contents](README.md) · [Next: Contexts →](06-contexts.md)
<!-- /nav -->

A filter decides whether a handler runs. Pass one as the first argument of an `on_*` method. Every filter has `.and()`, `.or()` and `.not()`, and every filter is **typed by the update it works on**.

```js
bot.on_message(filters.private.and(filters.text), (msg) => msg.reply("Private text!"));
```

## The built-in filters

| Filter | Matches |
| --- | --- |
| `text`, `photo`, `video`, `document`, `audio`, `voice`, `location`, `contact` | The message carries that content. |
| `private`, `group` (group and supergroup), `channel` | The chat type. |
| `command("start")`, `command(["start", "help"])` | A `/command` for this bot, case-insensitive (`{ case_sensitive: true }` to change). |
| `regex(/^order (\d+)/)` | The text, caption, callback data or inline query, by RegExp. Captures land in `matches` and `params`. |
| `reply_to(spec?)` | A reply to one of the bot's own messages, optionally checking the replied text. |
| `user(ids)`, `chat(ids)` | The sender's user id, the chat id (a number or a list). |
| `callback_data(spec)` | The callback data **exactly** (a string), by RegExp or by predicate. |
| `callback_data.prefix(text)` | Callback data that starts with `text`. |
| `callback_data.route(pattern)` | Callback data by a route such as `order/:id/:action`, with the values in `q.params`. A route also **builds** the data. |
| `inline_query(spec)` | The inline query text **exactly** (a string), by RegExp or by predicate. |
| `inline_query.prefix(text)`, `.route(pattern)`, `.empty`, `.chat_type(...)`, `.first_page`, `.next_page`, `.location` | The other inline-query filters ([Buttons and inline mode](10-buttons-and-inline.md)). |
| `start(spec)`, `start.prefix(text)`, `start.route(pattern)`, `start.empty`, `start.any`, `start.link(...)` | The **start parameter** of a deep link such as `t.me/your_bot?start=ref-123` ([below](#start-parameters-deep-links)). |
| `create(fn, name?)` | Your own predicate. |
| `all(...)`, `one(...)`, `none(...)` | Combinations of filters. |

## Combining filters

`a.and(b)`, `a.or(b)` and `a.not()` chain. `a.not(b)` means "a and not b".

```js
const private_text = filters.private.and(filters.text);
const help = filters.command("help").or(filters.command("h"));
const plain_text = filters.text.not(filters.regex(/^\//));      // text that is not a /command
```

For several filters at once there are three functions:

| Function | Matches when | Like |
| --- | --- | --- |
| `filters.all(a, b, c)` | **all** of them match | `a && b && c` |
| `filters.one(a, b, c)` | **at least one** matches (it does not need to be exactly one) | `a \|\| b \|\| c` |
| `filters.none(a, b, c)` | **none** matches | `!(a \|\| b \|\| c)` |

```js
bot.on_message(
  filters.all(filters.private, filters.user(123456789), filters.command("start")),
  (msg) => msg.reply("Welcome back"),
);

bot.on_message(filters.one(filters.command("start"), filters.command("help")), (msg) => msg.reply("Hi!"));

bot.on_message(
  filters.all(filters.private, filters.none(filters.command("cancel"), filters.user(666))),
  (msg) => msg.reply("Not a command, and not from user 666"),
);
```

They are tried **in order** and stop at the first decisive answer (`all` at the first filter that fails, `one` and `none` at the first that matches), so put cheap filters first. Each needs at least one filter, and they can be nested. Members must be filters, not plain functions: wrap a function with `filters.create`.

## Your own filters

`filters.create(fn, name?)` turns your predicate `(obj, bot) => boolean | Promise<boolean>` into a full filter. A synchronous answer costs no promise, and a throw goes to `on_error` and skips that handler.

```js
const long_text = filters.create((msg) => (msg.text ?? "").length > 100, "long_text");
bot.on_message(filters.private.and(long_text), (msg) => msg.reply("That is a long one"));

// reading a context synchronously
const step = (...names) => filters.create(() => names.includes(bot.contexts.user?.step), "step");
```

A plain function `(obj, bot) => boolean` still works alone or as the argument of `.and()` and `.or()`, but it cannot go inside `all`, `one` or `none`.

## Regex captures

Captures are `obj.matches` in the handler, and **named groups** (`(?<id>\d+)`) are `obj.params` (always an object, empty when there are none). Both are set for the handler that runs and cleared for the next handler of the same update.

```js
bot.on_message(filters.regex(/^order (?<id>\d+)$/), (msg) => msg.reply(`Order ${msg.params.id}`));
```

## Callback data

The data of a button is what your handler matches. Three filters, each with one meaning:

```js
filters.callback_data("settings")                  // exactly "settings" (not "settings2", not "settings/open")
filters.callback_data.prefix("buy:")               // starts with "buy:": "buy:7", "buy:tea"
filters.callback_data.route("order/:id/:action")   // "order/12/cancel" -> q.params = { id: "12", action: "cancel" }
```

A RegExp (`callback_data(/^page-\d+$/)`, with named groups in `q.params`) and a predicate (`callback_data((data) => data.length < 10)`) work too. In a route, a `:name` segment is a parameter (a whole segment, anything but `/`) and the **whole data must match**.

Mistakes are caught when the filter is **created**, not on every update: an empty string, a string that looks like a route (`callback_data("order/:id")` tells you to use `.route()`), a repeated parameter name and any other type throw a `TypeError`.

### Routes build the data too

Use one route for the button and for the handler, so they cannot drift apart:

```js
const order = filters.callback_data.route("order/:id/:action");

bot.on_callback_query(order, async (q) => {
  await q.answer(`${q.params.action} order ${q.params.id}`);
});

await bot.send_message(chat_id, "Order 12", {
  reply_markup: { inline_keyboard: [[{ text: "Cancel", callback_data: order.build({ id: 12, action: "cancel" }) }]] },
});   // the button carries "order/12/cancel"
```

`order.build(values)` takes strings or numbers and throws when a parameter is missing, unknown or contains `/`, and when the data is longer than Telegram's limit of **64 bytes** (counted in bytes, not characters).

> [!WARNING]
> **Callback data is untrusted input.** A button's data is chosen by the client, and a modified client can send anything, so `q.params` are plain strings from the user. Validate them (`Number.isInteger(Number(q.params.id))`), and check that `q.from` is allowed to do what the data asks (for example, that the order is theirs).

### Answer every callback query

Telegram keeps the button's loading spinner until the bot answers, and **the library never answers for you**. Buttons from an old deploy whose data no handler matches would spin forever, so add a fallback: a handler with a very low priority, **in the same group** as the others:

```js
bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 });
```

`on_callback_query` always takes a filter: a plain string or RegExp is refused, so write `filters.callback_data("buy:")`.

## One family: callback data, inline queries and start parameters

Three filters read a piece of text **that someone else chose**: the data of a button (`callback_data`), the text after the bot's name in inline mode (`inline_query`) and the parameter of a deep link (`start`). They were built to work the same way, so you learn them once:

| Shape | Meaning |
| --- | --- |
| `family("text")` | The text is **exactly** `text`. |
| `family(/regex/)` | The text matches; captures land in `matches`, named groups in `params`. |
| `family((text) => boolean)` | Your predicate gets the text. |
| `family.prefix("text")` | The text **starts with** `text`. |
| `family.route("pattern")` | A pattern of parts with `:name` parameters. The **whole** text must match, the values land in `params`, and the route **builds** the text with `build(values)`. |

What differs:

| | `callback_data` | `inline_query` | `start` |
| --- | --- | --- | --- |
| The text | The data of a tapped button | What the user typed after `@your_bot` | The parameter of `/start <parameter>` |
| Parts of a route are separated by | `/` | spaces | `-` |
| A parameter value may contain | anything but `/` | anything but spaces | letters, digits and `_` |
| Example route | `order/:id/:action` | `photo :tag` | `ref-:id` |
| The built text is | `order/12/cancel` | `photo cats` | `ref-123456789` |
| Telegram allows at most | 64 **bytes** | 256 characters | 64 characters |
| The text goes to | `callback_data` of a button | `switch_inline_query` of a button | `?start=` of a link |
| Handler type | `on_callback_query` | `on_inline_query` | `on_message` |

Mistakes are caught when the filter is **created**, in the same way for all three: an empty string, a string that looks like a route (the message tells you to use `.route()`), an empty `prefix`, a repeated parameter name and any other type throw a `TypeError`. `build()` throws a `TypeError` for a missing, unknown or unfitting value and a `RangeError` for a text over the limit.

> [!WARNING]
> All three texts are **untrusted input**: a button's data is chosen by the client, an inline query by the user, a start parameter by whoever made the link (or typed it by hand). Validate every value and never trust an id inside them.

## Start parameters (deep links)

A link such as `https://t.me/your_bot?start=ref-123456789` opens the bot and sends it `/start ref-123456789`. With `?startgroup=` the user picks a group to add the bot to, and the parameter arrives there as `/start@your_bot ref-123456789`. Deep links are how you build referrals, promo codes, "continue in the bot" buttons from a website, and per-item links.

The `start` filters match the parameter:

| Filter | Matches |
| --- | --- |
| `start("welcome")` | The parameter is **exactly** `welcome`. A RegExp (`start(/^ref-(?<id>\d+)$/)`) and a predicate work too. |
| `start.prefix("promo-")` | The parameter starts with `promo-`. |
| `start.route("ref-:id")` | A route: the parts are separated by `-`; `msg.params.id` has the value. |
| `start.empty` | A plain `/start`: the user opened the bot without a link. |
| `start.any` | A `/start` with a parameter that could come from a link, whatever it is. |
| `start.link(username, param, { group })` | The link itself, not a filter. |

```js
const ref = filters.start.route("ref-:id");

bot.on_message(ref, (msg) => msg.reply(`Welcome! You were invited by ${msg.params.id}.`));
bot.on_message(filters.start.prefix("promo-"), (msg) => msg.reply(`Promo ${msg.start_param.slice(6)} noted.`));
bot.on_message(filters.start("help"), (msg) => msg.reply("Here is the help you asked for in the link."));

// a /start with a parameter that no handler above knows, and a plain /start
bot.on_message(filters.start.any, (msg) => msg.reply("Sorry, I do not know that link."), { priority: -1 });
bot.on_message(filters.start.empty, (msg) => msg.reply("Hello! Your own invite link:\n" + ref.link(bot.username, { id: msg.from.id })));
```

### Building the links

A route builds both halves of a link, so the place that creates it and the handler that reads it cannot drift apart:

```js
ref.build({ id: 123456789 });                              // "ref-123456789"
ref.link("your_bot", { id: 123456789 });                   // "https://t.me/your_bot?start=ref-123456789"
ref.link("@your_bot", { id: 1 }, { group: true });         // "https://t.me/your_bot?startgroup=ref-1"
filters.start.link("your_bot", "welcome");                 // "https://t.me/your_bot?start=welcome"
```

Use them for the share button of a post, a QR code, a message to a friend. `build` and `link` throw when a value does not fit (a `-` or a space inside a value, for example: the `-` is the separator) or when the parameter would be longer than 64 characters.

### What a start parameter can be

Telegram allows only **letters, digits, `_` and `-`, up to 64 characters**. That has consequences, which the filters apply for you:

- A message with any other parameter (`/start hello world`, `/start a!b`, 65 characters) matches **none** of the `start` filters, not even `start.empty` or `start.any`. No link could have produced it: someone typed it by hand. Handle typed text with `filters.command("start")` and `msg.command_args`.
- The fixed parts of a route use letters, digits and `_`, because `-` is the separator. `start.route("ref-:id")` is fine; `start.route("ref:id")` throws.
- An exact string that could never match (`start("a b")`, or 65 characters) throws when the filter is created.
- `msg.start_param` gives the parameter without any filter, or `null`. The command is case-insensitive (`/START x` works) and a command for another bot (`/start@other_bot x`) is not yours.

> [!WARNING]
> **Never trust an id inside a start parameter.** `ref-123` only says what the link claims, and anyone can build a link with any number. Use it as a hint (credit the referrer if that user exists and is not the same person), never as proof.

Common recipes:

```js
// a referral that credits once, and not yourself
bot.on_message(ref, async (msg) => {
  const referrer = Number(msg.params.id);
  if (referrer === msg.from.id) return msg.reply("That is your own link 🙂");
  const first_time = await db.add_user_if_new(msg.from.id, { invited_by: referrer });
  return msg.reply(first_time ? `Welcome! ${referrer} will be happy.` : "Welcome back!");
});

// a link per item: the website shows "Open in Telegram"
bot.on_message(filters.start.route("item-:sku"), async (msg) => {
  const item = await db.find_item(msg.params.sku);
  return item ? msg.reply_photo(item.photo, { caption: item.title }) : msg.reply("That item is gone.");
});
```

## Inline queries

An inline query is what a user types after the bot's username (`@your_bot photo cats`) in any chat. Turn on inline mode in @BotFather first (`/setinline`; `/setinlinegeo` for locations).

| Filter | Matches |
| --- | --- |
| `inline_query("help")` | The text is **exactly** `help`. A RegExp (`inline_query(/^photo (?<tag>\w+)$/)`, named groups in `q.params`) and a predicate work too. |
| `inline_query.prefix("photo ")` | The text starts with `photo `. The rest is `q.query.slice(6)`. |
| `inline_query.route("photo :tag")` | A route: the parts are separated by spaces, `:name` parts are parameters (one word each), the whole text must match and extra spaces around and between the words are ignored. The values land in `q.params`. |
| `inline_query.empty` | No text, or only spaces: the user has just typed the bot's username. Show suggestions. |
| `inline_query.chat_type("group", "supergroup")` | Typed in one of these chats: `sender` (the private chat with the user, where the bot is not a member), `private`, `group`, `supergroup` or `channel`. Telegram does not tell for a secret chat, so those never match. |
| `inline_query.first_page` | The first page of results: the query came with no `offset`. |
| `inline_query.next_page` | A later page: the query came with the `offset` you returned as `next_offset`. |
| `inline_query.location` | The query carries the user's location. |

Like the rest of the [family](#one-family-callback-data-inline-queries-and-start-parameters), they catch mistakes at creation: an empty string (use `.empty`), a string that looks like a route (use `.route()`), an empty `prefix`, an unknown chat type and any other type throw a `TypeError`.

A route **builds** the text, which is what a `switch_inline_query` button needs: the button and the handler share one definition.

```js
const photo = filters.inline_query.route("photo :tag");          // one word after "photo"

bot.on_inline_query(photo, (q) =>
  q.answer([{ type: "article", id: "1", title: q.params.tag, input_message_content: { message_text: q.params.tag } }]));

await bot.send_message(chat_id, "Look for photos:", {
  reply_markup: { inline_keyboard: [[{ text: "Cats", switch_inline_query_current_chat: photo.build({ tag: "cats" }) }]] },   // "photo cats"
});
```

`photo.build({ tag: "two words" })` throws: a value has no spaces. A text longer than the 256 characters Telegram allows throws a `RangeError`.

> [!WARNING]
> The text is typed by the user. Never put it in a message with a `parse_mode` without escaping it ([Formatting](09-formatting.md)).

## Replies to the bot

`filters.reply_to(spec)` matches a reply to one of the bot's **own** messages, optionally checking the replied text or caption with a string (exactly), a RegExp or a predicate. With `force_reply` it makes a question-and-answer flow that needs no storage:

```js
await bot.send_message(chat_id, "What is your name?", { reply_markup: { force_reply: true } });

bot.on_message(filters.reply_to(/^What is your name/), (msg) => msg.reply(`Nice to meet you, ${msg.text}!`));
```

## Typing

Filters are typed by the update they work on: the filters of `callback_data` only fit `on_callback_query`, the filters of `inline_query` only fit `on_inline_query`, the filters of `start` and `filters.create<Message>(...)` only fit the message handlers. A filter for the wrong kind of update is a **compile error** ([TypeScript](16-typescript.md)).

## Errors you may meet

| Message | Cause |
| --- | --- |
| `callback_data("order/:id") matches that exact text` (and the same for `inline_query("photo :tag")` and `start("ref-:id")`) | A string is an exact match. Use `.route()` for a route and `.prefix()` for a prefix. |
| `start("a b") could never match` | A start parameter has only letters, digits, `_` and `-`, up to 64 characters. |
| `filters.all() expects one or more filters` | `all`, `one` and `none` need at least one filter, and every member must be a filter: wrap a function with `filters.create(fn)`. |
| `inline_query.chat_type() expects one or more of: ...` | The chat type is misspelled: it is `sender`, `private`, `group`, `supergroup` or `channel`. |

## Next

[Contexts](06-contexts.md): loading the current user before any filter runs.
