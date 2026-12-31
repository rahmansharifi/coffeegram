# فیلترها

<!-- nav -->
[قبلی: هندلرها](04-handlers.md) · [فهرست](README.md) · [بعدی: کانتکست‌ها](06-contexts.md)
<!-- /nav -->

فیلتر تعیین می‌کند یک هندلر اجرا شود یا نه. آن را به‌عنوان آرگومان اول یک متد `on_*` بدهید. هر فیلتر `.and()`، `.or()` و `.not()` دارد و هر فیلتر **بر اساس آپدیتی که با آن کار می‌کند تایپ شده است**.

```js
bot.on_message(filters.private.and(filters.text), (msg) => msg.reply("Private text!"));
```

## فیلترهای آماده

| فیلتر | چه چیزی را تطبیق می‌دهد |
| --- | --- |
| `text`، `photo`، `video`، `document`، `audio`، `voice`، `location`، `contact` | پیام آن محتوا را دارد. |
| `private`، `group` (گروه و سوپرگروه)، `channel` | نوع چت. |
| `command("start")`، `command(["start", "help"])` | یک `/command` برای این ربات، بدون حساسیت به حروف (با `{ case_sensitive: true }` عوض می‌شود). |
| `regex(/^order (\d+)/)` | متن، کپشن، دادهٔ کالبک یا کوئری اینلاین، با RegExp. گروه‌های تطبیق در `matches` و `params` می‌آیند. |
| `reply_to(spec?)` | پاسخ به یکی از پیام‌های خود ربات، با بررسی اختیاری متن پیام پاسخ‌داده‌شده. |
| `user(ids)`، `chat(ids)` | شناسهٔ کاربر فرستنده، شناسهٔ چت (یک عدد یا فهرست). |
| `callback_data(spec)` | دادهٔ کالبک را **دقیقاً** (یک رشته)، با RegExp یا با یک شرط. |
| `callback_data.prefix(text)` | دادهٔ کالبکی که با `text` شروع می‌شود. |
| `callback_data.route(pattern)` | دادهٔ کالبک با یک روت مثل `order/:id/:action`، با مقدارها در `q.params`. روت دادهٔ دکمه را **می‌سازد** هم. |
| `inline_query(spec)` | متن کوئری اینلاین را **دقیقاً** (یک رشته)، با RegExp یا با یک شرط. |
| `inline_query.prefix(text)`، `.route(pattern)`، `.empty`، `.chat_type(...)`، `.first_page`، `.next_page`، `.location` | فیلترهای دیگر کوئری اینلاین ([دکمه‌ها و حالت اینلاین](10-buttons-and-inline.md)). |
| `start(spec)`، `start.prefix(text)`، `start.route(pattern)`، `start.empty`، `start.any`، `start.link(...)` | **پارامتر start** یک دیپ‌لینک مثل `t.me/your_bot?start=ref-123` ([پایین‌تر](05-filters.md)). |
| `create(fn, name?)` | شرط خودتان. |
| `all(...)`، `one(...)`، `none(...)` | ترکیب فیلترها. |

## ترکیب فیلترها

`a.and(b)`، `a.or(b)` و `a.not()` زنجیر می‌شوند. `a.not(b)` یعنی «a و نه b».

```js
const private_text = filters.private.and(filters.text);
const help = filters.command("help").or(filters.command("h"));
const plain_text = filters.text.not(filters.regex(/^\//));      // text that is not a /command
```

برای چند فیلتر هم‌زمان سه تابع هست:

| تابع | وقتی منطبق است که | مثل |
| --- | --- | --- |
| `filters.all(a, b, c)` | **همهٔ** آن‌ها منطبق باشند | `a && b && c` |
| `filters.one(a, b, c)` | **حداقل یکی** منطبق باشد (لازم نیست دقیقاً یکی باشد) | `a \|\| b \|\| c` |
| `filters.none(a, b, c)` | **هیچ‌کدام** منطبق نباشد | `!(a \|\| b \|\| c)` |

