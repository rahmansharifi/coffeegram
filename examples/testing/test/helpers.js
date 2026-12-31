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
