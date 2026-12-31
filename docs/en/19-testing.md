# Testing

<!-- nav -->
[← Previous: Examples](18-examples.md) · [Contents](README.md) · [Next: FAQ and troubleshooting →](20-faq.md)
<!-- /nav -->

A bot is a function from updates to Bot API calls. That makes it easy to test **without Telegram**: feed an update into the bot, and look at the calls it made. No token, no network, no webhook.

Two facts make it work:

- `bot.handle_update(update)` runs an update through exactly the same path as the webhook and the polling loop (duplicate guard, contexts, filters, handlers, `on_error`).
- Coffeegram uses the global `fetch`, so replacing `globalThis.fetch` is all the mocking there is.

The complete, runnable version of this page is in [`examples/testing`](../../examples/testing) (run it with `node --test`).

## The pieces

**A fake Telegram and builders for updates** (`test/helpers.js`):

```js
// Shared by the tests: a fake Telegram and builders for updates.
process.env.NODE_ENV = "test";
process.env.BOT_TOKEN = "1:production-token";
process.env.DEV_TOKEN = "2:development-token";

const calls = [];   // every request the bot makes: { method, body }

// Coffeegram uses the global fetch, so replacing it is all the "mocking" there is.
globalThis.fetch = async (url, options) => {
  const method = url.split("/").pop();
  const body = JSON.parse(options.body);
  calls.push({ method, body });
  const result = /^(send|edit)/.test(method) ? { message_id: 1, chat: { id: body.chat_id ?? 1, type: "private" }, date: 1 } : true;
  return { json: async () => ({ ok: true, result }) };
};

let id = 1000;
const user = { id: 5, first_name: "Ann", is_bot: false };

// A different chat id for every test: Coffeegram spaces messages to ONE chat by a second.
let chat = 100;
const new_chat = () => ++chat;

const message = (text, chat_id) => ({
  update_id: ++id,
  message: { message_id: id, chat: { id: chat_id, type: "private" }, from: user, text, date: 1 },
});

const button = (data, chat_id) => ({
  update_id: ++id,
  callback_query: {
    id: `cb${id}`, from: user, chat_instance: "x", data,
    message: { message_id: 7, chat: { id: chat_id, type: "private" }, date: 1 },
  },
});

module.exports = { calls, message, button, new_chat };
```

**The bot under test** (`bot.js`, with the task body in its own file so a test can call it):

```js
// tasks.js: task bodies are plain functions that take what they need, so a test can call them directly.
exports.ping = async (bot, { params }) => {
  await bot.send_message(Number(params.chat_id), "ping");
};
```

```js
// bot.js
const { Bot, filters } = require("coffeegram");
const tasks = require("./tasks");

const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN, cron_secret: process.env.CRON_SECRET });

bot.on_message(filters.command("start"), (msg) => msg.reply("Hello ☕"));

bot.on_callback_query(filters.callback_data.route("vote/:choice"), async (q) => {
  await q.answer(`You voted ${q.params.choice}`);
  await q.edit(`Thanks! Your vote: ${q.params.choice}`);
});

bot.task("ping", (job) => tasks.ping(bot, job));

module.exports = bot;
```

**The tests** (`test/bot.test.js`, using Node's built-in runner; nothing to install):

```js
const test = require("node:test");
const assert = require("node:assert");
const { calls, message, button, new_chat } = require("./helpers");   // first: it sets the environment and the fake fetch
const { filters } = require("coffeegram");
const bot = require("../bot");
const tasks = require("../tasks");

test("/start greets", async () => {
  const chat = new_chat();
  calls.length = 0;
  await bot.handle_update(message("/start", chat));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "sendMessage");
  assert.equal(calls[0].body.chat_id, chat);
  assert.equal(calls[0].body.text, "Hello ☕");
});

test("a vote is answered and the message is edited", async () => {
  calls.length = 0;
  await bot.handle_update(button("vote/tea", new_chat()));
  assert.deepEqual(calls.map((c) => c.method), ["answerCallbackQuery", "editMessageText"]);
  assert.match(calls[1].body.text, /Your vote: tea/);
});

test("the same update twice runs once", async () => {
  const chat = new_chat();
  const update = message("/start", chat);
  calls.length = 0;
  await bot.handle_update(update);
  await bot.handle_update(update);
  assert.equal(calls.length, 1);
});

test("a task sends its message", async () => {
  calls.length = 0;
  await tasks.ping(bot, { params: { chat_id: "555" } });          // call the function directly: no server needed
  assert.equal(calls[0].method, "sendMessage");
  assert.equal(calls[0].body.chat_id, 555);
});

test("an error in a handler goes to on_error, and the update still ends normally", async () => {
  const errors = [];
  bot.on_error((err) => errors.push(err.message));
  bot.on_message(filters.command("boom"), () => { throw new Error("kaboom"); });
  await bot.handle_update(message("/boom", new_chat()));
  assert.deepEqual(errors, ["kaboom"]);
});
```

```sh
node --test
```

## Things to know

- **`NODE_ENV` is not `production`**, so `new Bot()` needs a `dev_token`. Any two different fake tokens will do (they are never sent anywhere).
- **Use a new chat id per test.** Sends to one chat are spaced a second apart, so a test that sends to the same chat twice would wait. With `new_chat()` the suite runs in milliseconds.
- **Unique `update_id`s.** The duplicate guard ignores an update seen before, which is also what the third test checks. The builders count up.
- **The first update with a `/command@name`** asks `getMe` for the bot's username unless you passed `username` to `new Bot()`. Your fake `fetch` receives that call (`method === "getMe"`): either pass `username` or answer it:

```js
if (method === "getMe") return { json: async () => ({ ok: true, result: { id: 2, is_bot: true, first_name: "Test", username: "test_bot" } }) };
```

- **Inspect what matters.** Assert on `method` and the few `body` fields your handler decides (the text, the chat, the keyboard), not on whole objects.
- **Different results per method.** Extend the fake: return a `getChatMember` result with `status: "administrator"`, a `sendPoll` result with a `poll`, or an error answer (`{ ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" }`) to test failure paths. A failed call throws a `TelegramError` in your handler.
- **Contexts and your database.** Replace the database with an in-memory fake in tests (inject it, or mock the module), then assert on both the calls and the stored data.

## Update shapes

You only need the fields your handlers read. Typical minimal updates:

```js
// an inline query
const inline_query_update = { update_id: 1, inline_query: { id: "q1", from: { id: 5, first_name: "Ann" }, query: "items", offset: "" } };

// a new member in a group
const new_member_update = {
  update_id: 2,
  message: { message_id: 1, chat: { id: -100, type: "supergroup", title: "Club" }, from: { id: 5, first_name: "Ann" }, date: 1,
    new_chat_members: [{ id: 9, first_name: "Bob", is_bot: false }] },
};

// a pre-checkout query
const pre_checkout_update = {
  update_id: 3,
  pre_checkout_query: { id: "pc1", from: { id: 5, first_name: "Ann" }, currency: "XTR", total_amount: 5, invoice_payload: "coffee-1" },
};

// a /start with a deep-link parameter
const deep_link_update = {
  update_id: 4,
  message: { message_id: 2, chat: { id: 5, type: "private" }, from: { id: 5, first_name: "Ann" }, text: "/start ref-123456789", date: 1 },
};
```

The Bot API documentation lists the full shape of each update.

## What you do not need to test

The route, the secret check (`401`), the task authorization and the `404`s belong to the library. Test **your** logic: the handlers, filters, contexts and the task bodies.

## Next

[FAQ and troubleshooting](20-faq.md).