```js
bot.on_message(
  filters.all(filters.private, filters.user(123456789), filters.command("start")),
  (msg) => msg.reply("Welcome back"),
);

bot.on_message(filters.one(filters.command("start"), filters.command("help")), (msg) => msg.reply("Hi!"));

bot.on_message(
  filters.all(filters.private, filters.none(filters.command("cancel"), filters.user(666))),
  (msg) => msg.reply("Not a command, and not from user 666"),
);
```

آن‌ها **به ترتیب** امتحان می‌شوند و در اولین جواب قطعی متوقف می‌شوند (`all` در اولین فیلتری که رد می‌شود، `one` و `none` در اولین فیلتری که منطبق است)، پس فیلترهای ارزان را اول بگذارید. هرکدام دست‌کم یک فیلتر می‌خواهد و می‌توان آن‌ها را تو در تو کرد. اعضا باید فیلتر باشند، نه تابع ساده: یک تابع را با `filters.create` بپوشانید.

## فیلترهای خودتان

`filters.create(fn, name?)` شرط شما `(obj, bot) => boolean | Promise<boolean>` را به یک فیلتر کامل تبدیل می‌کند. جواب هم‌زمان هیچ promise‌ای هزینه ندارد و خطای پرتاب‌شده به `on_error` می‌رود و آن هندلر رد می‌شود.

```js
const long_text = filters.create((msg) => (msg.text ?? "").length > 100, "long_text");
bot.on_message(filters.private.and(long_text), (msg) => msg.reply("That is a long one"));

// reading a context synchronously
const step = (...names) => filters.create(() => names.includes(bot.contexts.user?.step), "step");
```

یک تابع ساده `(obj, bot) => boolean` هم تنها یا به‌عنوان آرگومان `.and()` و `.or()` کار می‌کند، اما نمی‌تواند داخل `all`، `one` یا `none` برود.

## گروه‌های تطبیق Regex

گروه‌های تطبیق در هندلر `obj.matches` هستند و **گروه‌های نام‌دار** (`(?<id>\d+)`) `obj.params` (همیشه یک شیء، وقتی چیزی نباشد خالی). هر دو برای هندلری که اجرا می‌شود تنظیم می‌شوند و برای هندلر بعدی همان آپدیت پاک می‌شوند.

```js
bot.on_message(filters.regex(/^order (?<id>\d+)$/), (msg) => msg.reply(`Order ${msg.params.id}`));
```

## دادهٔ کالبک

دادهٔ یک دکمه چیزی است که هندلر شما تطبیق می‌دهد. سه فیلتر، هرکدام با یک معنی:

```js
filters.callback_data("settings")                  // exactly "settings" (not "settings2", not "settings/open")
filters.callback_data.prefix("buy:")               // starts with "buy:": "buy:7", "buy:tea"
filters.callback_data.route("order/:id/:action")   // "order/12/cancel" -> q.params = { id: "12", action: "cancel" }
```

RegExp (`callback_data(/^page-\d+$/)` با گروه‌های نام‌دار در `q.params`) و شرط (`callback_data((data) => data.length < 10)`) هم کار می‌کنند. در یک روت، بخش `:name` یک پارامتر است (یک بخش کامل، هر چیزی جز `/`) و **کل داده باید تطبیق کند**.

اشتباه‌ها هنگام **ساخت** فیلتر گرفته می‌شوند، نه با هر آپدیت: رشتهٔ خالی، رشته‌ای که شبیه روت است (`callback_data("order/:id")` می‌گوید از `.route()` استفاده کنید)، نام پارامتر تکراری و هر نوع دیگر `TypeError` می‌دهند.

### روت‌ها دادهٔ دکمه را هم می‌سازند

از یک روت هم برای دکمه و هم برای هندلر استفاده کنید تا از هم دور نشوند:

```js
const order = filters.callback_data.route("order/:id/:action");

bot.on_callback_query(order, async (q) => {
  await q.answer(`${q.params.action} order ${q.params.id}`);
});

await bot.send_message(chat_id, "Order 12", {
  reply_markup: { inline_keyboard: [[{ text: "Cancel", callback_data: order.build({ id: 12, action: "cancel" }) }]] },
});   // the button carries "order/12/cancel"
```

