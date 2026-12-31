# Quick start

<!-- nav -->
[← Previous: Introduction](01-introduction.md) · [Contents](README.md) · [Next: How it works →](03-how-it-works.md)
<!-- /nav -->

You will create a bot, run it on your computer, deploy it, and connect Telegram to it. There are two ways: let `create-coffeegram` generate the project, or write the four small files yourself. Both end in the same place.

## 1. Create two bots

Open [@BotFather](https://t.me/BotFather), send `/newbot`, and create **two** bots:

| Bot | Used for | Token goes to |
| --- | --- | --- |
| `coffee_bot` (the real one) | Production, by webhook | `BOT_TOKEN` |
| `coffee_dev_bot` (any name) | Development on your computer, by polling | `DEV_TOKEN` |

> [!NOTE]
> **Why two?** Telegram lets a bot receive updates in one way at a time: a webhook **or** `getUpdates`. If one bot serves both, you must keep calling `setWebhook` and `deleteWebhook`, and one forgotten step silences production. With two bots, production keeps its webhook forever and you develop on the other. Coffeegram enforces this: outside production it uses `dev_token`, and it refuses to start without one.

## 2a. The fast way: `create-coffeegram`

```sh
npm create coffeegram
```

Answer the prompts (name, JavaScript or TypeScript, one of 22 templates, optional deployed URL), and you get a project with `bot`, `api/index`, `dev`, `register-webhook`, `vercel.json`, `.env.example`, `.gitignore` and a README. See [create-coffeegram](17-create-coffeegram.md) for everything it does. Then skip to [step 3](#3-run-it-on-your-computer).

## 2b. The manual way

Four files are enough.

**`bot.js`** builds the bot. Production and development share it:

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, {
  dev_token: process.env.DEV_TOKEN,       // the second bot, used outside production
  secret_token: process.env.BOT_SECRET,   // protects the webhook (recommended)
});

bot.on_message(filters.command("start"), (msg) => msg.reply("Hello ☕"));
bot.on_message(filters.text, (msg) => msg.reply(msg.text));   // echo everything else

module.exports = bot;
```

**`dev.js`** runs the bot by long polling:

```js
const bot = require("./bot");

bot.poll(() => console.log(`Talk to @${bot.username}`));
```

**`api/index.js`** is the Vercel function. `bot.app()` is an Express app:

```js
module.exports = require("../bot").app();
```

**`vercel.json`** sends every path to that function:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "rewrites": [{ "source": "/(.*)", "destination": "/api" }]
}
```

Install the library:

```sh
npm install coffeegram
```

## 3. Run it on your computer

Coffeegram never reads `.env` files: you decide how variables reach the process. On macOS and Linux:

```sh
BOT_TOKEN=123:real-token DEV_TOKEN=456:dev-token node dev.js
```

On Windows PowerShell:

```powershell
$env:BOT_TOKEN="123:real-token"; $env:DEV_TOKEN="456:dev-token"; node dev.js
```

Open your **development** bot in Telegram and send `/start`. You will see one log line per update in the terminal:

```
[coffeegram] 14:03:41 #105 message private:7 @alice "/start"
```

> [!TIP]
> `BOT_TOKEN` is required even though only `DEV_TOKEN` is used while developing: the library checks that the two are different bots and refuses to run if they are the same.

Press Ctrl+C to stop. Polling keeps no files or database, so there is nothing to clean up.

## 4. Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel (or run `vercel` from the folder).
2. In **Project settings, Environment Variables**, add `BOT_TOKEN` and `BOT_SECRET` (a long random string of `A-Z a-z 0-9 _ -`). `DEV_TOKEN` is not needed in production.
3. Deploy. Vercel sets `NODE_ENV=production`, so the bot uses `BOT_TOKEN` and ignores `dev_token`.

If a handler may take longer than your plan's default function limit, raise it:

```json
{ "functions": { "api/index.js": { "maxDuration": 30 } } }
```

## 5. Register the webhook

Telegram has to learn where your bot lives. Run this **once**, from your computer, with the **production** variables set, after the handlers exist:

```js
// register-webhook.js
process.env.NODE_ENV = "production";   // use BOT_TOKEN, not the development bot

const bot = require("./bot");

bot.set_webhook("https://your-app.vercel.app/webhook").then(console.log);
```

```sh
BOT_TOKEN=123:real-token BOT_SECRET=your-secret node register-webhook.js
```

`set_webhook` sends your `secret_token` and the list `bot.allowed_updates()` for you. That list depends on your handlers, so:

> [!WARNING]
> Register the webhook **again** whenever you add a handler for a new kind of update (callback queries, reactions, chat members...). An update kind that was not in the list at registration time never arrives.

You can also call Telegram yourself:

```sh
curl "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -d url=https://your-app.vercel.app/webhook \
  -d secret_token=<SECRET>
```

Now send `/start` to the **production** bot. 🎉

## What is next

- Understand what just happened: [How it works](03-how-it-works.md).
- Add real logic: [Handlers](04-handlers.md) and [Filters](05-filters.md).
- Something does not work? See the [FAQ and troubleshooting](20-faq.md).

## Checklist

- [ ] Two bots created, two tokens.
- [ ] `new Bot(BOT_TOKEN, { dev_token })` in a file shared by `dev.js` and `api/index.js`.
- [ ] `BOT_TOKEN` and `BOT_SECRET` set in Vercel.
- [ ] Webhook registered **after** the handlers were written, with the same secret.
- [ ] `/start` answered by the production bot.
