# create-coffeegram

<!-- nav -->
[← Previous: TypeScript](16-typescript.md) · [Contents](README.md) · [Next: Examples →](18-examples.md)
<!-- /nav -->

`create-coffeegram` is a scaffolder: it asks a few questions and writes a ready project (JavaScript or TypeScript, for Vercel) with a working bot, so you start from something that runs.

```sh
npm create coffeegram
```

It also works with `pnpm create coffeegram`, `yarn create coffeegram` and `bun create coffeegram`; the package manager that ran it is the one it uses to install dependencies. Node.js 18 or newer. It has **no dependencies**.

## What it asks

Everything is asked interactively; there are no flags.

| # | Prompt | Notes |
| --- | --- | --- |
| 1 | **Project name** | The folder and the npm package name: lowercase letters, digits, `.`, `_` and `-`. |
| 2 | **Language** | JavaScript, or TypeScript (runs in development with `tsx`). |
| 3 | **Template** | One of 22, in six groups (below). |
| 4 | **Deployed URL** (optional) | Becomes the default of the `register-webhook` script. Skip it and pass the URL as an argument later. Must be `https://`. |
| 5 | **Install dependencies?** | With the package manager that ran the CLI. |
| 6 | **Initialize a git repository?** | Skipped when the folder is already inside a repository. |

If the folder already exists and is not empty, it asks whether to **merge** (keep existing files, add what is missing, and add the missing scripts and dependencies to `package.json`), **overwrite** (after a second confirmation, it empties the folder first) or **cancel**.

## What you get

```
my-coffee-bot/
  bot.js | bot.ts            your bot: handlers, filters, contexts
  api/index.js | .ts         the Vercel function: the Express app of the bot
  dev.js | .ts               long polling, on the development bot
  register-webhook.js | .ts  registers the production webhook
  db.js | .ts                (templates that store data) placeholder storage
  public/app.html            (Mini App template only) a demo page
  vercel.json  package.json  .env.example  .gitignore  README.md
  tsconfig.json              (TypeScript only)
```

- **Two bots.** `BOT_TOKEN` is production, `DEV_TOKEN` a second bot for development. `BOT_SECRET` is the webhook secret.
- **Coffeegram `^6.0.0`** is the dependency. TypeScript projects add `typescript`, `tsx`, `@types/node` and `@types/express`.
- **No `.env` loading.** Generated projects do not load `.env` files (no `dotenv`): set the variables in your shell or in the Vercel settings. `.env.example` lists the names.
- **`register-webhook`** always uses `BOT_TOKEN`, whatever `NODE_ENV` is, adds `/webhook` to the URL for you, and sends the secret and `allowed_updates`.
- **A README** in the project explains develop, deploy and registering the webhook, including the variables the template needs.

Scripts (`npm run ...`): `dev` starts polling; `register -- <url>` registers the webhook; TypeScript projects also have `typecheck`.

## The 22 templates

### Basics

| Template | What it shows |
| --- | --- |
| **Echo bot** | The smallest bot: `/start` greets, and any other text is sent back. |
| **Commands with arguments** | `/help`, `/roll [sides]`, `/sum 1 2 3`, `/about` with `msg.args`, and a low-priority fallback for unknown commands that ignores commands for other bots. |
| **Reply keyboard** | Menu buttons, buttons that ask for the user's location or contact, handlers for both, and a button that hides the keyboard. |
| **Media handlers** | Photos (sent back by `file_id`), documents, voice, audio, video and stickers. |
| **Deep links and referrals** | `t.me/bot?start=ref_123`: `ref_<id>` referrals, `promo_<code>` codes, and each user's own invite link; payloads are checked. |

### Buttons and inline mode

| Template | What it shows |
| --- | --- |
| **Inline keyboard and callback routes** | Buttons whose data is built and matched by one route, with a fallback so no button spins forever. |
| **Paginated list** | `/list` shows page 1 of 47 items; Prev and Next edit the same message through a `page/:n` route. |
| **Inline bot** | Suggestions for an empty query, a pattern with a named group, 120 results in pages, a private-chat-only query and a fallback. |

### Conversations and small apps

| Template | What it shows |
| --- | --- |
| **Multi-step conversation** | Name, then age, with a `step` per user loaded as a context. |
| **To-do list** | Tasks as inline buttons: add, check, delete; each task belongs to the user who tapped. |
| **Multiple languages** | English, Spanish and German: a `lang` context and a `/language` menu. |
| **Polls and quizzes** | `/poll`, `/quiz`, vote recording through `poll_answer`, and `/results`. |
| **Dice game** | `/duel` rolls two dice against the bot; dice a user sends get a reply. |

### Groups and channels

| Template | What it shows |
| --- | --- |
| **Welcome new members** | Greets new members, `/rules`, announces new admins. |
| **Moderation** | `/ban`, `/unban`, `/mute` for admins (checked with Telegram), and deletion of links from non-admins. |
| **Join request gate** | Approves people who tap "I'm human"; the button works only for the person it was sent to. |
| **Reactions** | `/react`, and a thank-you when someone reacts with ❤. |

### Payments and Mini Apps

| Template | What it shows |
| --- | --- |
| **Payments with Telegram Stars** | `/buy`, pre-checkout checks, purchase recording and `/refund`. No provider token. |
| **Mini App launcher** | A button that opens `WEBAPP_URL`, and the data the page sends back, read and checked. Includes `public/app.html`. |

### Automation

| Template | What it shows |
| --- | --- |
| **Handler pipeline** | A logger in group -2, flood control in group -1 with `StopPropagation`, and `ContinuePropagation` in group 0. |
| **Scheduled messages with Vercel Cron** | `/subscribe` and a daily task that Vercel Cron calls at 09:00 UTC, sent with `bot.broadcast`. Adds the `crons` entry and `CRON_SECRET`. |
| **Admin broadcast and stats** | Remembers users; `/stats` and `/broadcast <text>` for the ids in `ADMIN_IDS`. |

Templates that need extra setup say so in the README they generate: the environment variables they read (`WEBAPP_URL`, `CRON_SECRET`, `ADMIN_IDS`), BotFather steps (`/setinline`, the group admin rights), and notes such as "Vercel's free plan allows cron jobs that run once a day".

> [!WARNING]
> The storage in templates marked as storing data is an **in-memory placeholder** (`db.js`). It forgets everything on restart and every serverless instance has its own copy. Replace it with your own database before production; Coffeegram does not touch it ([Contexts](06-contexts.md#choosing-a-database)).

## Using a template as a starting point

1. Generate, install, set `BOT_TOKEN` and `DEV_TOKEN`, run `npm run dev`.
2. Read `bot.js`: each template is one short file with comments on the why.
3. Change it, deploy to Vercel, run `npm run register -- https://your-app.vercel.app`.

## Next

[Examples](18-examples.md): nine bigger demonstrations of every method.
