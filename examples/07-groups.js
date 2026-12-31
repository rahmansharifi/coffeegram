// Looking after a group: members, bans, restrictions, join requests. Add the bot to a group and make it an admin.
// Run it with:  BOT_TOKEN=... DEV_TOKEN=... OWNER_ID=<your user id> node examples/07-groups.js
//
// Methods shown: Chat.is_private, is_group, is_channel, get_member, get_admins, get_member_count, ban_member, unban_member,
// restrict_member, leave, send_message; ChatJoinRequest.reply, ban; Bot.get_chat, get_chat_member, ban_chat_member,
// unban_chat_member, restrict_chat_member.
const { Bot, filters } = require("coffeegram");

// BOT_TOKEN is the production bot. Outside production the bot runs on DEV_TOKEN, a second bot (see the README).
const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });
bot.on_error((err) => console.error("handler error:", err.message));

const OWNER_ID = Number(process.env.OWNER_ID);

// Ask Telegram who is an admin: never trust a name or a claim in a message.
const is_admin = async (msg) => {
  if (!msg.from) return false;
  const member = await msg.chat.get_member(msg.from);               // a user id works too: get_member(42)
  return member.status === "creator" || member.status === "administrator";
};

bot.on_message(filters.command("start"), (msg) => {
  if (msg.chat.is_private) return msg.reply("Add me to a group and make me an admin.");
  if (msg.chat.is_group) return msg.reply("Admins: /info, /ban, /unban, /mute, /kick (reply to a message). /admins lists the admins.");
  return undefined;
});

bot.on_message(filters.group.and(filters.command("admins")), async (msg) => {
  const admins = await msg.chat.get_admins();                       // typed ChatMember objects, without bots
  const members = await msg.chat.get_member_count();
  return msg.reply(`${members} members. Admins: ${admins.map((a) => a.user.full_name).join(", ")}`);
});

// The same questions by chat id, with the Bot methods.
bot.on_message(filters.group.and(filters.command("info")), async (msg) => {
  const chat = await bot.get_chat(msg.chat.id);                     // a typed Chat, with the extra fields of getChat
  const me = await bot.get_chat_member(msg.chat.id, bot.id);
  return msg.reply(`${chat.title}: I am ${me.status} here.`);
});

// /ban, /unban and /mute: admins only, used as a reply to a message of the person.
const moderate = (name, done, run) =>
  bot.on_message(filters.group.and(filters.command(name)), async (msg) => {
    if (!(await is_admin(msg))) return msg.reply("Admins only.");
    const target = msg.reply_to_message?.from;
    if (!target) return msg.reply(`Reply to a message of the person with /${name}.`);
    if (await is_admin({ chat: msg.chat, from: target })) return msg.reply("I will not do that to an admin.");
    await run(msg.chat, target);
    return msg.reply(`${target.full_name} ${done}.`);
  });

moderate("ban", "was banned", (chat, user) => chat.ban_member(user, { revoke_messages: true }));
moderate("unban", "was unbanned", (chat, user) => chat.unban_member(user, { only_if_banned: true }));
moderate("mute", "is muted for an hour", (chat, user) =>
  chat.restrict_member(user, { can_send_messages: false }, { until_date: Math.floor(Date.now() / 1000) + 3600 }));

// A kick is a ban that is lifted at once, so the person can come back. Here with the Bot methods and plain ids.
moderate("kick", "was removed", async (chat, user) => {
  await bot.ban_chat_member(chat.id, user.id);
  await bot.unban_chat_member(chat.id, user.id, { only_if_banned: true });
});
moderate("silence", "can only read now", (chat, user) =>
  bot.restrict_chat_member(chat.id, user.id, { can_send_messages: false, can_send_polls: false }));

// Only the owner of the bot can make it leave a chat.
bot.on_message(filters.group.and(filters.command("leave")), async (msg) => {
  if (msg.from?.id !== OWNER_ID) return undefined;
  await msg.chat.send_message("Goodbye 👋");
  return msg.chat.leave();
});

// In a channel (add the bot as an admin) every post arrives as a channel_post, and chat.is_channel is true.
bot.on_channel_post((post) => (post.chat.is_channel ? post.chat.send_message("Nice post 👍") : undefined));

// Join requests (turn on "Approve new members" for the group): talk to the person, then approve or ban.
bot.on_chat_join_request(async (r) => {
  if (r.from.is_bot) return r.ban();
  await r.reply("Welcome! You are being approved right now.");     // allowed for 5 minutes, until the request is handled
  return r.approve();
});

module.exports = bot;
if (require.main === module) bot.poll(() => console.log(`Talk to @${bot.username}`));
