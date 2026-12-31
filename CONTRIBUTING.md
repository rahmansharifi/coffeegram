# Contributing

Thank you for improving the documentation. **English** comes first, the **فارسی** version is below.

## Rules for every page

1. **Facts come from the code.** Before you write that something works a certain way, run it. The examples are tested (`npm run test:examples`), and the reference is generated (`npm run reference`), so prefer linking to them over repeating signatures by hand.
2. **Code blocks must be valid.** `npm run check` parses every `js`, `json` and `ts` block. Blocks may use top-level `await`. Do not use `...` as a placeholder inside a `js` block; write a real snippet or use a `text` block.
3. **Every page exists in both languages**, with the same file name, the same headings (same levels, same order), and the same code blocks in the same order. `npm run check` enforces it.
4. **Links:** use relative links. In Farsi pages link to the page, not to a heading: Farsi headings can contain invisible characters (the zero-width non-joiner) that make GitHub build another anchor.
5. **Callouts** use GitHub's syntax: `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`.
6. **snake_case** for every Bot API parameter and every Coffeegram method, in prose and in code.
7. **Never document what you did not verify.** If something cannot be tested offline (Vercel, real Telegram), say how it is expected to behave and what the source is (Telegram's documentation).

## Translating

- Translate the prose, the table cells and the headings. **Keep the code identical** to the English page: the code is the same in both languages, including the comments.
- Keep identifiers in English and in code font: `bot.on_message`, `filters.command`, `parse_mode`.
- Use the glossary below, so the same word always means the same thing.

| English | فارسی |
| --- | --- |
| update | آپدیت |
| handler | هندلر |
| filter | فیلتر |
| context | کانتکست |
| group (of handlers) | گروه |
| priority | اولویت |
| webhook | وب‌هوک |
| long polling | لانگ‌پولینگ |
| callback query | کالبک‌کوئری |
| inline mode | حالت اینلاین |
| typed object | شیء تایپ‌شده |
| token | توکن |
| bot | ربات |
| task | تسک |
| broadcast | ارسال همگانی (broadcast) |
| deep link | دیپ‌لینک |
| start parameter | پارامتر start |
| route | روت |
| rate limiting | محدودیت نرخ |
| wait budget | بودجهٔ انتظار |
| instance | اینستنس |
| serverless | سرورلس |
| mock | mock / قلابی |
| fallback | fallback / پاسخ پشتیبان |

## Checks

```sh
npm run check          # no install needed
npm install
npm run test:examples
```

---

# مشارکت

از اینکه مستندات را بهتر می‌کنید ممنونیم. قاعده‌های بالا برای هر دو زبان یکسان است. خلاصهٔ آن‌ها:

1. **واقعیت‌ها از کد می‌آیند.** پیش از نوشتن اینکه چیزی چطور کار می‌کند، اجرایش کنید. مثال‌ها تست می‌شوند (`npm run test:examples`) و مرجع تولید می‌شود (`npm run reference`).
2. **بلوک‌های کد باید معتبر باشند.** `npm run check` هر بلوک `js`، `json` و `ts` را تجزیه می‌کند.
3. **هر صفحه به هر دو زبان وجود دارد**، با همان نام فایل، همان سرفصل‌ها (همان سطح‌ها، همان ترتیب) و همان بلوک‌های کد به همان ترتیب.
4. **لینک‌ها** نسبی باشند. در صفحه‌های فارسی به صفحه لینک بدهید، نه به یک سرفصل: سرفصل‌های فارسی می‌توانند نویسه‌های نامرئی (نیم‌فاصله) داشته باشند که GitHub را وادار به ساخت anchor دیگری می‌کند.
5. **در ترجمه** متن، سلول‌های جدول و سرفصل‌ها را ترجمه کنید و **کد را دقیقاً مثل صفحهٔ انگلیسی نگه دارید**. شناسه‌ها (`bot.on_message`، `parse_mode`) انگلیسی و با فونت کد بمانند. از واژه‌نامهٔ بالا استفاده کنید.
6. **چیزی را که بررسی نکرده‌اید مستند نکنید.**
