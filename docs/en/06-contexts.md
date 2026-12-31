# Contexts

<!-- nav -->
[← Previous: Filters](05-filters.md) · [Contents](README.md) · [Next: Sending →](07-sending.md)
<!-- /nav -->

A context is a value that is loaded for every update **before any filter or handler runs**, so your code reads it without waiting. The classic use is the current user from your database.

## The basics

Register a loader once, outside any handler, then read the value as `bot.contexts.<id>`:

```js
bot.context("user", (obj) => db.users.get(obj.from.id));

bot.on_message(filters.command("me"), (msg) =>
  msg.reply(JSON.stringify(bot.contexts.user)));   // already loaded: no await
```

The loader receives `(obj, bot)`: the typed object of the update (`Message`, `CallbackQuery`, ...). It may return a value or a Promise.

## Rules

- `bot.contexts.user` is the value for the update being handled. It works in **handlers and in filters**, so a filter can check `bot.contexts.user.is_admin` synchronously.
- The object is **frozen**: a handler cannot overwrite a context.
- An unknown id (a typo such as `bot.contexts.usr`) and any read outside a typed update give `undefined`.
- The id may contain letters, digits and `_`, and must not start with a digit. Registering the same id twice throws.
- Not every update has a sender (a channel post has none), so check `obj.from` in the loader.
- **Every update that has a handler for its kind runs every loader**, even when no handler needs the value. Each context costs one lookup per update. Loaders run in parallel and cannot read each other.
- If a loader throws or rejects, **none of that update's handlers run** and `on_error` receives the error, with the typed object as the update.
- Loaders share the update's [wait budget](15-errors-and-limits.md). Nothing is kept between updates.
- Contexts are **not** loaded for `on_raw_update` handlers or for tasks: `bot.contexts` has no values there.
- The values are not typed (`bot.contexts` is `Record<string, any>`); see [TypeScript](16-typescript.md) for a small helper.

## Patterns

### A permission gate

Load the user, then stop banned users in an early group:

```js
const { StopPropagation } = require("coffeegram");

bot.context("user", async (obj) => {
  if (!obj.from) return null;
  return (await db.get_user(obj.from.id)) ?? { id: obj.from.id, banned: false, role: "user" };
});

bot.on_message(() => {
  if (bot.contexts.user?.banned) throw new StopPropagation();
}, { group: -1 });

const admin = filters.create(() => bot.contexts.user?.role === "admin", "admin");
bot.on_message(filters.command("stats").and(admin), (msg) => msg.reply("Secret stats"));
```

### Loading something else

A context does not have to be a user. Any per-update fact works: the chat's settings, the language, a feature flag.

```js
bot.context("settings", (obj) => {
  const chat = obj.chat ?? obj.message?.chat;      // a Message has chat, a CallbackQuery has message.chat
  return chat ? db.settings.get(chat.id) : null;
});

bot.context("lang", async (obj) => {
  const saved = obj.from ? await db.get_lang(obj.from.id) : null;
  return saved ?? (obj.from?.language_code ?? "en").slice(0, 2);
});
```

### A multi-step conversation

Store a `step` for every user, load it in a context, and give each step its own handler through a custom filter:

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });

bot.context("user", async (obj) => {
  if (!obj.from) return null;
  return (await db.get_user(obj.from.id)) ?? { id: obj.from.id, step: "start" };
});

// true when the loaded user is at one of the given steps (reads the context synchronously)
const step = (...names) => filters.create(() => names.includes(bot.contexts.user?.step), "step");
const answer = filters.text.not(filters.regex(/^\//));   // text that is not a /command

bot.on_message(filters.command("start"), async (msg) => {
  await db.save_user({ id: msg.from.id, step: "ask_name" });
  await msg.reply("Welcome! What's your name?");
}, { priority: 10 });

bot.on_message(answer.and(step("ask_name")), async (msg) => {
  await db.save_user({ ...bot.contexts.user, name: msg.text, step: "ask_age" });
  await msg.reply(`Nice to meet you, ${msg.text}! How old are you?`);
});

bot.on_message(answer.and(step("ask_age")), async (msg) => {
  const age = Number(msg.text);
  if (!Number.isInteger(age) || age < 1 || age > 120) return msg.reply("Please send a valid age.");
  await db.save_user({ ...bot.contexts.user, age, step: "done" });
  await msg.reply("Thanks, you're all set.");
});

// same group, lowest priority: runs only when nothing above matched
bot.on_message(filters.private, (msg) => msg.reply("Send /start to begin."), { priority: -10 });
```

Notes:

- Only one handler per group runs, and the steps exclude each other, so exactly one matches.
- A context is **frozen for the update**: after saving a new `step`, `bot.contexts.user` still shows the old value until the next update. That is why the handlers spread the old user into a **new** object.
- Two quick messages from one user can read the same step. For flows where that matters, guard the save with a conditional update (`WHERE step = 'ask_name'`) or a version check.

## Choosing a database

Coffeegram does not touch your storage, so anything works. A sensible rule for serverless deployments: use a database that is reachable over HTTP or a pooled connection (Postgres through a pooler, Redis, Firebase, SQLite on a server of your own). The `create-coffeegram` templates ship an in-memory placeholder (`db.js`) that you replace ([create-coffeegram](17-create-coffeegram.md)).

> [!WARNING]
> In-memory storage forgets everything on restart **and every serverless instance has its own copy**. It is fine for a demo and wrong for production.

## Next

[Sending](07-sending.md): everything a bot can say.