`order.build(values)` رشته یا عدد می‌گیرد و وقتی پارامتری کم باشد، ناشناخته باشد یا `/` داشته باشد خطا می‌دهد، و وقتی داده از حد تلگرام یعنی **64 بایت** (به بایت، نه نویسه) بلندتر باشد.

> [!WARNING]
> **دادهٔ کالبک ورودی غیرقابل‌اعتماد است.** دادهٔ یک دکمه را کلاینت انتخاب می‌کند و یک کلاینت دست‌کاری‌شده می‌تواند هر چیزی بفرستد، پس `q.params` رشته‌های ساده از کاربرند. آن‌ها را اعتبارسنجی کنید (`Number.isInteger(Number(q.params.id))`) و بررسی کنید `q.from` اجازهٔ کاری را که داده می‌خواهد دارد (مثلاً اینکه سفارش مال خودش است).

### هر کالبک‌کوئری را جواب بدهید

تلگرام تا وقتی ربات جواب ندهد چرخش بارگذاری دکمه را نگه می‌دارد و **کتابخانه هرگز خودش جواب نمی‌دهد**. دکمه‌های یک دیپلوی قدیمی که هیچ هندلری با دادهٔ آن‌ها منطبق نیست تا ابد می‌چرخند، پس یک fallback اضافه کنید: هندلری با اولویت بسیار پایین، **در همان گروه** بقیه:

```js
bot.on_callback_query((q) => q.answer("This button is outdated"), { priority: -100 });
```

`on_callback_query` همیشه فیلتر می‌گیرد: رشتهٔ ساده یا RegExp رد می‌شود، پس بنویسید `filters.callback_data("buy:")`.

## یک خانواده: دادهٔ کالبک، کوئری اینلاین و پارامتر start

سه فیلتر یک تکه متن را می‌خوانند که **کس دیگری انتخاب کرده**: دادهٔ یک دکمه (`callback_data`)، متنی که در حالت اینلاین بعد از نام ربات تایپ می‌شود (`inline_query`) و پارامتر یک دیپ‌لینک (`start`). آن‌ها طوری ساخته شده‌اند که یک‌جور کار کنند، پس یک بار یاد می‌گیرید:

| شکل | معنی |
| --- | --- |
| `family("text")` | متن **دقیقاً** `text` است. |
| `family(/regex/)` | متن تطبیق می‌کند؛ گروه‌ها در `matches` و گروه‌های نام‌دار در `params` می‌آیند. |
| `family((text) => boolean)` | شرط شما متن را می‌گیرد. |
| `family.prefix("text")` | متن با `text` **شروع می‌شود**. |
| `family.route("pattern")` | الگویی از بخش‌ها با پارامترهای `:name`. **کل** متن باید تطبیق کند، مقدارها در `params` می‌آیند و روت متن را با `build(values)` **می‌سازد**. |

تفاوت‌ها:

| | `callback_data` | `inline_query` | `start` |
| --- | --- | --- | --- |
| متن | دادهٔ دکمهٔ لمس‌شده | آنچه کاربر بعد از `@your_bot` تایپ کرده | پارامتر `/start <parameter>` |
| بخش‌های روت با این جدا می‌شوند | `/` | فاصله | `-` |
| مقدار پارامتر می‌تواند داشته باشد | هر چیزی جز `/` | هر چیزی جز فاصله | حرف، رقم و `_` |
| روت نمونه | `order/:id/:action` | `photo :tag` | `ref-:id` |
| متن ساخته‌شده | `order/12/cancel` | `photo cats` | `ref-123456789` |
| حداکثر مجاز تلگرام | 64 **بایت** | 256 نویسه | 64 نویسه |
| متن به کجا می‌رود | `callback_data` یک دکمه | `switch_inline_query` یک دکمه | `?start=` یک لینک |
| نوع هندلر | `on_callback_query` | `on_inline_query` | `on_message` |

