# گروه‌ها و اعضا

<!-- nav -->
[قبلی: دکمه‌ها و حالت اینلاین](10-buttons-and-inline.md) · [فهرست](README.md) · [بعدی: پرداخت‌ها و مینی‌اپ‌ها](12-payments-and-mini-apps.md)
<!-- /nav -->

ربات‌ها در گروه‌ها، سوپرگروه‌ها و کانال‌ها با چیزهایی روبه‌رو می‌شوند که چت خصوصی هرگز ندارد: آدم‌های زیاد، ادمین‌ها، دسترسی‌ها، درخواست‌های عضویت و پیام‌های سرویسی. این صفحه آنچه Coffeegram برای آن‌ها می‌دهد را جمع می‌کند.

## بدانید کجا هستید

```js
bot.on_message((msg) => {
  msg.chat.is_private;   // a chat with one user
  msg.chat.is_group;     // a group or a supergroup
  msg.chat.is_channel;   // a channel (channel posts arrive through on_channel_post)
});
```

فیلترهای `filters.private`، `filters.group` و `filters.channel` همین کار را داخل فراخوانی‌های `on_*` می‌کنند: `filters.group.and(filters.command("rules"))`.

> [!NOTE]
> **حالت حریم خصوصی (Privacy mode).** به‌طور پیش‌فرض یک ربات در گروه فقط دستورها، پاسخ به پیام‌های خودش و پیام‌هایی را که منشنش می‌کنند می‌بیند. برای خواندن هر پیام، ربات را **ادمین** گروه کنید یا حالت حریم خصوصی را در @BotFather خاموش کنید (`/setprivacy`). قابلیت‌هایی مثل حذف لینک باید هر پیام را ببینند.

پاسخ یا دستور داخل یک **تاپیک فروم** خودکار در همان تاپیک می‌ماند (`msg.reply` شناسهٔ تاپیک را می‌برد). دستورهای چند ربات در یک گروه با نام کاربری ربات از هم تشخیص داده می‌شوند ([دستورها](04-handlers.md)).

## چه کسی ادمین است؟

**از تلگرام بپرسید.** یک نام، یک عنوان یا یک ادعا در پیام هیچ چیز را ثابت نمی‌کند.

```js
const is_admin = async (chat, user) => {
  const member = await chat.get_member(user);      // a typed ChatMember; `user` can be an id or a User
  return member.status === "creator" || member.status === "administrator";
};
```

یک `ChatMember` یک `status` دارد: `creator`، `administrator`، `member`، `restricted`، `left` یا `kicked`، به‌علاوهٔ فیلدهایی که به آن بستگی دارند (ادمین دسترسی‌هایی مثل `can_delete_messages` دارد؛ عضو محدودشده دسترسی‌هایی که به او داده شده). `chat.get_admins()` همهٔ ادمین‌ها (بدون ربات‌ها) را فهرست می‌کند و `chat.get_member_count()` اعضا را می‌شمارد.

## مدیریت

یک جعبه‌ابزار کوچک و امن: فقط ادمین‌ها استفاده می‌کنند، همیشه به‌صورت پاسخ به پیام آن شخص، و هرگز علیه ادمین دیگر.

```js
const moderate = (name, done, run) =>
  bot.on_message(filters.group.and(filters.command(name)), async (msg) => {
    if (!msg.from || !(await is_admin(msg.chat, msg.from))) return msg.reply("Admins only.");
    const target = msg.reply_to_message?.from;
    if (!target) return msg.reply(`Reply to a message of the person with /${name}.`);
    if (await is_admin(msg.chat, target)) return msg.reply("I will not do that to an admin.");
    await run(msg.chat, target);
    return msg.reply(`${target.full_name} ${done}.`);
  });

moderate("ban", "was banned", (chat, user) => chat.ban_member(user, { revoke_messages: true }));
moderate("unban", "was unbanned", (chat, user) => chat.unban_member(user, { only_if_banned: true }));
moderate("mute", "is muted for an hour", (chat, user) =>
  chat.restrict_member(user, { can_send_messages: false }, { until_date: Math.floor(Date.now() / 1000) + 3600 }));
```

| متد | نکته |
| --- | --- |
| `chat.ban_member(user, opts)` | `until_date` (زمان یونیکس) برای بن موقت، `revoke_messages` برای حذف پیام‌های او. |
| `chat.unban_member(user, opts)` | بدون `only_if_banned: true`، تلگرام کاربری را که هنوز عضو است هم **اخراج** می‌کند: «کیک» یعنی بن و بعد آن‌بن. |
| `chat.restrict_member(user, permissions, opts)` | `permissions` یک شیء `ChatPermissions` Bot API است (`can_send_messages`، `can_send_polls`، `can_add_web_page_previews`، ...). فقط سوپرگروه‌ها. |
| `chat.leave()` | ربات خارج می‌شود. پشت یک بررسی مالک نگهش دارید. |

خود ربات به **دسترسی ادمین** متناظر نیاز دارد (حذف پیام، محدود کردن اعضا، پین پیام...). فراخوانی بدون دسترسی با یک `TelegramError` (`400` یا `403`) شکست می‌خورد؛ [خطاها](15-errors-and-limits.md) را ببینید.

### حذف لینک از غیرادمین‌ها

```js
const has_link = filters.create((m) => m.entities.some((e) => e.type === "url" || e.type === "text_link"), "has a link");

bot.on_message(filters.group.and(has_link), async (msg) => {
  if (msg.from && (await is_admin(msg.chat, msg.from))) return;
  await msg.delete();
}, { group: 1 });       // group 1: runs next to the command handlers above
```

