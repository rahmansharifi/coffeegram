# پیام‌های سرویسی و انواع دیگر

[مرجع API](README.md)

تاپیک‌های فروم، ویدیوچت، بوست، مبدأ پیام و بقیهٔ نوع‌های کوچک‌تر.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [ChatBoost](#chatboost) · [ChatBoostAdded](#chatboostadded) · [ChatBoostSource](#chatboostsource) · [ChatBoostSourceGiftCode](#chatboostsourcegiftcode) · [ChatBoostSourceGiveaway](#chatboostsourcegiveaway) · [ChatBoostSourcePremium](#chatboostsourcepremium) · [ExternalReplyInfo](#externalreplyinfo) · [ForumTopicClosed](#forumtopicclosed) · [ForumTopicCreated](#forumtopiccreated) · [ForumTopicEdited](#forumtopicedited) · [ForumTopicReopened](#forumtopicreopened) · [GeneralForumTopicHidden](#generalforumtopichidden) · [GeneralForumTopicUnhidden](#generalforumtopicunhidden) · [InaccessibleMessage](#inaccessiblemessage) · [MaybeInaccessibleMessage](#maybeinaccessiblemessage) · [MessageAutoDeleteTimerChanged](#messageautodeletetimerchanged) · [MessageId](#messageid) · [MessageOrigin](#messageorigin) · [MessageOriginChannel](#messageoriginchannel) · [MessageOriginChat](#messageoriginchat) · [MessageOriginHiddenUser](#messageoriginhiddenuser) · [MessageOriginUser](#messageoriginuser) · [ProximityAlertTriggered](#proximityalerttriggered) · [StartRouteFilter](#startroutefilter) · [VideoChatEnded](#videochatended) · [VideoChatParticipantsInvited](#videochatparticipantsinvited) · [VideoChatScheduled](#videochatscheduled) · [VideoChatStarted](#videochatstarted) · [WriteAccessAllowed](#writeaccessallowed)

## ChatBoost

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `boost_id` | `string` |  |
| `add_date` | `Date` |  |
| `expiration_date` | `Date` |  |
| `source` | `ChatBoostSource` |  |

## ChatBoostAdded

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `boost_count` | `number` |  |

## ChatBoostSource

```ts
type ChatBoostSource = ChatBoostSource;
```

## ChatBoostSourceGiftCode

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `source` | `string` |  |
| `user` | `User` |  |

## ChatBoostSourceGiveaway

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `source` | `string` |  |
| `giveaway_message_id` | `number` |  |
| `user` | `User \| null` |  |
| `prize_star_count` | `number \| null` |  |
| `is_unclaimed` | `boolean` |  |

## ChatBoostSourcePremium

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `source` | `string` |  |
| `user` | `User` |  |

## ExternalReplyInfo

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `origin` | `MessageOrigin` |  |
| `chat` | `Chat \| null` |  |
| `message_id` | `number \| null` |  |
| `link_preview_options` | `LinkPreviewOptions \| null` |  |
| `animation` | `Animation \| null` |  |
| `audio` | `Audio \| null` |  |
| `document` | `Document \| null` |  |
| `live_photo` | `object \| null` |  |
| `paid_media` | `object \| null` |  |
| `photo` | `Photo[] \| null` |  |
| `sticker` | `Sticker \| null` |  |
| `story` | `Story \| null` |  |
| `video` | `Video \| null` |  |
| `video_note` | `VideoNote \| null` |  |
| `voice` | `Voice \| null` |  |
| `has_media_spoiler` | `boolean` |  |
| `checklist` | `object \| null` |  |
| `contact` | `Contact \| null` |  |
| `dice` | `Dice \| null` |  |
| `game` | `Game \| null` |  |
| `giveaway` | `object \| null` |  |
| `giveaway_winners` | `object \| null` |  |
| `invoice` | `Invoice \| null` |  |
| `location` | `Location \| null` |  |
| `poll` | `Poll \| null` |  |
| `venue` | `Venue \| null` |  |

## ForumTopicClosed

## ForumTopicCreated

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `name` | `string` |  |
| `icon_color` | `number` |  |
| `icon_custom_emoji_id` | `string \| null` |  |
| `is_name_implicit` | `boolean` |  |

## ForumTopicEdited

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `name` | `string \| null` |  |
| `icon_custom_emoji_id` | `string \| null` |  |

## ForumTopicReopened

## GeneralForumTopicHidden

## GeneralForumTopicUnhidden

## InaccessibleMessage

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `message_id` | `number` |  |
| `date` | `number` |  |

## MaybeInaccessibleMessage

```ts
type MaybeInaccessibleMessage = MaybeInaccessibleMessage;
```

## MessageAutoDeleteTimerChanged

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `message_auto_delete_time` | `number` |  |

## MessageId

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `number` |  |

## MessageOrigin

```ts
type MessageOrigin = MessageOrigin;
```

## MessageOriginChannel

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `date` | `Date` |  |
| `chat` | `Chat` |  |
| `message_id` | `number` |  |
| `author_signature` | `string \| null` |  |

## MessageOriginChat

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `date` | `Date` |  |
| `sender_chat` | `Chat` |  |
| `author_signature` | `string \| null` |  |

## MessageOriginHiddenUser

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `date` | `Date` |  |
| `sender_user_name` | `string` |  |

## MessageOriginUser

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `date` | `Date` |  |
| `sender_user` | `User` |  |

## ProximityAlertTriggered

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `traveler` | `User` |  |
| `watcher` | `User` |  |
| `distance` | `number` |  |

## StartRouteFilter

A filter made by `filters.start.route()`: it also builds the whole deep link.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `readonly pattern` | `string` |  |

| متد | توضیح |
| --- | --- |
| `link(username: string, values: Record<string, string \| number \| bigint>, opts?: { group?: boolean; }): string` | The link of the route for the given values, for example `https://t.me/your_bot?start=ref-123` (`startgroup` with `{ group: true }`). |
| `build(values: Record<string, string \| number \| bigint>): string` | The text for the given values, for example `"order/12/cancel"`. Throws a `TypeError` when a parameter is missing, unknown or has a value that does not fit (for callback data a `/`, for an inline query a space, for a start parameter anything but letters, digits and `_`), and a `RangeError` when the text is longer than Telegram allows (64 bytes of callback data, 256 characters of inline query, 64 characters of start parameter). |
| `and(other: Filter<any>): Filter<Message>` |  |
| `or(other: Filter<any>): Filter<Message>` |  |
| `not(other?: Filter<any>): Filter<Message>` |  |

## VideoChatEnded

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `duration` | `number` |  |

## VideoChatParticipantsInvited

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `users` | `User[]` |  |

## VideoChatScheduled

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `start_date` | `Date` |  |

## VideoChatStarted

## WriteAccessAllowed

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `from_request` | `boolean` |  |
| `web_app_name` | `string \| null` |  |
| `from_attachment_menu` | `boolean` |  |
