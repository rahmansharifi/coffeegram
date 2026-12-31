# Coffeegram documentation

**English** | [فارسی](../fa/README.md)

Everything about Coffeegram 2.0, from your first bot to production, in the order you will need it.

## Start here

| Page | What you learn |
| --- | --- |
| [1. Introduction](01-introduction.md) | What Coffeegram is, what it does and does not do, the vocabulary |
| [2. Quick start](02-quick-start.md) | Two bots, a first bot, deploy, register the webhook |
| [3. How it works](03-how-it-works.md) | The life of an update, webhook and polling, state, bot options |

## Writing the bot

| Page | What you learn |
| --- | --- |
| [4. Handlers](04-handlers.md) | Every update kind, groups and priorities, steering, commands, errors |
| [5. Filters](05-filters.md) | The built-ins, combining, your own, callback data and inline queries |
| [6. Contexts](06-contexts.md) | Loading the user before any filter runs, conversations, gates |
| [7. Sending](07-sending.md) | Every send method, files, options, long texts, broadcast, rate limiting |
| [8. Typed objects](08-typed-objects.md) | `Message`, `CallbackQuery`, `InlineQuery`, `User`, `Chat`... and their shortcuts |
| [9. Formatting](09-formatting.md) | Parse modes, escaping, `html()` and `markdown()` |

## Building features

| Page | What you learn |
| --- | --- |
| [10. Buttons and inline mode](10-buttons-and-inline.md) | Keyboards, callback routes, menus, inline results, paging |
| [11. Groups and members](11-groups-and-members.md) | Admins, moderation, join requests, reactions, channels |
| [12. Payments and Mini Apps](12-payments-and-mini-apps.md) | Stars, provider payments, shipping, Mini Apps, business |
| [13. Tasks and broadcast](13-tasks-and-broadcast.md) | Schedulers, reminders, sending to thousands |

## Going live

| Page | What you learn |
| --- | --- |
| [14. Deployment and security](14-deployment-and-security.md) | Vercel, other hosts, the two-bot workflow, a security checklist |
| [15. Errors and limits](15-errors-and-limits.md) | `TelegramError`, codes, rate limiting, limits, debugging |
| [16. TypeScript](16-typescript.md) | Setup, typed filters, narrowing, result types |

## Tools and practice

| Page | What you learn |
| --- | --- |
| [17. create-coffeegram](17-create-coffeegram.md) | The scaffolder and its 22 templates |
| [18. Examples](18-examples.md) | Nine bots that use every method |
| [19. Testing](19-testing.md) | Test a bot without Telegram |
| [20. FAQ and troubleshooting](20-faq.md) | Short answers and error messages |

## Reference

The [reference](reference/README.md) lists every class, method, filter and type, **generated from the TypeScript declarations**, so it always matches the code.

## Reading order

New to Coffeegram: pages 1, 2, 3, 4, 5, then whatever your bot needs. Coming from a bot that already works: 3, 4, 14, 15.
