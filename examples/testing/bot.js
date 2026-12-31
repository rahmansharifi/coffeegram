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
