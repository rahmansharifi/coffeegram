# فیلترها

[مرجع API](README.md)

شیء `filters`: همهٔ فیلترهای آماده و نوع‌گذاری آن‌ها.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [Filter](#filter) · [filters](#filters) · [RouteFilter](#routefilter)

## Filter

| متد | توضیح |
| --- | --- |
| `and(other: Filter<any>): Filter<T>` |  |
| `or(other: Filter<any>): Filter<T>` |  |
| `not(other?: Filter<any>): Filter<T>` |  |

## filters

هر فیلتر `.and()`، `.or()` و `.not()` دارد. برای نحوهٔ استفاده [فیلترها](../05-filters.md) را ببینید.

| امضا | توضیح |
| --- | --- |
| `filters.create<T = any>(fn: (obj: T, bot: Bot) => boolean \| Promise<boolean>, name?: string): Filter<T>` | Turn your own predicate into a filter: it gains `.and()`, `.or()`, `.not()` and can go inside `all`, `one` and `none`. May be sync or async; a throw goes to `on_error`. |
| `filters.text: Filter<any>` |  |
| `filters.photo: Filter<any>` |  |
| `filters.video: Filter<any>` |  |
| `filters.document: Filter<any>` |  |
| `filters.audio: Filter<any>` |  |
| `filters.voice: Filter<any>` |  |
| `filters.location: Filter<any>` |  |
| `filters.contact: Filter<any>` |  |
| `filters.private: Filter<any>` |  |
| `filters.group: Filter<any>` |  |
| `filters.channel: Filter<any>` |  |
| `filters.command(names: string \| string[], o?: { case_sensitive?: boolean; }): Filter` |  |
| `filters.regex(re: RegExp): Filter` |  |
| `filters.callback_data(spec: string \| RegExp \| ((data: string) => boolean)): Filter<CallbackQuery>` | Callback data, exactly (a string), by RegExp (named groups land in `params`) or by predicate. Callback data is chosen by the client: treat it as untrusted. Throws for an empty string, a route-like string and any other type. |
| `filters.callback_data.prefix(prefix: string): Filter<CallbackQuery>` | Callback data that starts with the given non-empty text. |
| `filters.callback_data.route(pattern: string): RouteFilter<CallbackQuery>` | An Express-style route (`"order/:id/:action"`): the values land in `q.params`, and the route builds the data with `build`. |
| `filters.user(ids: number \| number[]): Filter` |  |
| `filters.chat(ids: number \| number[]): Filter` |  |
| `filters.all<T = any>(first: Filter<T>, ...rest: Filter<T>[]): Filter<T>` | Matches only when **all** the given filters match (AND), tried in order. Members must be filters (built-in, or made with `create`), not plain functions. |
| `filters.one<T = any>(first: Filter<T>, ...rest: Filter<T>[]): Filter<T>` | Matches when **at least one** of the given filters matches (OR; not necessarily exactly one), tried in order. Members must be filters. |
| `filters.none<T = any>(first: Filter<T>, ...rest: Filter<T>[]): Filter<T>` | Matches when **none** of the given filters matches (NOR): the opposite of `one`. Members must be filters. |
| `filters.inline_query(spec: string \| RegExp \| ((query: string) => boolean)): Filter<InlineQuery>` | The text of an inline query, exactly (a string), by RegExp (captures land in `matches` and `params`) or by predicate. It is chosen by the user: treat it as untrusted. Throws for an empty string (use `inline_query.empty`) and any other type. |
| `filters.inline_query.prefix(prefix: string): Filter<InlineQuery>` | The text starts with the given non-empty text. |
| `filters.inline_query.route(pattern: string): RouteFilter<InlineQuery>` | A pattern of words separated by spaces, with `:name` parameters (one word each): `"photo :tag"`. The whole text must match (spaces around and between the words are ignored), the values land in `q.params`, and `build({ tag: "cats" })` gives `"photo cats"`, what a `switch_inline_query` button needs. |
| `filters.inline_query.empty: Filter<InlineQuery>` | No text, or only spaces: the user has just typed the bot's username. |
| `filters.inline_query.chat_type(...types: InlineChatType[]): Filter<InlineQuery>` | Typed in one of the given kinds of chat. Throws without a type or with an unknown one. Secret chats never match (Telegram does not tell their type). |
| `filters.inline_query.first_page: Filter<InlineQuery>` | The first page of results (no `offset`). |
| `filters.inline_query.next_page: Filter<InlineQuery>` | A later page of results (the `offset` you gave as `next_offset`). |
| `filters.inline_query.location: Filter<InlineQuery>` | The query carries the user's location. |
| `filters.start(spec: string \| RegExp \| ((param: string) => boolean)): Filter<Message>` | The start parameter of a deep link: `https://t.me/your_bot?start=ref-123456789` sends `/start ref-123456789`. A string matches **exactly**; a RegExp (captures in `msg.matches` and `msg.params`) and a predicate work too. Telegram allows only letters, digits, `_` and `-` (up to 64): a message with any other parameter matches none of these filters. The parameter is chosen by whoever made the link: treat it as untrusted. Throws for an empty string (use `start.empty`), a string that could never match and any other type. |
| `filters.start.prefix(prefix: string): Filter<Message>` | The parameter starts with the given non-empty text. |
| `filters.start.route(pattern: string): StartRouteFilter` | A pattern of parts separated by `-`, with `:name` parameters (letters, digits and `_`): `"ref-:id"`. The whole parameter must match; the values land in `msg.params`, `build` gives the parameter and `link` the whole link. |
| `filters.start.empty: Filter<Message>` | A plain `/start`, with no parameter. |
| `filters.start.any: Filter<Message>` | A `/start` with a parameter that could come from a link, whatever it is. |
| `filters.start.link(username: string, param: string, opts?: { group?: boolean; }): string` | The link that opens a bot with a start parameter: `https://t.me/<username>?start=<param>` (`startgroup` with `{ group: true }`). Throws for a bad username or parameter. |
| `filters.reply_to(spec?: string \| RegExp \| ((replied: Message) => boolean \| Promise<boolean>)): Filter` | Matches replies to the bot's own messages; with a string, RegExp or predicate it also checks the replied message's text or caption. |

## RouteFilter

A filter made by a `route()`: it matches a pattern of parts with `:name` parameters, and also builds the text from parameter values.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `readonly pattern` | `string` |  |

| متد | توضیح |
| --- | --- |
| `build(values: Record<string, string \| number \| bigint>): string` | The text for the given values, for example `"order/12/cancel"`. Throws a `TypeError` when a parameter is missing, unknown or has a value that does not fit (for callback data a `/`, for an inline query a space, for a start parameter anything but letters, digits and `_`), and a `RangeError` when the text is longer than Telegram allows (64 bytes of callback data, 256 characters of inline query, 64 characters of start parameter). |
| `and(other: Filter<any>): Filter<T>` |  |
| `or(other: Filter<any>): Filter<T>` |  |
| `not(other?: Filter<any>): Filter<T>` |  |
