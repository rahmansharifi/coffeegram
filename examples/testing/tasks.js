// Task bodies are plain functions: they take what they need, so a test can call them directly.
exports.ping = async (bot, { params }) => {
  await bot.send_message(Number(params.chat_id), "ping");
};