اشتباه‌ها هنگام **ساخت** فیلتر و برای هر سه یکسان گرفته می‌شوند: رشتهٔ خالی، رشته‌ای که شبیه روت است (پیام می‌گوید از `.route()` استفاده کنید)، `prefix` خالی، نام پارامتر تکراری و هر نوع دیگر `TypeError` می‌دهند. `build()` برای مقدار گم‌شده، ناشناخته یا نامناسب `TypeError` می‌دهد و برای متنی که از حد بلندتر است `RangeError`.

> [!WARNING]
> هر سه متن **ورودی غیرقابل‌اعتماد** هستند: دادهٔ دکمه را کلاینت انتخاب می‌کند، کوئری اینلاین را کاربر و پارامتر start را کسی که لینک را ساخته (یا با دست تایپ کرده). هر مقدار را اعتبارسنجی کنید و هرگز به شناسه‌ای داخل آن‌ها اعتماد نکنید.

## پارامترهای start (دیپ‌لینک)

لینکی مثل `https://t.me/your_bot?start=ref-123456789` ربات را باز می‌کند و `/start ref-123456789` را برایش می‌فرستد. با `?startgroup=` کاربر گروهی را برای افزودن ربات انتخاب می‌کند و پارامتر آنجا به‌شکل `/start@your_bot ref-123456789` می‌رسد. دیپ‌لینک‌ها راه ساخت رفرال، کد تخفیف، دکمهٔ «ادامه در ربات» از یک وب‌سایت و لینک برای هر آیتم هستند.

فیلترهای `start` پارامتر را تطبیق می‌دهند:

| فیلتر | چه چیزی را تطبیق می‌دهد |
| --- | --- |
| `start("welcome")` | پارامتر **دقیقاً** `welcome` است. RegExp (`start(/^ref-(?<id>\d+)$/)`) و شرط هم کار می‌کنند. |
| `start.prefix("promo-")` | پارامتر با `promo-` شروع می‌شود. |
| `start.route("ref-:id")` | یک روت: بخش‌ها با `-` جدا می‌شوند؛ `msg.params.id` مقدار را دارد. |
| `start.empty` | یک `/start` ساده: کاربر ربات را بدون لینک باز کرده است. |
| `start.any` | یک `/start` با پارامتری که می‌تواند از یک لینک بیاید، هر چه باشد. |
| `start.link(username, param, { group })` | خود لینک، نه یک فیلتر. |

```js
const ref = filters.start.route("ref-:id");

bot.on_message(ref, (msg) => msg.reply(`Welcome! You were invited by ${msg.params.id}.`));
bot.on_message(filters.start.prefix("promo-"), (msg) => msg.reply(`Promo ${msg.start_param.slice(6)} noted.`));
bot.on_message(filters.start("help"), (msg) => msg.reply("Here is the help you asked for in the link."));

// a /start with a parameter that no handler above knows, and a plain /start
bot.on_message(filters.start.any, (msg) => msg.reply("Sorry, I do not know that link."), { priority: -1 });
bot.on_message(filters.start.empty, (msg) => msg.reply("Hello! Your own invite link:\n" + ref.link(bot.username, { id: msg.from.id })));
```

### ساختن لینک‌ها

یک روت هر دو نیمهٔ لینک را می‌سازد، پس جایی که آن را می‌سازد و هندلری که می‌خواندش نمی‌توانند از هم دور شوند:

```js
ref.build({ id: 123456789 });                              // "ref-123456789"
ref.link("your_bot", { id: 123456789 });                   // "https://t.me/your_bot?start=ref-123456789"
ref.link("@your_bot", { id: 1 }, { group: true });         // "https://t.me/your_bot?startgroup=ref-1"
filters.start.link("your_bot", "welcome");                 // "https://t.me/your_bot?start=welcome"
```

از آن‌ها برای دکمهٔ اشتراک یک پست، یک QR code یا پیام به یک دوست استفاده کنید. `build` و `link` وقتی مقداری جا نیفتد (مثلاً `-` یا فاصله داخل یک مقدار: `-` جداکننده است) یا پارامتر بلندتر از 64 نویسه شود خطا می‌دهند.

### یک پارامتر start چه می‌تواند باشد

