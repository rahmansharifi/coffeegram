# Bot

[مرجع API](README.md)

کلاس `Bot`: هندلرها، ارسال، وب‌هوک، تسک‌ها و گزینه‌ها.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [Bot](#bot) · [BotFullInfo](#botfullinfo) · [BotOptions](#botoptions) · [HandlerOptions](#handleroptions) · [PollOptions](#polloptions) · [SendOptions](#sendoptions) · [Target](#target)

## Bot

همهٔ متدهای `on_*` زیر *هندلرها* آمده‌اند؛ راهنما توضیح می‌دهد [هرکدام چه آپدیتی می‌گیرند](../04-handlers.md).

### ویژگی‌ها

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `readonly id` | `number \| null` | The bot's own user id (the number before the colon in the token), or null. |
| `readonly secret_token` | `string \| null` |  |
| `readonly cron_secret` | `string \| null` |  |
| `username` | `string \| null` | The bot's getMe data: from the constructor options or `get_me()`; `null` while not known. |
| `first_name` | `string \| null` |  |
| `active_usernames` | `string[] \| null` |  |
| `inline_query_placeholder` | `string \| null` |  |
| `can_join_groups` | `boolean \| null` |  |
| `can_read_all_group_messages` | `boolean \| null` |  |
| `supports_guest_queries` | `boolean \| null` |  |
| `supports_inline_queries` | `boolean \| null` |  |
| `needs_inline_query_location` | `boolean \| null` |  |
| `can_connect_to_business` | `boolean \| null` |  |
| `has_main_web_app` | `boolean \| null` |  |
| `has_topics_enabled` | `boolean \| null` |  |
| `allows_users_to_create_topics` | `boolean \| null` |  |
| `has_topic_sidebar` | `boolean \| null` |  |
| `can_manage_bots` | `boolean \| null` |  |
| `supports_join_request_queries` | `boolean \| null` |  |
| `readonly contexts` | `Record<string, any>` | The loaded contexts of the update being handled, by id; `undefined` for an unknown id or outside a typed update. Frozen. |

### هندلرها

| متد | توضیح |
| --- | --- |
| `on_error(fn: (err: Error, update: unknown, bot: Bot) => void \| Promise<void>): Bot` |  |
| `on_message(handler: (m: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_message(filter: Filter<Message>, handler: (m: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_edited_message(handler: (m: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_edited_message(filter: Filter<Message>, handler: (m: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_channel_post(handler: (m: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_channel_post(filter: Filter<Message>, handler: (m: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_callback_query(handler: (q: CallbackQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_callback_query(filter: Filter<CallbackQuery>, handler: (q: CallbackQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_inline_query(handler: (q: InlineQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_inline_query(filter: Filter<InlineQuery>, handler: (q: InlineQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chosen_inline_result(handler: (r: ChosenInlineResult, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chosen_inline_result(filter: Filter<ChosenInlineResult>, handler: (r: ChosenInlineResult, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chat_member_updated(handler: (u: ChatMemberUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chat_member_updated(filter: Filter<ChatMemberUpdated>, handler: (u: ChatMemberUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chat_join_request(handler: (u: ChatJoinRequest, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chat_join_request(filter: Filter<ChatJoinRequest>, handler: (u: ChatJoinRequest, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_message_reaction(handler: (u: MessageReactionUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_message_reaction(filter: Filter<MessageReactionUpdated>, handler: (u: MessageReactionUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_message_reaction_count(handler: (u: MessageReactionCountUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_message_reaction_count(filter: Filter<MessageReactionCountUpdated>, handler: (u: MessageReactionCountUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_shipping_query(handler: (u: ShippingQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_shipping_query(filter: Filter<ShippingQuery>, handler: (u: ShippingQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_pre_checkout_query(handler: (u: PreCheckoutQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_pre_checkout_query(filter: Filter<PreCheckoutQuery>, handler: (u: PreCheckoutQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_poll(handler: (u: Poll, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_poll(filter: Filter<Poll>, handler: (u: Poll, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_poll_answer(handler: (u: PollAnswer, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_poll_answer(filter: Filter<PollAnswer>, handler: (u: PollAnswer, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chat_boost(handler: (u: ChatBoostUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_chat_boost(filter: Filter<ChatBoostUpdated>, handler: (u: ChatBoostUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_removed_chat_boost(handler: (u: ChatBoostRemoved, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_removed_chat_boost(filter: Filter<ChatBoostRemoved>, handler: (u: ChatBoostRemoved, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_business_connection(handler: (u: BusinessConnection, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_business_connection(filter: Filter<BusinessConnection>, handler: (u: BusinessConnection, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_business_message(handler: (u: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_business_message(filter: Filter<Message>, handler: (u: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_edited_business_message(handler: (u: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_edited_business_message(filter: Filter<Message>, handler: (u: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_deleted_business_messages(handler: (u: BusinessMessagesDeleted, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_deleted_business_messages(filter: Filter<BusinessMessagesDeleted>, handler: (u: BusinessMessagesDeleted, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_guest_message(handler: (u: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_guest_message(filter: Filter<Message>, handler: (u: Message, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_widget_query(handler: (u: WidgetQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_widget_query(filter: Filter<WidgetQuery>, handler: (u: WidgetQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_shared_widget_query(handler: (u: SharedWidgetQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_shared_widget_query(filter: Filter<SharedWidgetQuery>, handler: (u: SharedWidgetQuery, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_purchased_paid_media(handler: (u: PaidMediaPurchased, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_purchased_paid_media(filter: Filter<PaidMediaPurchased>, handler: (u: PaidMediaPurchased, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_managed_bot(handler: (u: ManagedBotUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_managed_bot(filter: Filter<ManagedBotUpdated>, handler: (u: ManagedBotUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_subscription(handler: (u: BotSubscriptionUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_subscription(filter: Filter<BotSubscriptionUpdated>, handler: (u: BotSubscriptionUpdated, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_stopped_message_generation(handler: (u: MessageGenerationStopped, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_stopped_message_generation(filter: Filter<MessageGenerationStopped>, handler: (u: MessageGenerationStopped, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_raw_update(handler: (raw: any, bot: Bot) => any, o?: HandlerOptions): Bot` |  |
| `on_raw_update(filter: Filter<any>, handler: (raw: any, bot: Bot) => any, o?: HandlerOptions): Bot` |  |

### ارسال

| متد | توضیح |
| --- | --- |
| `send_message(chat_id: number \| string, text: string, opts?: SendOptions): Promise<Message>` |  |
| `send_long_message(chat_id: number \| string, text: string, opts?: object & { max_length?: number; }): Promise<Message[]>` | Send a text over 4,096 characters as several messages (split as is: with a parse_mode you must keep every chunk valid). `max_length` is an option. |
| `send_photo(chat_id: number \| string, photo: string \| Photo, opts?: SendOptions): Promise<Message>` |  |
| `send_video(chat_id: number \| string, video: string \| Video, opts?: SendOptions): Promise<Message>` |  |
| `send_location(chat_id: number \| string, latitude: number, longitude: number, opts?: SendOptions): Promise<Message>` |  |
| `send_poll(chat_id: number \| string, question: string, options: Array<string \| { text: string; [key: string]: any; }>, opts?: SendOptions): Promise<Message>` | Send a poll or a quiz. Options are strings or Bot API `InputPollOption` objects. |
| `send_dice(chat_id: number \| string, emoji?: string, opts?: SendOptions): Promise<Message>` | Send an animated dice: one of 🎲 🎯 🏀 ⚽ 🎳 🎰 (default 🎲). |
| `send_contact(chat_id: number \| string, phone_number: string, first_name: string, opts?: SendOptions): Promise<Message>` |  |
| `send_venue(chat_id: number \| string, latitude: number, longitude: number, title: string, address: string, opts?: SendOptions): Promise<Message>` |  |
| `send_video_note(chat_id: number \| string, video_note: string \| Media, opts?: SendOptions): Promise<Message>` | Send a round video message (by `file_id`). |
| `answer_callback_query(id: string, opts?: object): Promise<boolean>` |  |
| `answer_inline_query(inline_query_id: string, results: object[], opts?: object): Promise<boolean>` |  |
| `send_document(chat_id: number \| string, document: string \| Media, opts?: object): Promise<Message>` |  |
| `send_audio(chat_id: number \| string, audio: string \| Media, opts?: object): Promise<Message>` |  |
| `send_voice(chat_id: number \| string, voice: string \| Media, opts?: object): Promise<Message>` |  |
| `send_animation(chat_id: number \| string, animation: string \| Media, opts?: object): Promise<Message>` |  |
| `send_sticker(chat_id: number \| string, sticker: string \| Media, opts?: object): Promise<Message>` |  |
| `send_chat_action(chat_id: number \| string, action: string, opts?: object): Promise<boolean>` |  |
| `send_media_group(chat_id: number \| string, media: object[], opts?: object): Promise<Message[]>` |  |
| `broadcast(chat_ids: Iterable<number \| string>, fn: (chat_id: number \| string) => any, opts?: { per_second?: number; }): Promise<{ sent: number; failed: Array<{ chat_id: number \| string; error: Error; }>; }>` | Run fn(chat_id) for every chat id at most `per_second` times a second; failures are collected, 429 slows it down. |

### ویرایش، مدیریت و چت‌ها

| متد | توضیح |
| --- | --- |
| `edit_message_text(target: Target, text: string, opts?: SendOptions): Promise<Message \| true>` |  |
| `delete_message(chat_id: number \| string, message_id: number): Promise<boolean>` |  |
| `edit_message_caption(target: Target, caption: string, opts?: SendOptions): Promise<Message \| true>` | Edit the caption of a message. Resolves to `true` for inline messages. |
| `edit_message_media(target: Target, media: object, opts?: SendOptions): Promise<Message \| true>` | Replace the media of a message with a Bot API `InputMedia` object. |
| `edit_message_reply_markup(target: Target, reply_markup?: object, opts?: object): Promise<Message \| true>` | Replace the inline keyboard of a message; leave `reply_markup` out to remove it. |
| `pin_message(chat_id: number \| string, message_id: number, opts?: { disable_notification?: boolean; [key: string]: any; }): Promise<boolean>` |  |
| `unpin_message(chat_id: number \| string, message_id: number, opts?: object): Promise<boolean>` |  |
| `set_reaction(chat_id: number \| string, message_id: number, reaction?: string \| ReactionType \| Array<string \| ReactionType> \| null, opts?: { is_big?: boolean; [key: string]: any; }): Promise<boolean>` | React as the bot: an emoji, a `ReactionType`, or a list of them. `null`, `[]` or nothing removes the reaction. |
| `ban_chat_member(chat_id: number \| string, user_id: number, opts?: object): Promise<boolean>` |  |
| `unban_chat_member(chat_id: number \| string, user_id: number, opts?: { only_if_banned?: boolean; [key: string]: any; }): Promise<boolean>` |  |
| `restrict_chat_member(chat_id: number \| string, user_id: number, permissions: object, opts?: object): Promise<boolean>` |  |
| `get_chat(chat_id: number \| string): Promise<Chat>` |  |
| `get_chat_member(chat_id: number \| string, user_id: number): Promise<ChatMember>` | A member of a chat; its `status` is `creator`, `administrator`, `member`, `restricted`, `left` or `kicked`. |
| `forward_message(chat_id: number \| string, from_chat_id: number \| string, message_id: number, opts?: object): Promise<Message>` |  |
| `copy_message(chat_id: number \| string, from_chat_id: number \| string, message_id: number, opts?: object): Promise<MessageId>` |  |

### متدهای دیگر

| متد | توضیح |
| --- | --- |
| `call(method: string, params?: object): Promise<any>` |  |
| `app(): Express` |  |
| `get_me(): Promise<BotFullInfo>` |  |
| `get_file(file_id: string): Promise<File>` |  |
| `set_webhook(url: string, opts?: object): Promise<boolean>` | Register the webhook, sending this bot's `secret_token` and `allowed_updates()`. Call it once, after registering handlers. |
| `poll(options?: PollOptions, callback?: () => void): void` | Long polling for development, like `app.listen()`: returns nothing, at once. Does nothing when NODE_ENV is production. Ctrl+C stops it. |
| `poll(callback: () => void): void` | Long polling for development, like `app.listen()`: returns nothing, at once. Does nothing when NODE_ENV is production. Ctrl+C stops it. |
| `allowed_updates(): string[]` |  |
| `task(task_id: string, handler: (info: { task_id: string; params: Record<string, any>; }) => any): Bot` | Register a task. It only registers the code: you must also set up a scheduler (external, or Vercel Cron) that calls `GET` or `POST /tasks/<task_id>`. |
| `context(id: string, loader: (obj: any, bot: Bot) => any): Bot` | Register a context: a value loaded for every update before any filter or handler runs, read as `bot.contexts.<id>`. |
| `handle_update(raw: unknown): Promise<void>` |  |

## BotFullInfo

What `getMe` returns: the bot's own account with its settings.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `active_usernames` | `string[] \| null` |  |
| `inline_query_placeholder` | `string \| null` |  |
| `can_join_groups` | `boolean \| null` |  |
| `can_read_all_group_messages` | `boolean \| null` |  |
| `supports_guest_queries` | `boolean \| null` |  |
| `supports_inline_queries` | `boolean \| null` |  |
| `needs_inline_query_location` | `boolean \| null` |  |
| `can_connect_to_business` | `boolean \| null` |  |
| `has_main_web_app` | `boolean \| null` |  |
| `has_topics_enabled` | `boolean \| null` |  |
| `allows_users_to_create_topics` | `boolean \| null` |  |
| `has_topic_sidebar` | `boolean \| null` |  |
| `can_manage_bots` | `boolean \| null` |  |
| `supports_join_request_queries` | `boolean \| null` |  |
| `id` | `number` |  |
| `is_bot` | `boolean` |  |
| `first_name` | `string` |  |
| `last_name` | `string \| null` |  |
| `username` | `string \| null` |  |
| `language_code` | `string \| null` |  |
| `readonly full_name` | `string` |  |
| `readonly mention` | `string` |  |
| `is_premium` | `boolean` |  |
| `added_to_attachment_menu` | `boolean` |  |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `send_message(text: string, opts?: SendOptions): Promise<Message>` |  |
| `profile_photos(opts?: { offset?: number; limit?: number; } \| undefined): Promise<{ total_count: number; photos: Photo[][]; }>` |  |
| `toJSON(): any` |  |

## BotOptions

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `secret_token?` | `string \| undefined` | When set, `POST /webhook` requires the matching `X-Telegram-Bot-Api-Secret-Token` header. |
| `cron_secret?` | `string \| undefined` | Optional. When set, the task routes require `Authorization: Bearer <cron_secret>`; when not set, anyone who knows the URL can run your tasks. |
| `dev_token?` | `string \| undefined` | Token of a second bot for development. Required unless `NODE_ENV` is `production` (the constructor throws without it): outside production the bot uses it instead of the main token, so `poll()` never touches the production bot's webhook. Ignored in production. Throws when it is the same bot as the main token. |
| `username?` | `string \| undefined` | The bot's username, with or without `@`. Known up front, `/command@target` is checked without a `getMe` call. |
| `first_name?` | `string \| undefined` | The `getMe` data (`BotFullInfo`) you may already know. Each is copied to the bot property of the same name, and `get_me()` refreshes them. The bot's `id` always comes from the token. |
| `active_usernames?` | `string[] \| undefined` |  |
| `inline_query_placeholder?` | `string \| undefined` |  |
| `can_join_groups?` | `boolean \| undefined` |  |
| `can_read_all_group_messages?` | `boolean \| undefined` |  |
| `supports_guest_queries?` | `boolean \| undefined` |  |
| `supports_inline_queries?` | `boolean \| undefined` |  |
| `needs_inline_query_location?` | `boolean \| undefined` |  |
| `can_connect_to_business?` | `boolean \| undefined` |  |
| `has_main_web_app?` | `boolean \| undefined` |  |
| `has_topics_enabled?` | `boolean \| undefined` |  |
| `allows_users_to_create_topics?` | `boolean \| undefined` |  |
| `has_topic_sidebar?` | `boolean \| undefined` |  |
| `can_manage_bots?` | `boolean \| undefined` |  |
| `supports_join_request_queries?` | `boolean \| undefined` |  |

## HandlerOptions

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `group?` | `number \| undefined` |  |
| `priority?` | `number \| undefined` |  |

## PollOptions

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `timeout?` | `number \| undefined` | Long-poll time in seconds, 1 to 50 (default 30). |
| `allowed_updates?` | `string[] \| undefined` | Replaces the default list (`bot.allowed_updates()`): lets `on_raw_update` see kinds with no typed handler. Include the kinds your typed handlers need too. |
| `display_logs?` | `boolean \| undefined` | Print one brief line per update, when its processing starts (time, id, kind, chat, sender, a short look at the content). Default `true`; `false` keeps the console quiet. Start-up and error messages are always printed. |

## SendOptions

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `parse_mode?` | `string \| undefined` |  |
| `reply_markup?` | `object \| undefined` |  |
| `quote?` | `boolean \| undefined` |  |

## Target

```ts
type Target = Target;
```
