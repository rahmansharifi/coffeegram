# آپدیت‌های تایپ‌شده

[مرجع API](README.md)

شیءهای تایپ‌شده‌ای که به هندلرهای شما می‌رسند، یکی برای هر نوع آپدیت.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [BotSubscriptionUpdated](#botsubscriptionupdated) · [BusinessConnection](#businessconnection) · [BusinessMessagesDeleted](#businessmessagesdeleted) · [CallbackQuery](#callbackquery) · [ChatBoostRemoved](#chatboostremoved) · [ChatBoostUpdated](#chatboostupdated) · [ChatJoinRequest](#chatjoinrequest) · [ChatMemberUpdated](#chatmemberupdated) · [ChosenInlineResult](#choseninlineresult) · [InlineQuery](#inlinequery) · [ManagedBotUpdated](#managedbotupdated) · [Message](#message) · [MessageGenerationStopped](#messagegenerationstopped) · [MessageReactionCountUpdated](#messagereactioncountupdated) · [MessageReactionUpdated](#messagereactionupdated) · [PaidMediaPurchased](#paidmediapurchased) · [Poll](#poll) · [PollAnswer](#pollanswer) · [PreCheckoutQuery](#precheckoutquery) · [SharedWidgetQuery](#sharedwidgetquery) · [ShippingQuery](#shippingquery) · [WidgetQuery](#widgetquery) · [WidgetQueryType](#widgetquerytype)

## BotSubscriptionUpdated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `user` | `User` |  |
| `invoice_payload` | `string` |  |
| `state` | `string` |  |

## BusinessConnection

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `user` | `User` |  |
| `user_chat_id` | `number` |  |
| `date` | `Date \| null` |  |
| `is_enabled` | `boolean` |  |
| `rights` | `Record<string, boolean> \| null` |  |
| `can_reply` | `boolean \| null` |  |

## BusinessMessagesDeleted

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `business_connection_id` | `string` |  |
| `chat` | `Chat` |  |
| `message_ids` | `number[]` |  |

## CallbackQuery

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `from` | `User \| null` |  |
| `message` | `Message \| null` |  |
| `data` | `string \| null` |  |
| `inline_message_id` | `string \| null` |  |
| `chat_instance` | `string \| null` |  |
| `game_short_name` | `string \| null` |  |
| `matches` | `RegExpMatchArray \| null` |  |
| `params` | `Record<string, string>` |  |
| `readonly is_inline` | `boolean` | True for the button of an inline message: there is no `message`, so `reply_*`, `delete`, `pin` and `unpin` throw a `TypeError`. |
| `readonly is_game` | `boolean` | True when the button belongs to a game. |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `answer(text?: string, o?: { show_alert?: boolean; url?: string; cache_time?: number; } \| undefined): Promise<boolean>` |  |
| `answer_alert(text: string, o?: { cache_time?: number; } \| undefined): Promise<boolean>` | Answer with a pop-up alert the user must close. |
| `answer_url(url: string, o?: { text?: string; cache_time?: number; } \| undefined): Promise<boolean>` | Answer by opening a URL (a `t.me/your_bot?start=...` link, or a game). |
| `answer_game(url: string, o?: { cache_time?: number; } \| undefined): Promise<boolean>` | Answer a game's button by opening the game. Throws a `TypeError` when `is_game` is false. |
| `edit_text(text: string, opts?: SendOptions): Promise<Message \| true>` |  |
| `edit(text: string, opts?: SendOptions): Promise<Message \| true>` | Shortcut for `edit_text`. |
| `edit_caption(caption: string, opts?: SendOptions): Promise<Message \| true>` | Edit the caption of the message of the button (or the inline message). |
| `edit_media(media: object, opts?: SendOptions): Promise<Message \| true>` | Replace the media of the message of the button (or the inline message). |
| `edit_reply_markup(reply_markup?: object, opts?: object): Promise<Message \| true>` | Replace the inline keyboard of the message of the button (or the inline message); leave it out to remove it. |
| `delete(): Promise<boolean>` | Delete the message of the button. Throws a `TypeError` for inline messages. |
| `pin(opts?: { [key: string]: any; disable_notification?: boolean; } \| undefined): Promise<boolean>` | Pin the message of the button. Throws a `TypeError` for inline messages. |
| `unpin(opts?: object): Promise<boolean>` | Unpin the message of the button. Throws a `TypeError` for inline messages. |
| `reply_text(text: string, opts?: SendOptions): Promise<Message>` | Send a text message to the chat of the button (`quote: true` replies to the message of the button). Throws a `TypeError` for inline messages. |
| `reply(text: string, opts?: SendOptions): Promise<Message>` | Shortcut for `reply_text`. |
| `reply_photo(photo: string \| Photo, opts?: SendOptions): Promise<Message>` |  |
| `reply_video(video: string \| Video, opts?: SendOptions): Promise<Message>` |  |
| `reply_document(document: string \| Media, opts?: SendOptions): Promise<Message>` |  |
| `reply_audio(audio: string \| Media, opts?: SendOptions): Promise<Message>` |  |
| `reply_voice(voice: string \| Media, opts?: SendOptions): Promise<Message>` |  |
| `reply_animation(animation: string \| Media, opts?: SendOptions): Promise<Message>` |  |
| `reply_sticker(sticker: string \| Media, opts?: SendOptions): Promise<Message>` |  |
| `reply_location(latitude: number, longitude: number, opts?: SendOptions): Promise<Message>` |  |
| `toJSON(): any` |  |

## ChatBoostRemoved

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `boost_id` | `string` |  |
| `remove_date` | `Date` |  |
| `source` | `ChatBoostSource` |  |

## ChatBoostUpdated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `boost` | `ChatBoost` |  |

## ChatJoinRequest

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `from` | `User` |  |
| `user_chat_id` | `number` |  |
| `date` | `Date` |  |
| `bio` | `string \| null` |  |
| `invite_link` | `ChatInviteLink \| null` |  |
| `query_id` | `string \| null` |  |

| متد | توضیح |
| --- | --- |
| `approve(): Promise<boolean>` |  |
| `decline(): Promise<boolean>` |  |
| `reply(text: string, opts?: SendOptions): Promise<Message>` |  |
| `ban(opts?: object): Promise<boolean>` |  |

## ChatMemberUpdated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat \| null` |  |
| `from` | `User \| null` |  |
| `date` | `Date \| null` |  |
| `old_chat_member` | `ChatMember` |  |
| `new_chat_member` | `ChatMember` |  |

## ChosenInlineResult

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `result_id` | `string` |  |
| `from` | `User` |  |
| `location` | `Location \| null` |  |
| `inline_message_id` | `string \| null` |  |
| `query` | `string` |  |

| متد | توضیح |
| --- | --- |
| `edit_text(text: string, opts?: SendOptions): Promise<true>` |  |
| `edit_caption(caption: string, opts?: SendOptions): Promise<true>` |  |
| `edit_media(media: object, opts?: SendOptions): Promise<true>` |  |
| `edit_reply_markup(reply_markup?: object, opts?: object): Promise<true>` |  |

## InlineQuery

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `from` | `User \| null` |  |
| `query` | `string` |  |
| `offset` | `string` |  |
| `chat_type` | `string \| null` |  |
| `location` | `Location \| null` |  |
| `matches` | `RegExpMatchArray \| null` |  |
| `params` | `Record<string, string>` |  |

| متد | توضیح |
| --- | --- |
| `answer(results: object[], opts?: object): Promise<boolean>` |  |
| `paginate<T = object>(results: T[], options?: { page_size?: number; }): { results: T[]; next_offset: string; }` | Cut a long list into pages using this query's `offset`. Pass both parts to `answer`: `q.answer(page.results, { next_offset: page.next_offset })`. `next_offset` is `""` on the last page. Throws a `RangeError` unless `page_size` is an integer from 1 to 50 (default 20). |

## ManagedBotUpdated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `user` | `User` |  |
| `bot` | `User` |  |

## Message

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `number` |  |
| `date` | `Date \| null` |  |
| `chat` | `Chat` |  |
| `from` | `User \| null` |  |
| `sender_chat` | `Chat \| null` |  |
| `text` | `string \| null` |  |
| `caption` | `string \| null` |  |
| `entities` | `MessageEntity[]` |  |
| `media_group_id` | `string \| null` |  |
| `photo` | `Photo \| null` |  |
| `photo_sizes` | `Photo[] \| null` |  |
| `video` | `Video \| null` |  |
| `document` | `Document \| null` |  |
| `audio` | `Audio \| null` |  |
| `voice` | `Voice \| null` |  |
| `location` | `Location \| null` |  |
| `contact` | `Contact \| null` |  |
| `sticker` | `Sticker \| null` |  |
| `animation` | `Animation \| null` |  |
| `video_note` | `VideoNote \| null` |  |
| `poll` | `Poll \| null` |  |
| `dice` | `Dice \| null` |  |
| `venue` | `Venue \| null` |  |
| `reply_to_message` | `Message \| null` |  |
| `matches` | `RegExpMatchArray \| null` |  |
| `params` | `Record<string, string>` |  |
| `command` | `string \| null` | Command name without `/` or `@bot`, or null (also null for `/cmd@other_bot`). |
| `args` | `string[]` | Whitespace-separated arguments after the command. |
| `command_args` | `string` | Everything after the command as one trimmed string (`""` if none). |
| `command_target` | `string \| null` | The `@bot` part the sender typed, without `@`, or null. |
| `readonly is_command` | `boolean` |  |
| `readonly start_param` | `string \| null` | The start parameter of a deep link (`/start ref-123` gives `"ref-123"`), or `null` for any other message, a plain `/start`, or a parameter no link can carry (Telegram allows letters, digits, `_` and `-`, up to 64). Chosen by whoever made the link: untrusted. |
| `message_thread_id` | `number \| null` |  |
| `direct_messages_topic` | `object \| null` |  |
| `sender_boost_count` | `number \| null` |  |
| `sender_business_bot` | `User \| null` |  |
| `sender_tag` | `string \| null` |  |
| `receiver_user` | `User \| null` |  |
| `ephemeral_message_id` | `number \| null` |  |
| `guest_query_id` | `string \| null` |  |
| `business_connection_id` | `string \| null` |  |
| `forward_origin` | `MessageOrigin \| null` |  |
| `is_topic_message` | `boolean` |  |
| `is_automatic_forward` | `boolean` |  |
| `external_reply` | `ExternalReplyInfo \| null` |  |
| `quote` | `TextQuote \| null` |  |
| `reply_to_story` | `Story \| null` |  |
| `reply_to_checklist_task_id` | `number \| null` |  |
| `reply_to_poll_option_id` | `string \| null` |  |
| `via_bot` | `User \| null` |  |
| `guest_bot_caller_user` | `User \| null` |  |
| `guest_bot_caller_chat` | `Chat \| null` |  |
| `edit_date` | `Date \| null` |  |
| `has_protected_content` | `boolean` |  |
| `is_from_offline` | `boolean` |  |
| `is_paid_post` | `boolean` |  |
| `author_signature` | `string \| null` |  |
| `paid_star_count` | `number \| null` |  |
| `link_preview_options` | `LinkPreviewOptions \| null` |  |
| `suggested_post_info` | `object \| null` |  |
| `effect_id` | `string \| null` |  |
| `rich_message` | `object \| null` |  |
| `live_photo` | `object \| null` |  |
| `paid_media` | `object \| null` |  |
| `story` | `Story \| null` |  |
| `caption_entities` | `MessageEntity[] \| null` |  |
| `show_caption_above_media` | `boolean` |  |
| `has_media_spoiler` | `boolean` |  |
| `checklist` | `object \| null` |  |
| `game` | `Game \| null` |  |
| `new_chat_members` | `User[] \| null` |  |
| `left_chat_member` | `User \| null` |  |
| `chat_owner_left` | `object \| null` |  |
| `chat_owner_changed` | `object \| null` |  |
| `new_chat_title` | `string \| null` |  |
| `new_chat_photo` | `Photo[] \| null` |  |
| `delete_chat_photo` | `boolean` |  |
| `group_chat_created` | `boolean` |  |
| `supergroup_chat_created` | `boolean` |  |
| `channel_chat_created` | `boolean` |  |
| `message_auto_delete_timer_changed` | `MessageAutoDeleteTimerChanged \| null` |  |
| `migrate_to_chat_id` | `number \| null` |  |
| `migrate_from_chat_id` | `number \| null` |  |
| `pinned_message` | `Message \| InaccessibleMessage \| null` |  |
| `invoice` | `Invoice \| null` |  |
| `successful_payment` | `SuccessfulPayment \| null` |  |
| `refunded_payment` | `object \| null` |  |
| `users_shared` | `UsersShared \| null` |  |
| `chat_shared` | `ChatShared \| null` |  |
| `gift` | `object \| null` |  |
| `unique_gift` | `object \| null` |  |
| `gift_upgrade_sent` | `object \| null` |  |
| `connected_website` | `string \| null` |  |
| `write_access_allowed` | `WriteAccessAllowed \| null` |  |
| `passport_data` | `object \| null` |  |
| `proximity_alert_triggered` | `ProximityAlertTriggered \| null` |  |
| `boost_added` | `ChatBoostAdded \| null` |  |
| `chat_background_set` | `object \| null` |  |
| `checklist_tasks_done` | `object \| null` |  |
| `checklist_tasks_added` | `object \| null` |  |
| `community_chat_added` | `object \| null` |  |
| `community_chat_joined` | `object \| null` |  |
| `community_chat_removed` | `object \| null` |  |
| `direct_message_price_changed` | `object \| null` |  |
| `forum_topic_created` | `ForumTopicCreated \| null` |  |
| `forum_topic_edited` | `ForumTopicEdited \| null` |  |
| `forum_topic_closed` | `ForumTopicClosed \| null` |  |
| `forum_topic_reopened` | `ForumTopicReopened \| null` |  |
| `general_forum_topic_hidden` | `GeneralForumTopicHidden \| null` |  |
| `general_forum_topic_unhidden` | `GeneralForumTopicUnhidden \| null` |  |
| `giveaway_created` | `object \| null` |  |
| `giveaway` | `object \| null` |  |
| `giveaway_winners` | `object \| null` |  |
| `giveaway_completed` | `object \| null` |  |
| `managed_bot_created` | `object \| null` |  |
| `paid_message_price_changed` | `object \| null` |  |
| `poll_option_added` | `object \| null` |  |
| `poll_option_deleted` | `object \| null` |  |
| `suggested_post_approved` | `object \| null` |  |
| `suggested_post_approval_failed` | `object \| null` |  |
| `suggested_post_declined` | `object \| null` |  |
| `suggested_post_paid` | `object \| null` |  |
| `suggested_post_refunded` | `object \| null` |  |
| `video_chat_scheduled` | `VideoChatScheduled \| null` |  |
| `video_chat_started` | `VideoChatStarted \| null` |  |
| `video_chat_ended` | `VideoChatEnded \| null` |  |
| `video_chat_participants_invited` | `VideoChatParticipantsInvited \| null` |  |
| `web_app_data` | `WebAppData \| null` |  |
| `reply_markup` | `object \| null` |  |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `reply(text: string, opts?: SendOptions): Promise<Message>` | Shortcut for `reply_text`. |
| `reply_text(text: string, opts?: SendOptions): Promise<Message>` |  |
| `reply_photo(photo: string \| Photo, opts?: SendOptions): Promise<Message>` |  |
| `reply_video(video: string \| Video, opts?: SendOptions): Promise<Message>` |  |
| `reply_location(latitude: number, longitude: number, opts?: SendOptions): Promise<Message>` |  |
| `edit(text: string, opts?: SendOptions): Promise<Message \| true>` | Shortcut for `edit_text`. |
| `edit_text(text: string, opts?: SendOptions): Promise<Message \| true>` |  |
| `delete(): Promise<boolean>` |  |
| `forward(chat_id: number \| string, opts?: object): Promise<Message>` |  |
| `copy(chat_id: number \| string, opts?: object): Promise<MessageId>` |  |
| `reply_document(document: string \| Media, opts?: SendOptions): Promise<Message>` | Send a document to this chat. |
| `reply_audio(audio: string \| Media, opts?: SendOptions): Promise<Message>` | Send an audio file (a music track) to this chat. |
| `reply_voice(voice: string \| Media, opts?: SendOptions): Promise<Message>` | Send a voice message to this chat. |
| `reply_animation(animation: string \| Media, opts?: SendOptions): Promise<Message>` | Send a GIF or a silent video to this chat. |
| `reply_sticker(sticker: string \| Media, opts?: SendOptions): Promise<Message>` | Send a sticker to this chat. |
| `reply_video_note(video_note: string \| Media, opts?: SendOptions): Promise<Message>` | Send a round video message to this chat (`file_id` only). |
| `reply_media_group(media: object[], opts?: SendOptions): Promise<Message[]>` | Send 2 to 10 photos, videos, documents or audio files to this chat as an album. |
| `reply_poll(question: string, options: (string \| { [key: string]: any; text: string; })[], opts?: SendOptions): Promise<Message>` | Send a poll or a quiz. Options are strings or Bot API `InputPollOption` objects. |
| `reply_dice(emoji?: string, opts?: SendOptions): Promise<Message>` | Send an animated dice: one of 🎲 🎯 🏀 ⚽ 🎳 🎰 (default 🎲). The result is in `.dice` of the returned message. |
| `reply_contact(phone_number: string, first_name: string, opts?: SendOptions): Promise<Message>` | Send a phone contact. |
| `reply_venue(latitude: number, longitude: number, title: string, address: string, opts?: SendOptions): Promise<Message>` | Send a venue (a location with a title and an address). |
| `reply_chat_action(action?: string, opts?: object): Promise<boolean>` | Show "typing..." and similar for 5 seconds (default `typing`). |
| `edit_caption(caption: string, opts?: SendOptions): Promise<Message \| true>` | Edit the caption of this message; an empty string removes it. |
| `edit_media(media: object, opts?: SendOptions): Promise<Message \| true>` | Replace the media of this message with a Bot API `InputMedia` object. |
| `edit_reply_markup(reply_markup?: object, opts?: object): Promise<Message \| true>` | Replace the inline keyboard of this message; leave `reply_markup` out to remove it. |
| `reply_long(text: string, opts?: (SendOptions & { max_length?: number; }) \| undefined): Promise<Message[]>` | Send a text longer than 4096 characters as several messages, cut at paragraph, line or word breaks. |
| `html(): string` | The text with its formatting as Telegram HTML, ready to store and to send again with `parse_mode: "HTML"`. Throws a `TypeError` unless this is a text message. |
| `markdown(): string` | The text with its formatting as Telegram MarkdownV2, ready to store and to send again with `parse_mode: "MarkdownV2"`. Throws a `TypeError` unless this is a text message. |
| `pin(opts?: { [key: string]: any; disable_notification?: boolean; } \| undefined): Promise<boolean>` | Pin this message. |
| `unpin(opts?: object): Promise<boolean>` | Unpin this message. |
| `react(reaction?: string \| ReactionType \| Array<string \| ReactionType> \| null, opts?: { [key: string]: any; is_big?: boolean; } \| undefined): Promise<boolean>` | React as the bot: an emoji, a `ReactionType` object, or a list of them. `null`, `[]` or nothing removes the reaction. |
| `stop_poll(opts?: object): Promise<Poll>` | Stop the poll in this message and get its final results. |
| `toJSON(): any` |  |

## MessageGenerationStopped

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `message_thread_id` | `number \| null` |  |
| `draft_id` | `number` |  |

## MessageReactionCountUpdated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `message_id` | `number` |  |
| `date` | `Date` |  |
| `reactions` | `ReactionCount[]` |  |

## MessageReactionUpdated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `message_id` | `number` |  |
| `user` | `User \| null` |  |
| `actor_chat` | `Chat \| null` |  |
| `date` | `Date` |  |
| `old_reaction` | `ReactionType[]` |  |
| `new_reaction` | `ReactionType[]` |  |

## PaidMediaPurchased

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `from` | `User` |  |
| `paid_media_payload` | `string` |  |

## Poll

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `question` | `string` |  |
| `options` | `PollOption[]` |  |
| `total_voter_count` | `number` |  |
| `is_closed` | `boolean` |  |
| `is_anonymous` | `boolean` |  |
| `type` | `string` |  |
| `allows_multiple_answers` | `boolean` |  |
| `correct_option_id` | `number \| null` |  |
| `correct_option_ids` | `number[] \| null` |  |
| `explanation` | `string \| null` |  |
| `explanation_entities` | `MessageEntity[] \| null` |  |
| `open_period` | `number \| null` |  |
| `close_date` | `number \| null` |  |

## PollAnswer

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `poll_id` | `string` |  |
| `voter_chat` | `Chat \| null` |  |
| `user` | `User \| null` |  |
| `option_ids` | `number[]` |  |
| `option_persistent_ids` | `string[] \| null` |  |

## PreCheckoutQuery

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `from` | `User` |  |
| `currency` | `string` |  |
| `total_amount` | `number` |  |
| `invoice_payload` | `string` |  |
| `shipping_option_id` | `string \| null` |  |
| `order_info` | `OrderInfo \| null` |  |

| متد | توضیح |
| --- | --- |
| `answer(ok?: boolean, error_message?: string): Promise<boolean>` |  |
| `approve(): Promise<boolean>` |  |
| `decline(reason?: string): Promise<boolean>` |  |

## SharedWidgetQuery

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `from` | `User` |  |
| `type` | `WidgetQueryType` |  |
| `data` | `string` |  |
| `widget_id` | `string` |  |

| متد | توضیح |
| --- | --- |
| `answer(data?: string): Promise<boolean>` |  |

## ShippingQuery

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `from` | `User` |  |
| `invoice_payload` | `string` |  |
| `shipping_address` | `ShippingAddress` |  |

| متد | توضیح |
| --- | --- |
| `answer(ok: boolean, opts?: object): Promise<boolean>` |  |
| `approve(shipping_options: object[]): Promise<boolean>` |  |
| `decline(reason?: string): Promise<boolean>` |  |

## WidgetQuery

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `string` |  |
| `from` | `User` |  |
| `chat_instance` | `string` |  |
| `type` | `WidgetQueryType` |  |
| `data` | `string` |  |
| `chat` | `Chat \| null` |  |
| `message_id` | `number \| null` |  |
| `inline_message_id` | `string \| null` |  |
| `chat_type` | `string \| null` |  |
| `widget_id` | `string \| null` |  |

| متد | توضیح |
| --- | --- |
| `answer(data?: string): Promise<boolean>` |  |

## WidgetQueryType

The type of a widget query: `type` is `"data"`, `"sign_data"` or `"sent_transaction"`, with the fields Telegram sends for it.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `"data" \| "sign_data" \| "sent_transaction" \| (string & {})` |  |
