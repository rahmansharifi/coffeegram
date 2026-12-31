# Introduction

<!-- nav -->
[Contents](README.md) · [Next: Quick start →](02-quick-start.md)
<!-- /nav -->

Coffeegram 2.0 is a framework for writing Telegram bots in Node.js. It is built around one idea: **a bot is a small web app that Telegram calls**. You describe what your bot does with a few handlers and filters, deploy the app (Vercel is the first-class target), and Telegram delivers every update to it by webhook.

It is published on npm as `coffeegram`, version **6.0.0**. It is the successor of the earlier releases (5.4.0 and before) and keeps the name, but it is a different, smaller design: one bot per app, no storage, no state machine, and nothing you do not need.

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });

bot.on_message(filters.command("start"), (msg) => msg.reply("Hello ☕"));

module.exports = bot;
```

That is a complete bot. The rest of these pages teach you everything around it.

## What you get

| Feature | In one line | Learn more |
| --- | --- | --- |
| **Typed updates** | Every update kind of Bot API 10.5 has its own handler and arrives as a typed object (`Message`, `CallbackQuery`, `InlineQuery`, ...). | [Handlers](04-handlers.md) |
| **Composable filters** | `.and()`, `.or()`, `.not()`, `filters.all()`, `filters.one()`, `filters.none()`, your own predicates, and one family of routes for callback data, inline queries and deep-link start parameters that also **build** what they match. | [Filters](05-filters.md) |
| **Grouped handlers** | Run order by group and priority, with `StopPropagation` and `ContinuePropagation`. | [Handlers](04-handlers.md) |
| **Contexts** | Load the current user (or anything else) once per update, before any filter runs. | [Contexts](06-contexts.md) |
| **Rich shortcuts** | `msg.reply_photo()`, `q.edit_text()`, `chat.ban_member()`, `msg.html()` and about 100 more. | [Typed objects](08-typed-objects.md) |
| **Two bots, no juggling** | Production runs on the webhook, development polls with a second bot. | [Quick start](02-quick-start.md) |
| **Scheduled tasks** | Routes your scheduler (Vercel Cron, crontab, GitHub Actions) calls. | [Tasks and broadcast](13-tasks-and-broadcast.md) |
| **Rate limiting** | Per-chat spacing, one retry after `429`, a wait budget per update, a rate-aware `broadcast`. | [Errors and limits](15-errors-and-limits.md) |
| **Safe by default** | Tokens never come from the environment and never appear in errors or logs; secrets are compared in constant time. | [Deployment and security](14-deployment-and-security.md) |
| **TypeScript declarations** | Filters are typed by the update they work on, so a filter for the wrong update is a compile error. | [TypeScript](16-typescript.md) |

## What it deliberately does not do

Knowing the limits saves time, so here they are:

- **No storage.** Coffeegram keeps nothing between updates (except a small in-memory duplicate guard). Your users, sessions and conversation steps live in **your** database, which you load through a [context](06-contexts.md).
- **One bot per app.** There is no multi-bot manager. Run one app per bot.
- **JSON only.** Requests are sent as JSON, so files are sent by `file_id` or by an HTTPS URL. Uploading a file from disk (multipart) is not supported.
- **Bot API only.** It talks to the Bot API (HTTP). It is not an MTProto client and cannot act as a user account.
- **No built-in state machine.** A conversation is a stored `step` plus a filter ([example](06-contexts.md#a-multi-step-conversation)); it takes a dozen lines and you keep full control.
- **Not every Bot API method has a shortcut.** The common ones do. For any other, `bot.call("methodName", params)` reaches it ([Sending](07-sending.md)).

## Requirements

- **Node.js 18 or newer** (it uses the built-in `fetch`).
- A bot token from [@BotFather](https://t.me/BotFather). For development you will create a **second** bot; the reason is explained in the [Quick start](02-quick-start.md).
- For production, a place that can run a Node.js HTTP handler. The examples use Vercel, but `bot.app()` is a plain Express app that works anywhere ([Deployment](14-deployment-and-security.md)).

`express` is the only dependency.

## Conventions used in these pages

- Every Bot API parameter is **snake_case**, exactly as in the Telegram documentation: `parse_mode`, `reply_markup`, `callback_data`. Writing `parseMode` throws an error that names the right spelling.
- Methods of Coffeegram itself are snake_case too (`on_message`, `send_message`, `reply_photo`), so you can search the Telegram docs and these pages with the same words.
- Examples are CommonJS (`require`). With TypeScript, use `import` ([TypeScript](16-typescript.md)).
- `bot` is your `Bot` instance, `msg` a `Message`, `q` a `CallbackQuery` or an `InlineQuery`, `chat_id` a number or an `@username`.
- A callout looks like this:

> [!NOTE]
> Notes explain a detail. **Warnings** point at something that bites in production. **Tips** are shortcuts.

## Glossary

| Term | Meaning |
| --- | --- |
| **Update** | One thing Telegram tells your bot about: a message, a button tap, an inline query, a member who joined... |
| **Handler** | Your function for one kind of update, registered with `bot.on_message(...)` and its siblings. |
| **Filter** | A test that decides whether a handler runs for an update (`filters.text`, `filters.command("start")`, ...). |
| **Group** and **priority** | They decide the order handlers are tried in. Inside a group only the first match runs. |
| **Context** | A value (usually the user from your database) loaded once per update, before filters run. |
| **Typed object** | The class an update is turned into (`Message`, `CallbackQuery`, ...). The original payload stays on `.raw`. |
| **Webhook** | Telegram calls a URL of yours for every update. Used in production. |
| **Long polling** | Your process asks Telegram for updates. Used in development (`bot.poll()`). |
| **`dev_token`** | The token of your second, development-only bot. |
| **Task** | A named piece of code that a scheduler triggers by calling `/tasks/<id>`. |
| **Wait budget** | The 20 seconds per update that rate-limit waits may use up. |

## How these pages are organized

| If you want to... | Read |
| --- | --- |
| Get a bot running | [Quick start](02-quick-start.md) |
| Understand what happens to an update | [How it works](03-how-it-works.md) |
| Write the logic | [Handlers](04-handlers.md), [Filters](05-filters.md), [Contexts](06-contexts.md) |
| Talk to users | [Sending](07-sending.md), [Typed objects](08-typed-objects.md), [Formatting](09-formatting.md) |
| Build UIs | [Buttons and inline mode](10-buttons-and-inline.md) |
| Run a group or channel | [Groups and members](11-groups-and-members.md) |
| Sell things or open a Mini App | [Payments and Mini Apps](12-payments-and-mini-apps.md) |
| Run things on a schedule | [Tasks and broadcast](13-tasks-and-broadcast.md) |
| Go live safely | [Deployment and security](14-deployment-and-security.md) |
| Debug | [Errors and limits](15-errors-and-limits.md), [FAQ](20-faq.md) |
| Test your bot | [Testing](19-testing.md) |
| Look something up | [Reference](reference/README.md) |
| Start from a template | [create-coffeegram](17-create-coffeegram.md), [Examples](18-examples.md) |
