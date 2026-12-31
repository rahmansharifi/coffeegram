# Tasks and broadcast

<!-- nav -->
[← Previous: Payments and Mini Apps](12-payments-and-mini-apps.md) · [Contents](README.md) · [Next: Deployment and security →](14-deployment-and-security.md)
<!-- /nav -->

Not everything starts with a user. A morning message, a reminder that is due, a nightly cleanup: these are **tasks**. A task is a named function of yours that a scheduler triggers by calling a URL of your app.

> [!IMPORTANT]
> **Nothing runs on its own.** `bot.task` only registers your code. You must also set up something that **calls the route**, or the task never runs: Vercel Cron, an external cron service, GitHub Actions, or your server's crontab.

## Registering a task

```js
const bot = new Bot(process.env.BOT_TOKEN, {
  dev_token: process.env.DEV_TOKEN,
  cron_secret: process.env.CRON_SECRET,          // optional, but strongly recommended
});

bot.task("daily-ping", async ({ task_id, params }) => {
  await bot.send_message(params.chat_id, "Good morning ☕");
});
```

The handler gets one argument, `{ task_id, params }`. Use the `bot` from your own scope.

## Calling it

The route is `/tasks/<task_id>` (letters, digits, `_` and `-`), with `GET` or `POST`. Query-string values and a JSON body are merged into `params`, and **the body wins**.

```sh
curl -fsS -X POST "https://your-app.vercel.app/tasks/daily-ping?chat_id=123" \
  -H "Authorization: Bearer $CRON_SECRET"
```

| Behavior | |
| --- | --- |
| `200` | The task finished. |
| `500` | The task threw. The error goes to `on_error` with `{ task_id, params }` as the update. |
| `401` | A `cron_secret` is set and the `Authorization: Bearer ...` header is missing or wrong. |
| `404` | Unknown task id. With a secret set, the secret is checked **first**, so a caller without it learns nothing about which ids exist. |

A task runs **to completion before the answer**, with the same 20-second wait budget as an update, and counts against your function's time limit. `bot.contexts` is empty in a task (there is no update).

> [!WARNING]
> **Authorization is optional, and without a secret anyone who knows the URL can run your tasks.** Set `cron_secret` whenever you have task routes.

## Scheduling options

### Vercel Cron

Add a `crons` entry to `vercel.json`. If the project has a `CRON_SECRET` environment variable, Vercel sends it as `Authorization: Bearer ...`, which is exactly what `cron_secret` checks:

```json
{ "crons": [{ "path": "/tasks/daily-ping?chat_id=123", "schedule": "0 9 * * *" }] }
```

Schedules are in **UTC**, and Vercel's free plan may limit cron jobs to daily runs (check their current limits).

### GitHub Actions

Good for a schedule more frequent than your plan allows:

```yaml
name: ping
on:
  schedule:
    - cron: "*/10 * * * *"
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "https://your-app.vercel.app/tasks/process-due" -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

### Your own server

```sh
0 9 * * *  curl -fsS -X POST "https://your-app.vercel.app/tasks/daily-ping?chat_id=123" -H "Authorization: Bearer $CRON_SECRET"
```

## Patterns

### Subscribers and a daily message

```js
bot.on_message(filters.command("subscribe"), async (msg) => {
  await db.add_subscriber(msg.chat.id);
  return msg.reply("Subscribed ☕ You will hear from me every morning.");
});

bot.task("daily-digest", async ({ params }) => {
  // parameters come from the URL or the body of the call: check them
  const text = typeof params.text === "string" && params.text ? params.text.slice(0, 500) : "☕ Good morning!";
  const result = await bot.broadcast(await db.list_subscribers(), (chat_id) => bot.send_message(chat_id, text), { per_second: 20 });

  // 403 means the person blocked the bot: stop sending to them
  for (const failure of result.failed) {
    if (failure.error.code === 403) await db.remove_subscriber(Number(failure.chat_id));
  }
  console.log(`daily-digest: sent ${result.sent}, failed ${result.failed.length}`);
});
```

### Reminders: poll for what is due

There is no "run this once at 17:03" in the Bot API. The reliable pattern is: **store the due time, and have a frequent task send what is due**.

```js
bot.on_message(filters.command("remind"), async (msg) => {
  const minutes = Number(msg.args[0]);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return msg.reply("Usage: /remind <minutes> <text>");
  await db.add_reminder({ chat_id: msg.chat.id, due: Date.now() + minutes * 60000, text: msg.args.slice(1).join(" ") });
  return msg.reply(`I will remind you in ${minutes} minutes.`);
});

bot.task("process-due", async () => {
  for (const reminder of await db.take_due_reminders(Date.now())) {     // takes AND marks them done
    await bot.send_message(reminder.chat_id, `⏰ ${reminder.text}`);
  }
});
```

Call `process-due` every minute (GitHub Actions or an external scheduler), and make `take_due_reminders` atomic so two overlapping runs never send twice.

### Cleanup

```js
bot.task("nightly", async () => {
  await db.delete_old_sessions(Date.now() - 30 * 24 * 3600 * 1000);
});
```

## Broadcast

`bot.broadcast(chat_ids, fn)` runs `fn(chat_id)` for every id, **starting at most `per_second` calls a second** (default 25; Telegram allows about 30 across all chats), and collects failures instead of throwing:

```js
const { sent, failed } = await bot.broadcast(chat_ids, (id) => bot.send_message(id, "News!"), { per_second: 20 });

for (const { chat_id, error } of failed) {
  console.log(chat_id, error.code, error.description);     // 403 blocked, 400 chat not found, ...
}
```

- It adapts to `429`: Telegram asks it to wait, it waits, **halves its speed**, tries that chat again (up to 3 tries), then speeds up again.
- It waits until every chat is done. 10,000 chats at 25 a second take 400 seconds: **split long lists** across several runs (for example 5,000 ids per task call, tracking where you stopped).
- `per_second` must be above 0 (otherwise a `RangeError`).
- Broadcasting a *photo* or *anything else* is the same: your `fn` does the sending.

### Splitting a long list

```js
bot.task("announce", async ({ params }) => {
  const offset = Number(params.offset ?? 0);
  const batch = (await db.list_users()).slice(offset, offset + 5000);
  const { failed } = await bot.broadcast(batch, (id) => bot.send_message(id, "Big news ☕"), { per_second: 25 });
  for (const f of failed) if (f.error.code === 403) await db.remove_user(Number(f.chat_id));
  // call the task again with offset+5000 until the list is done
  if (batch.length === 5000) await fetch(`${process.env.SELF_URL}/tasks/announce?offset=${offset + 5000}`, {
    method: "POST", headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
});
```

## Next

[Deployment and security](14-deployment-and-security.md).
