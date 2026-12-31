# Coffeegram documentation

**English** | [فارسی](README.fa.md)

The complete guide to [Coffeegram](https://www.npmjs.com/package/coffeegram) 2.0, a framework for Telegram bots in Node.js: from your first bot to production. Everything is in **English and Farsi**, with runnable examples for every method.

## Where to start

| | |
| --- | --- |
| **Learn** | [The guide](docs/en/README.md): 20 pages, from [Introduction](docs/en/01-introduction.md) and [Quick start](docs/en/02-quick-start.md) to [Deployment and security](docs/en/14-deployment-and-security.md) and [Testing](docs/en/19-testing.md). |
| **Look something up** | [The reference](docs/en/reference/README.md): every class, method, filter and type, generated from the TypeScript declarations. |
| **Copy working code** | [Nine example bots](examples/README.md) that call every method, and [a tested bot](examples/testing). |
| **Start a project** | `npm create coffeegram`: 22 templates, JavaScript or TypeScript ([create-coffeegram](docs/en/17-create-coffeegram.md)). |
| **Stuck** | [FAQ and troubleshooting](docs/en/20-faq.md). |

## A bot in six lines

```js
const { Bot, filters } = require("coffeegram");

const bot = new Bot(process.env.BOT_TOKEN, { dev_token: process.env.DEV_TOKEN });

bot.on_message(filters.command("start"), (msg) => msg.reply("Hello ☕"));

module.exports = bot;
```

## What is in this repository

```
docs/
  en/            the guide in English (20 pages and the reference)
  fa/            the guide in Farsi (the same pages, the same structure)
examples/        nine example bots and a tested bot
scripts/
  check-docs.js          links, anchors, code blocks, English/Farsi parity
  generate-reference.js  builds the reference from the TypeScript declarations
  test-examples.js       runs every example against a mocked Bot API
```

## Working on the docs

```sh
npm install                # installs coffeegram and typescript
npm run check              # links, anchors, code blocks, English/Farsi parity (no install needed)
npm run test:examples      # every example runs, and every listed method is called
npm run reference          # regenerates the reference pages from node_modules/coffeegram
```

The checks run on every push through [GitHub Actions](.github/workflows/check.yml). See [CONTRIBUTING.md](CONTRIBUTING.md) for the style, the translation rules and the glossary.

## License

[MIT](LICENSE)
