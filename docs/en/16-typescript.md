# TypeScript

<!-- nav -->
[← Previous: Errors and limits](15-errors-and-limits.md) · [Contents](README.md) · [Next: create-coffeegram →](17-create-coffeegram.md)
<!-- /nav -->

The declarations ship with the package (`types` in `package.json`), and the library is plain CommonJS, so there is no build step on the library side. You write TypeScript as you always do.

## Setup

```sh
npm install coffeegram
npm install --save-dev typescript tsx @types/node @types/express
```

A `tsconfig.json` that works on TypeScript 5.4 and 6:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["*.ts", "api/**/*.ts"]
}
```

`"types": ["node"]` matters on TypeScript 6, which no longer loads every `@types` package by itself.

- **Development:** `tsx dev.ts` runs the bot without a build.
- **Vercel:** it compiles `api/index.ts` itself: `export default bot.app();`.
- **Type check:** `tsc --noEmit`.

`create-coffeegram` generates exactly this setup ([create-coffeegram](17-create-coffeegram.md)).

## A typed bot

```ts
import { Bot, filters, type Message } from "coffeegram";

const bot = new Bot(process.env.BOT_TOKEN!, { dev_token: process.env.DEV_TOKEN });

const long_text = filters.create<Message>((msg) => (msg.text ?? "").length > 100, "long_text");

bot.on_message(filters.all(filters.private, filters.text, long_text), (msg) => msg.reply("That's a long one"));

bot.on_inline_query(filters.inline_query.prefix("photo "), (q) => q.answer([]));

export default bot;
```

## Filters are typed by their update

| Filter | Fits |
| --- | --- |
| `filters.callback_data(...)` and its `.prefix`, `.route` | `on_callback_query` only |
| `filters.inline_query(...)` and its variants | `on_inline_query` only |
| `filters.start(...)` and its variants | the message handlers only |
| `filters.create<Message>(...)` | the message handlers (`on_message`, `on_edited_message`, `on_channel_post`, business ones) |
| `filters.text`, `filters.private`, `filters.user(...)` | every handler they make sense for |
| `filters.all`, `filters.one`, `filters.none` | keep the type of their members |

A filter for the wrong kind of update is a **compile error**:

```ts
// error: a callback_data filter cannot go into on_message
bot.on_message(filters.callback_data("buy"), (msg) => msg.reply("x"));
```

`q.params` and `msg.params` are `Record<string, string>`, and `route.build()` takes `Record<string, string | number | bigint>`. The routes of `start` also have `link(username, values, opts?)`.

## Narrowing

Many fields are `T | null`. Narrow them, as in any TypeScript code:

```ts
bot.on_message(filters.text, (msg) => {
  const user = msg.from;               // User | null
  if (!user) return;                    // channels have no sender
  return msg.reply(`Hello ${user.full_name}`);
});
```

`ChatMember` is a union: narrow it by `status`.

```ts
const member = await msg.chat.get_member(msg.from!);
if (member.status === "administrator") {
  member.can_delete_messages;          // only an administrator has the rights
}
```

## Contexts

`bot.contexts` is `Record<string, any>`, because the shape depends on your loaders. Wrap the access once:

```ts
type AppUser = { id: number; step: string; role: "user" | "admin" };

bot.context("user", async (obj): Promise<AppUser | null> => (obj.from ? await db.get_user(obj.from.id) : null));

const current_user = () => bot.contexts.user as AppUser | null;

const admin = filters.create(() => current_user()?.role === "admin", "admin");
```

## Result types you will meet

| Method | Resolves to |
| --- | --- |
| `reply`, `send_*` | `Message` |
| `reply_media_group`, `send_media_group` | `Message[]` |
| `reply_long`, `send_long_message` | `Message[]` |
| `edit`, `edit_text`, `edit_caption`, `edit_media`, `edit_reply_markup`, `edit_message_*` | `Message \| true` (`true` for inline messages) |
| `pin`, `unpin`, `react`, `delete`, `answer*` | `boolean` |
| `get_chat`, `get_chat_member` | `Chat`, `ChatMember` |
| `chat.get_admins()` | `ChatMember[]` |
| `user.profile_photos()` | `{ total_count: number; photos: Photo[][] }` |
| `bot.call(...)` | `any` (the raw result) |
| `bot.broadcast(...)` | `{ sent: number; failed: { chat_id: number \| string; error: Error }[] }` |

## Everything is exported

All classes and types come from `"coffeegram"`: `Bot`, `filters`, `TelegramError`, `StopPropagation`, `ContinuePropagation`, `Message`, `CallbackQuery`, `InlineQuery`, `User`, `Chat`, `ChatMember` and its subtypes, `Photo` and the other media classes, `SendOptions`, `Target` and more. The [reference](reference/README.md) lists them all, generated from the declarations.

## Next

[create-coffeegram](17-create-coffeegram.md).