## خوش‌آمدگویی به اعضا

دو منبع می‌گویند کسی پیوسته است:

**پیام‌های سرویسی** (به دسترسی ادمین نیاز ندارد): یک `Message` با `new_chat_members`.

```js
const has_new_members = filters.create((m) => (m.new_chat_members?.length ?? 0) > 0, "new members");

bot.on_message(filters.group.and(has_new_members), (msg) => {
  const names = msg.new_chat_members.filter((u) => !u.is_bot).map((u) => u.first_name);
  if (names.length) return msg.reply(`Welcome, ${names.join(", ")}! 👋`);
});
```

**آپدیت اعضا** (ربات باید ادمین باشد): `on_chat_member_updated` یک `ChatMemberUpdated` با `old_chat_member` و `new_chat_member` می‌گیرد. هم اعضای دیگر (`chat_member`) و هم وضعیت خود ربات (`my_chat_member`) را پوشش می‌دهد؛ `update.raw` می‌گوید کدام.

```js
bot.on_chat_member_updated(async (update) => {
  if (!update.chat) return;
  const was = update.old_chat_member.status, now = update.new_chat_member.status;
  if (was !== "administrator" && now === "administrator") {
    await bot.send_message(update.chat.id, `${update.new_chat_member.user.first_name} is now an admin 🎉`);
  }
  if (was === "member" && (now === "left" || now === "kicked")) {
    console.log(`${update.new_chat_member.user.id} is gone`);
  }
});
```

## درخواست‌های عضویت

برای گروه‌ها و کانال‌هایی که اعضای جدید را تأیید می‌کنند، تلگرام به‌جای افزودن شخص یک `ChatJoinRequest` می‌فرستد. ربات می‌تواند (حتی اگر هرگز آن را start نکرده) تا **5 دقیقه و تا وقتی درخواست رسیدگی نشده** به او پیام بدهد:

```js
bot.on_chat_join_request(async (r) => {
  if (r.from.is_bot) return r.ban();
  await r.reply("Welcome! You are being approved right now.");
  return r.approve();                 // or r.decline()
});
```

یک دروازه که شخص را وادار می‌کند ثابت کند انسان است: یک دکمهٔ مربوط به شناسهٔ او بفرستید، وقتی لمسش کرد تأیید کنید.

```js
const join = filters.callback_data.route("join/:chat/:user");

bot.on_chat_join_request((r) =>
  r.reply(`Hi ${r.from.first_name}! Tap the button to join "${r.chat.title}".`, {
    reply_markup: { inline_keyboard: [[{ text: "I'm human ✅", callback_data: join.build({ chat: r.chat.id, user: r.from.id }) }]] },
  }));

bot.on_callback_query(join, async (q) => {
  if (q.from.id !== Number(q.params.user)) return q.answer("This button is not for you");   // the button is for ONE person
  try {
    await bot.call("approveChatJoinRequest", { chat_id: Number(q.params.chat), user_id: q.from.id });
  } catch {
    return q.answer("This request is no longer valid.");
  }
  await q.answer();
  return q.edit("You are in. Welcome! 🎉");
});
```

«تأیید اعضای جدید» را برای گروه روشن کنید (یا از لینک دعوتی استفاده کنید که تأیید می‌خواهد) و ربات را ادمین با دسترسی دعوت کاربران کنید.

## واکنش‌ها

```js
bot.on_message(filters.command("react"), (msg) => (msg.reply_to_message ?? msg).react("👍"));

bot.on_message_reaction(async (update) => {
  const emojis = update.new_reaction.map((r) => ("emoji" in r ? r.emoji : ""));
  if (emojis.some((e) => e.startsWith("❤"))) await bot.send_message(update.chat.id, "Thanks ❤");
});
```

در گروه‌ها ربات آپدیت واکنش را فقط وقتی می‌گیرد که **ادمین** باشد. `msg.react(null)` واکنش خود ربات را برمی‌دارد. `on_message_reaction_count` شمارش‌های ناشناس را برای کانال‌ها می‌رساند.

## کانال‌ها

پست‌های یک کانال از `on_channel_post` می‌رسند (و ویرایش‌ها از بخش `edited_channel_post` همان هندلر). ربات را ادمین کانال کنید.

```js
bot.on_channel_post((post) => (post.chat.is_channel ? post.chat.send_message("Nice post 👍") : undefined));
```

برای پست کردن در یک کانال از هر جا: `bot.send_message("@mychannel", "Hello")` یا با شناسهٔ عددی‌اش.

## نظرسنجی در گروه‌ها

`msg.reply_poll(...)` و `bot.send_poll(...)` نظرسنجی می‌فرستند؛ رأی‌ها برای نظرسنجی‌های **غیرناشناس** از `on_poll_answer` می‌رسند و `on_poll` وضعیت نظرسنجی را می‌آورد. `stop_poll()` یکی را می‌بندد ([شیءهای تایپ‌شده](08-typed-objects.md)).

## چک‌لیست دسترسی‌ها

| می‌خواهید | ربات لازم دارد |
| --- | --- |
| هر پیام را بخوانید | ادمین، یا حالت حریم خصوصی خاموش |
| پیام حذف کنید | ادمین با «حذف پیام» |
| بن یا محدود کنید | ادمین با «بن کاربران» |
| پین کنید | ادمین با «پین پیام» |
| درخواست عضویت تأیید کنید | ادمین با «دعوت کاربران» |
| آپدیت `chat_member` و واکنش بگیرید | ادمین |

## بعدی

[پرداخت‌ها و مینی‌اپ‌ها](12-payments-and-mini-apps.md).
