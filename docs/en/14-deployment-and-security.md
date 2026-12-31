# Deployment and security

<!-- nav -->
[← Previous: Tasks and broadcast](13-tasks-and-broadcast.md) · [Contents](README.md) · [Next: Errors and limits →](15-errors-and-limits.md)
<!-- /nav -->

Coffeegram's app is a plain Express app, so it runs anywhere Node.js runs. This page covers Vercel in detail, other hosts briefly, the two-bot workflow, and a security checklist you can follow before going live.

## Vercel

Vercel runs your `api/index.js` as a serverless function. Three files are all it takes:

```js
// api/index.js
module.exports = require("../bot").app();
```

```json
// vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "rewrites": [{ "source": "/(.*)", "destination": "/api" }]
}
```

The rewrite sends every path (`/webhook`, `/tasks/...`, `/`) to the one function. Static files (a `public/` folder, for example a Mini App page) are served first.

| Setting | Where | Notes |
| --- | --- | --- |
| `BOT_TOKEN` | Environment variables | The production bot. |
| `BOT_SECRET` | Environment variables | The webhook secret, the same value you pass when registering. |
| `CRON_SECRET` | Environment variables | For task routes; Vercel Cron sends it as a Bearer token. |
| `DEV_TOKEN` | **Not needed** in production | Vercel sets `NODE_ENV=production`, so `dev_token` is ignored. |
| `maxDuration` | `vercel.json`, `functions` | `{ "functions": { "api/index.js": { "maxDuration": 30 } } }` when a handler may take longer than your plan's default. |

> [!NOTE]
> Vercel sets `NODE_ENV=production` for **preview deployments too**, so a preview uses `BOT_TOKEN` and the same webhook. Do not test risky changes on a preview with the real token; develop with `dev_token`.

### Logs

Handlers log with `console.log` and `console.error` as usual; read them in the Vercel dashboard (Logs). Add an `on_error` hook so failures are visible ([Errors](15-errors-and-limits.md)).

### Serverless caveats

- **Memory is per instance.** The duplicate guard, the send queues and any `Map` you keep are per instance and disappear when the instance is recycled. Use your database for anything that must be shared or must survive.
- **Cold starts.** The first update after a quiet period is slower. Keep imports light and do not connect to anything at import time that you can connect to lazily.
- **Time limits.** Handlers finish before the `200` answer. A long job belongs in a [task](13-tasks-and-broadcast.md).

## Registering the webhook

After every deployment that adds a handler for a new update kind, register again. `set_webhook` sends your secret and the `allowed_updates` list that your handlers need:

```js
// register-webhook.js
process.env.NODE_ENV = "production";          // BOT_TOKEN, not the development bot

const bot = require("./bot");

bot.set_webhook("https://your-app.vercel.app/webhook").then(console.log);
```

```sh
BOT_TOKEN=... BOT_SECRET=... node register-webhook.js
```

`set_webhook` options: `drop_pending_updates: true` discards updates that piled up, and `max_connections` limits Telegram's parallel deliveries. Check the current state any time:

```js
console.log(await bot.call("getWebhookInfo"));      // url, pending_update_count, last_error_message, allowed_updates
```

`last_error_message` is the first place to look when updates stop arriving.

To go back to polling on that bot (rarely wanted; you have a development bot for it): `await bot.call("deleteWebhook")`.

## The two-bot workflow

| | Production | Development |
| --- | --- | --- |
| Bot | The real one (`BOT_TOKEN`) | A second bot (`DEV_TOKEN`) |
| How updates arrive | Webhook | `bot.poll()` |
| `NODE_ENV` | `production` (set by the host) | anything else |
| Run | Deployed | `node dev.js` |

Because the two bots are separate, you never call `setWebhook` or `deleteWebhook` while developing, and a crashed dev session cannot silence production. In production the library ignores `dev_token`.

## Other hosts

`bot.app()` is Express, so on a server of your own:

```js
const bot = require("./bot");

bot.app().listen(process.env.PORT || 3000, () => console.log("listening"));
```

Put it behind HTTPS (Telegram requires it for webhooks; a reverse proxy such as nginx or Caddy does the job) and register `https://your-domain/webhook`. Webhooks accept ports 443, 80, 88 and 8443. Use a process manager (systemd, pm2, Docker) to keep it running. Schedulers for [tasks](13-tasks-and-broadcast.md) can then be a plain crontab.

On a platform with functions (AWS Lambda, Cloudflare...), wrap the Express app with that platform's adapter and keep the rules above: respond fast, keep state outside.

## Security checklist

Tokens and secrets:

- [ ] `BOT_TOKEN` lives in the host's environment settings, **never in the repository**. `.env` files stay in `.gitignore`.
- [ ] Coffeegram never reads tokens from the environment itself and never logs them; the token never appears in an error or in `JSON.stringify(err)`. Keep it out of your own logs too.
- [ ] A `secret_token` is set (long, random, `A-Z a-z 0-9 _ -`, 1 to 256 characters) and the **same** value was passed to `set_webhook`. Without it, `POST /webhook` accepts anyone. With it, a wrong or missing header answers `401`, compared in constant time.
- [ ] A `cron_secret` is set when you have task routes.
- [ ] If a token leaks, revoke it in @BotFather (`/revoke`), update the environment and register the webhook again.
- [ ] A file download URL (`https://api.telegram.org/file/bot<TOKEN>/...`) contains the token: never log it or show it.

Input (anything a user can type or tap is untrusted):

- [ ] **Callback data** is chosen by the client: validate every `q.params` value and check that `q.from` may do what it asks.
- [ ] **Inline query text, message text and Mini App data** are untrusted: limit length and values; escape them before they go into a message with a `parse_mode` ([Formatting](09-formatting.md)).
- [ ] **Who is an admin** comes from `chat.get_member(user)`, never from a name or a claim.
- [ ] **Command arguments** (`msg.args`) are strings from the user. Convert and range-check numbers.
- [ ] Never trust a price, a user id or a role that a button, a payload or a Mini App sends back: look it up in your own data.

Behavior:

- [ ] Handlers are **safe to repeat**: Telegram may deliver an update twice and the duplicate guard is per instance.
- [ ] An `on_error` hook reports failures somewhere you will see them.
- [ ] Every callback query is answered (a low-priority fallback).
- [ ] The bot has only the admin rights it needs.

## Next

[Errors and limits](15-errors-and-limits.md).
