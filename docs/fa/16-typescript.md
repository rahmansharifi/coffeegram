# TypeScript

<!-- nav -->
[قبلی: خطاها و محدودیت‌ها](15-errors-and-limits.md) · [فهرست](README.md) · [بعدی: create-coffeegram](17-create-coffeegram.md)
<!-- /nav -->

تعریف‌ها همراه بسته می‌آیند (`types` در `package.json`) و کتابخانه CommonJS ساده است، پس سمت کتابخانه مرحلهٔ build ندارد. TypeScript را همان‌طور که همیشه می‌نویسید بنویسید.

## راه‌اندازی

```sh
npm install coffeegram
npm install --save-dev typescript tsx @types/node @types/express
```

یک `tsconfig.json` که روی TypeScript 5.4 و 6 کار می‌کند:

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

`"types": ["node"]` روی TypeScript 6 مهم است که دیگر همهٔ بسته‌های `@types` را خودش بارگذاری نمی‌کند.

- **توسعه:** `tsx dev.ts` ربات را بدون build اجرا می‌کند.
- **Vercel:** خودش `api/index.ts` را کامپایل می‌کند: `export default bot.app();`.
- **بررسی نوع:** `tsc --noEmit`.

`create-coffeegram` دقیقاً همین راه‌اندازی را تولید می‌کند ([create-coffeegram](17-create-coffeegram.md)).

## یک ربات تایپ‌شده

```ts
import { Bot, filters, type Message } from "coffeegram";

const bot = new Bot(process.env.BOT_TOKEN!, { dev_token: process.env.DEV_TOKEN });

const long_text = filters.create<Message>((msg) => (msg.text ?? "").length > 100, "long_text");

bot.on_message(filters.all(filters.private, filters.text, long_text), (msg) => msg.reply("That's a long one"));

bot.on_inline_query(filters.inline_query.prefix("photo "), (q) => q.answer([]));

export default bot;
```

## فیلترها بر اساس آپدیتشان تایپ دارند

| فیلتر | مناسب |
| --- | --- |
| `filters.callback_data(...)` و `.prefix`، `.route` آن | فقط `on_callback_query` |
| `filters.inline_query(...)` و گونه‌هایش | فقط `on_inline_query` |
| `filters.start(...)` و گونه‌هایش | فقط هندلرهای پیام |
| `filters.create<Message>(...)` | هندلرهای پیام (`on_message`، `on_edited_message`، `on_channel_post`، بیزینس) |
| `filters.text`، `filters.private`، `filters.user(...)` | هر هندلری که معنا دارند |
| `filters.all`، `filters.one`، `filters.none` | نوع اعضایشان را نگه می‌دارند |

فیلتر برای نوع اشتباه آپدیت یک **خطای کامپایل** است:

```ts
// error: a callback_data filter cannot go into on_message
bot.on_message(filters.callback_data("buy"), (msg) => msg.reply("x"));
```

`q.params` و `msg.params` از نوع `Record<string, string>` هستند و `route.build()` مقدار `Record<string, string | number | bigint>` می‌گیرد. روت‌های `start` یک `link(username, values, opts?)` هم دارند.

## Narrowing

بسیاری از فیلدها `T | null` هستند. مثل هر کد TypeScript دیگری narrow کنید:

```ts
bot.on_message(filters.text, (msg) => {
  const user = msg.from;               // User | null
  if (!user) return;                    // channels have no sender
  return msg.reply(`Hello ${user.full_name}`);
});
```

`ChatMember` یک union است: با `status` narrow کنید.

```ts
const member = await msg.chat.get_member(msg.from!);
if (member.status === "administrator") {
  member.can_delete_messages;          // only an administrator has the rights
}
```

## کانتکست‌ها

`bot.contexts` از نوع `Record<string, any>` است، چون شکل مقدار به لودرهای شما بستگی دارد. دسترسی را یک بار بپوشانید:

```ts
type AppUser = { id: number; step: string; role: "user" | "admin" };

bot.context("user", async (obj): Promise<AppUser | null> => (obj.from ? await db.get_user(obj.from.id) : null));

const current_user = () => bot.contexts.user as AppUser | null;

const admin = filters.create(() => current_user()?.role === "admin", "admin");
```

## نوع نتیجه‌هایی که می‌بینید

| متد | به چه resolve می‌شود |
| --- | --- |
| `reply`، `send_*` | `Message` |
| `reply_media_group`، `send_media_group` | `Message[]` |
| `reply_long`، `send_long_message` | `Message[]` |
| `edit`، `edit_text`، `edit_caption`، `edit_media`، `edit_reply_markup`، `edit_message_*` | `Message \| true` (برای پیام‌های اینلاین `true`) |
| `pin`، `unpin`، `react`، `delete`، `answer*` | `boolean` |
| `get_chat`، `get_chat_member` | `Chat`، `ChatMember` |
| `chat.get_admins()` | `ChatMember[]` |
| `user.profile_photos()` | `{ total_count: number; photos: Photo[][] }` |
| `bot.call(...)` | `any` (نتیجهٔ خام) |
| `bot.broadcast(...)` | `{ sent: number; failed: { chat_id: number \| string; error: Error }[] }` |

## همه‌چیز export می‌شود

همهٔ کلاس‌ها و نوع‌ها از `"coffeegram"` می‌آیند: `Bot`، `filters`، `TelegramError`، `StopPropagation`، `ContinuePropagation`، `Message`، `CallbackQuery`، `InlineQuery`، `User`، `Chat`، `ChatMember` و زیرنوع‌هایش، `Photo` و کلاس‌های رسانهٔ دیگر، `SendOptions`، `Target` و بیشتر. [مرجع](reference/README.md) همه را فهرست می‌کند و از روی تعریف‌ها تولید شده است.

## بعدی

[create-coffeegram](17-create-coffeegram.md).