تلگرام فقط **حرف، رقم، `_` و `-`، تا 64 نویسه** را اجازه می‌دهد. این پیامدهایی دارد که فیلترها خودشان اعمال می‌کنند:

- پیامی با هر پارامتر دیگر (`/start hello world`، `/start a!b`، 65 نویسه) با **هیچ** فیلتر `start` منطبق نمی‌شود، حتی `start.empty` یا `start.any`. هیچ لینکی نمی‌توانسته آن را بسازد: کسی با دست تایپ کرده است. متن تایپ‌شده را با `filters.command("start")` و `msg.command_args` مدیریت کنید.
- بخش‌های ثابت یک روت از حرف، رقم و `_` استفاده می‌کنند، چون `-` جداکننده است. `start.route("ref-:id")` درست است؛ `start.route("ref:id")` خطا می‌دهد.
- رشتهٔ دقیقی که هرگز نمی‌تواند تطبیق کند (`start("a b")` یا 65 نویسه) هنگام ساخت فیلتر خطا می‌دهد.
- `msg.start_param` پارامتر را بدون هیچ فیلتری می‌دهد، یا `null`. دستور بدون حساسیت به حروف است (`/START x` کار می‌کند) و دستور برای ربات دیگر (`/start@other_bot x`) مال شما نیست.

> [!WARNING]
> **هرگز به شناسهٔ داخل پارامتر start اعتماد نکنید.** `ref-123` فقط می‌گوید لینک چه ادعایی دارد و هر کسی می‌تواند لینکی با هر عدد بسازد. آن را راهنما بگیرید (اگر آن کاربر وجود دارد و همان نفر نیست به معرف اعتبار بدهید)، هرگز مدرک.

دستورهای رایج:

```js
// a referral that credits once, and not yourself
bot.on_message(ref, async (msg) => {
  const referrer = Number(msg.params.id);
  if (referrer === msg.from.id) return msg.reply("That is your own link 🙂");
  const first_time = await db.add_user_if_new(msg.from.id, { invited_by: referrer });
  return msg.reply(first_time ? `Welcome! ${referrer} will be happy.` : "Welcome back!");
});

// a link per item: the website shows "Open in Telegram"
bot.on_message(filters.start.route("item-:sku"), async (msg) => {
  const item = await db.find_item(msg.params.sku);
  return item ? msg.reply_photo(item.photo, { caption: item.title }) : msg.reply("That item is gone.");
});
```

## کوئری‌های اینلاین

کوئری اینلاین چیزی است که کاربر بعد از نام کاربری ربات (`@your_bot photo cats`) در هر چتی تایپ می‌کند. ابتدا حالت اینلاین را در @BotFather روشن کنید (`/setinline`؛ برای مکان `/setinlinegeo`).

| فیلتر | چه چیزی را تطبیق می‌دهد |
| --- | --- |
| `inline_query("help")` | متن **دقیقاً** `help` است. RegExp (`inline_query(/^photo (?<tag>\w+)$/)`، گروه‌های نام‌دار در `q.params`) و شرط هم کار می‌کنند. |
| `inline_query.prefix("photo ")` | متن با `photo ` شروع می‌شود. بقیه `q.query.slice(6)` است. |
| `inline_query.route("photo :tag")` | یک روت: بخش‌ها با فاصله جدا می‌شوند، بخش‌های `:name` پارامترند (هرکدام یک کلمه)، کل متن باید تطبیق کند و فاصله‌های اضافه دور و بین کلمه‌ها نادیده گرفته می‌شوند. مقدارها در `q.params` می‌آیند. |
| `inline_query.empty` | بدون متن، یا فقط فاصله: کاربر همین الان نام کاربری ربات را تایپ کرده. پیشنهادها را نشان دهید. |
| `inline_query.chat_type("group", "supergroup")` | در یکی از این چت‌ها تایپ شده: `sender` (چت خصوصی با کاربر که ربات عضوش نیست)، `private`، `group`، `supergroup` یا `channel`. تلگرام برای چت سکرت چیزی نمی‌گوید، پس آن‌ها هرگز تطبیق نمی‌کنند. |
| `inline_query.first_page` | صفحهٔ اول نتیجه‌ها: کوئری بدون `offset` آمده است. |
| `inline_query.next_page` | صفحهٔ بعدی: کوئری با `offset`ی آمده که شما به‌عنوان `next_offset` برگردانده بودید. |
| `inline_query.location` | کوئری مکان کاربر را دارد. |

