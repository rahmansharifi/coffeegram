# تست

<!-- nav -->
[قبلی: مثال‌ها](18-examples.md) · [فهرست](README.md) · [بعدی: پرسش‌های متداول و رفع اشکال](20-faq.md)
<!-- /nav -->

یک ربات تابعی است از آپدیت‌ها به فراخوانی‌های Bot API. این کار را برای تست **بدون تلگرام** آسان می‌کند: یک آپدیت به ربات بدهید و فراخوانی‌هایی که انجام داده را ببینید. بدون توکن، بدون شبکه، بدون وب‌هوک.

دو واقعیت این را ممکن می‌کند:

- `bot.handle_update(update)` یک آپدیت را دقیقاً از همان مسیر وب‌هوک و حلقهٔ پولینگ می‌گذراند (محافظ تکرار، کانتکست‌ها، فیلترها، هندلرها، `on_error`).
- Coffeegram از `fetch` سراسری استفاده می‌کند، پس جایگزین کردن `globalThis.fetch` تمام «mock» لازم است.

نسخهٔ کامل و اجراشدنی این صفحه در [`examples/testing`](../../examples/testing) است (با `node --test` اجرا کنید).

## قطعه‌ها

**یک تلگرام قلابی و سازنده‌های آپدیت** (`test/helpers.js`):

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

**رباتی که تست می‌شود** (`bot.js`، با بدنهٔ تسک در فایل جدا تا تست بتواند آن را صدا بزند):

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

**تست‌ها** (`test/bot.test.js`، با اجراکنندهٔ داخلی Node؛ چیزی برای نصب نیست):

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

## چیزهایی که باید بدانید

- **`NODE_ENV` برابر `production` نیست**، پس `new Bot()` یک `dev_token` می‌خواهد. هر دو توکن قلابی متفاوت کافی است (هرگز جایی فرستاده نمی‌شوند).
- **برای هر تست یک شناسهٔ چت تازه بگیرید.** ارسال‌ها به یک چت یک ثانیه از هم فاصله دارند، پس تستی که دو بار به یک چت می‌فرستد صبر می‌کند. با `new_chat()` مجموعه‌تست در چند میلی‌ثانیه اجرا می‌شود.
- **`update_id`های یکتا.** محافظ تکرار آپدیتی را که قبلاً دیده نادیده می‌گیرد، که تست سوم هم همین را بررسی می‌کند. سازنده‌ها بالا می‌شمارند.
- **اولین آپدیت با `/command@name`** از `getMe` نام کاربری ربات را می‌پرسد، مگر اینکه به `new Bot()` گزینهٔ `username` داده باشید. `fetch` قلابی شما این فراخوانی را می‌گیرد (`method === "getMe"`): یا `username` بدهید یا جوابش را بدهید:

```js
if (method === "getMe") return { json: async () => ({ ok: true, result: { id: 2, is_bot: true, first_name: "Test", username: "test_bot" } }) };
```

- **آنچه مهم است را بسنجید.** روی `method` و چند فیلد `body` که هندلر تصمیم می‌گیرد (متن، چت، کیبورد) assert کنید، نه روی شیءهای کامل.
- **نتیجه‌های متفاوت برای هر متد.** قلابی را گسترش دهید: نتیجهٔ `getChatMember` با `status: "administrator"`، نتیجهٔ `sendPoll` با `poll`، یا یک جواب خطا (`{ ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" }`) برای تست مسیرهای شکست. فراخوانی ناموفق در هندلر شما `TelegramError` پرتاب می‌کند.
- **کانتکست‌ها و پایگاه‌دادهٔ شما.** در تست‌ها پایگاه‌داده را با یک جایگزین درون‌حافظه عوض کنید (تزریقش کنید یا ماژول را mock کنید)، بعد هم روی فراخوانی‌ها و هم روی داده‌های ذخیره‌شده assert کنید.

## شکل آپدیت‌ها

فقط فیلدهایی را لازم دارید که هندلرهایتان می‌خوانند. آپدیت‌های کمینهٔ معمول:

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

مستندات Bot API شکل کامل هر آپدیت را فهرست می‌کند.

## آنچه لازم نیست تست کنید

روت، بررسی راز (`401`)، مجوز تسک و `404`ها متعلق به کتابخانه‌اند. منطق **خودتان** را تست کنید: هندلرها، فیلترها، کانتکست‌ها و بدنهٔ تسک‌ها.

## بعدی

[پرسش‌های متداول و رفع اشکال](20-faq.md).
