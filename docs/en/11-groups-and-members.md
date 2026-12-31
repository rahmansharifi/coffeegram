# Groups and members

<!-- nav -->
[← Previous: Buttons and inline mode](10-buttons-and-inline.md) · [Contents](README.md) · [Next: Payments and Mini Apps →](12-payments-and-mini-apps.md)
<!-- /nav -->

Bots in groups, supergroups and channels deal with things a private chat never has: many people, admins, rights, join requests and service messages. This page collects what Coffeegram gives you for them.

## Know where you are

```js
bot.on_message((msg) => {
  msg.chat.is_private;   // a chat with one user
  msg.chat.is_group;     // a group or a supergroup
  msg.chat.is_channel;   // a channel (channel posts arrive through on_channel_post)
});
```

The filters `filters.private`, `filters.group` and `filters.channel` do the same inside `on_*` calls: `filters.group.and(filters.command("rules"))`.

> [!NOTE]
> **Privacy mode.** By default a bot in a group sees only commands, replies to its own messages and messages that mention it. To read every message, make the bot an **admin** of the group or turn privacy mode off in @BotFather (`/setprivacy`). Features such as link deletion need to see every message.

A reply or command inside a **forum topic** stays in that topic automatically (`msg.reply` carries the topic id). Commands for several bots in one group are told apart by the bot's username ([Commands](04-handlers.md#commands)).

## Who is an admin?

**Ask Telegram.** A name, a title or a claim in a message proves nothing.

```js
const is_admin = async (chat, user) => {
  const member = await chat.get_member(user);      // a typed ChatMember; `user` can be an id or a User
  return member.status === "creator" || member.status === "administrator";
};
```

A `ChatMember` has a `status`: `creator`, `administrator`, `member`, `restricted`, `left` or `kicked`, plus fields that depend on it (an administrator has rights such as `can_delete_messages`; a restricted member has the permissions it was given). `chat.get_admins()` lists all admins (not counting bots) and `chat.get_member_count()` counts members.

## Moderation

A small, safe toolkit: only admins may use it, always as a reply to the person's message, and never against another admin.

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

| Method | Notes |
| --- | --- |
| `chat.ban_member(user, opts)` | `until_date` (unix time) for a temporary ban, `revoke_messages` to delete their messages. |
| `chat.unban_member(user, opts)` | Without `only_if_banned: true`, Telegram also **removes** a user who is still a member: a "kick" is ban then unban. |
| `chat.restrict_member(user, permissions, opts)` | `permissions` is a Bot API `ChatPermissions` object (`can_send_messages`, `can_send_polls`, `can_add_web_page_previews`, ...). Supergroups only. |
| `chat.leave()` | The bot leaves. Keep it behind an owner check. |

The bot itself needs the matching **admin rights** (delete messages, restrict members, pin messages...). A call without the right fails with a `TelegramError` (`400` or `403`); see [Errors](15-errors-and-limits.md).

### Deleting links from non-admins

```js
const has_link = filters.create((m) => m.entities.some((e) => e.type === "url" || e.type === "text_link"), "has a link");

bot.on_message(filters.group.and(has_link), async (msg) => {
  if (msg.from && (await is_admin(msg.chat, msg.from))) return;
  await msg.delete();
}, { group: 1 });       // group 1: runs next to the command handlers above
```

## Welcoming members

Two sources tell you someone joined:

**Service messages** (no admin rights needed): a `Message` with `new_chat_members`.

```js
const has_new_members = filters.create((m) => (m.new_chat_members?.length ?? 0) > 0, "new members");

bot.on_message(filters.group.and(has_new_members), (msg) => {
  const names = msg.new_chat_members.filter((u) => !u.is_bot).map((u) => u.first_name);
  if (names.length) return msg.reply(`Welcome, ${names.join(", ")}! 👋`);
});
```

**Member updates** (the bot must be an admin): `on_chat_member_updated` receives a `ChatMemberUpdated` with `old_chat_member` and `new_chat_member`. It covers both other members (`chat_member`) and the bot's own status (`my_chat_member`); `update.raw` tells which.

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

## Join requests

For groups and channels that approve new members, Telegram sends a `ChatJoinRequest` instead of adding the person. The bot may talk to them (even though they never started it) for **5 minutes, until the request is handled**:

```js
bot.on_chat_join_request(async (r) => {
  if (r.from.is_bot) return r.ban();
  await r.reply("Welcome! You are being approved right now.");
  return r.approve();                 // or r.decline()
});
```

A gate that makes the person prove they are human: send a button bound to their id, approve when they tap it.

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

Turn on "Approve new members" for the group (or use an invite link that needs approval), and make the bot an admin with the right to invite users.

## Reactions

```js
bot.on_message(filters.command("react"), (msg) => (msg.reply_to_message ?? msg).react("👍"));

bot.on_message_reaction(async (update) => {
  const emojis = update.new_reaction.map((r) => ("emoji" in r ? r.emoji : ""));
  if (emojis.some((e) => e.startsWith("❤"))) await bot.send_message(update.chat.id, "Thanks ❤");
});
```

In groups the bot receives reaction updates only when it is an **admin**. `msg.react(null)` removes the bot's own reaction. `on_message_reaction_count` delivers anonymous counts for channels.

## Channels

Posts in a channel arrive through `on_channel_post` (and `on_edited_message`-style edits through the `edited_channel_post` part of the same handler). Add the bot as an admin of the channel.

```js
bot.on_channel_post((post) => (post.chat.is_channel ? post.chat.send_message("Nice post 👍") : undefined));
```

To post into a channel from anywhere: `bot.send_message("@mychannel", "Hello")` or with its numeric id.

## Polls in groups

`msg.reply_poll(...)` and `bot.send_poll(...)` send polls; votes arrive through `on_poll_answer` for **non-anonymous** polls, and `on_poll` carries the poll's state. `stop_poll()` closes one ([Typed objects](08-typed-objects.md)).

## Permissions checklist

| You want to | The bot needs |
| --- | --- |
| Read every message | Admin, or privacy mode off |
| Delete messages | Admin with "delete messages" |
| Ban or restrict | Admin with "ban users" |
| Pin | Admin with "pin messages" |
| Approve join requests | Admin with "invite users" |
| Receive `chat_member` and reaction updates | Admin |

## Next

[Payments and Mini Apps](12-payments-and-mini-apps.md).