مثل بقیهٔ [خانواده](05-filters.md)، اشتباه‌ها هنگام ساخت گرفته می‌شوند: رشتهٔ خالی (از `.empty` استفاده کنید)، رشته‌ای که شبیه روت است (از `.route()` استفاده کنید)، `prefix` خالی، نوع چت ناشناخته و هر نوع دیگر `TypeError` می‌دهند.

یک روت متن را **می‌سازد** هم، که همان چیزی است که دکمهٔ `switch_inline_query` لازم دارد: دکمه و هندلر یک تعریف را به اشتراک می‌گذارند.

```js
const photo = filters.inline_query.route("photo :tag");          // one word after "photo"

bot.on_inline_query(photo, (q) =>
  q.answer([{ type: "article", id: "1", title: q.params.tag, input_message_content: { message_text: q.params.tag } }]));

await bot.send_message(chat_id, "Look for photos:", {
  reply_markup: { inline_keyboard: [[{ text: "Cats", switch_inline_query_current_chat: photo.build({ tag: "cats" }) }]] },   // "photo cats"
});
```

`photo.build({ tag: "two words" })` خطا می‌دهد: مقدار فاصله ندارد. متنی بلندتر از 256 نویسه‌ای که تلگرام اجازه می‌دهد `RangeError` می‌دهد.

> [!WARNING]
> متن را کاربر تایپ می‌کند. اگر آن را در پیامی با `parse_mode` تکرار می‌کنید، escape کنید ([قالب‌بندی](09-formatting.md)).

## پاسخ به ربات

`filters.reply_to(spec)` پاسخ به پیام‌های **خود ربات** را تطبیق می‌دهد و می‌تواند متن یا کپشن پیام پاسخ‌داده‌شده را با یک رشته (دقیقاً)، RegExp یا شرط بررسی کند. همراه با `force_reply` یک جریان پرسش‌وپاسخ می‌سازد که به ذخیره‌سازی نیاز ندارد:

```js
await bot.send_message(chat_id, "What is your name?", { reply_markup: { force_reply: true } });

bot.on_message(filters.reply_to(/^What is your name/), (msg) => msg.reply(`Nice to meet you, ${msg.text}!`));
```

## تایپ‌گذاری

فیلترها بر اساس آپدیتی که با آن کار می‌کنند تایپ شده‌اند: فیلترهای `callback_data` فقط به `on_callback_query` می‌خورند، فیلترهای `inline_query` فقط به `on_inline_query`، و فیلترهای `start` و `filters.create<Message>(...)` فقط به هندلرهای پیام. فیلتر برای نوع اشتباه آپدیت یک **خطای کامپایل** است ([TypeScript](16-typescript.md)).

## خطاهایی که ممکن است ببینید

| پیام | علت |
| --- | --- |
| `callback_data("order/:id") matches that exact text` (و همین برای `inline_query("photo :tag")` و `start("ref-:id")`) | رشته یک تطبیق دقیق است. برای روت از `.route()` و برای پیشوند از `.prefix()` استفاده کنید. |
| `start("a b") could never match` | پارامتر start فقط حرف، رقم، `_` و `-` دارد، تا 64 نویسه. |
| `filters.all() expects one or more filters` | `all`، `one` و `none` دست‌کم یک فیلتر می‌خواهند و هر عضو باید فیلتر باشد: یک تابع را با `filters.create(fn)` بپوشانید. |
| `inline_query.chat_type() expects one or more of: ...` | نوع چت غلط نوشته شده: `sender`، `private`، `group`، `supergroup` یا `channel` است. |

## بعدی

[کانتکست‌ها](06-contexts.md): بارگذاری کاربر فعلی پیش از اجرای هر فیلتر.
