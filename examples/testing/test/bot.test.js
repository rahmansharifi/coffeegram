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
