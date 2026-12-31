# محتوای پیام‌ها

[مرجع API](README.md)

آنچه یک پیام می‌تواند داشته باشد: رسانه، مکان، نظرسنجی، entity، واکنش و بیشتر.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [Animation](#animation) · [Audio](#audio) · [Contact](#contact) · [Dice](#dice) · [Document](#document) · [File](#file) · [Game](#game) · [InlineChatType](#inlinechattype) · [LinkPreviewOptions](#linkpreviewoptions) · [Location](#location) · [Media](#media) · [MessageEntity](#messageentity) · [Photo](#photo) · [PhotoSize](#photosize) · [PollOption](#polloption) · [ReactionCount](#reactioncount) · [ReactionType](#reactiontype) · [ReactionTypeCustomEmoji](#reactiontypecustomemoji) · [ReactionTypeEmoji](#reactiontypeemoji) · [ReactionTypePaid](#reactiontypepaid) · [Sticker](#sticker) · [Story](#story) · [TextQuote](#textquote) · [Venue](#venue) · [Video](#video) · [VideoNote](#videonote) · [Voice](#voice) · [WebAppData](#webappdata)

## Animation

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `width` | `number` |  |
| `height` | `number` |  |
| `duration` | `number` |  |
| `thumbnail` | `Photo \| null` |  |
| `file_name` | `string \| null` |  |
| `mime_type` | `string \| null` |  |

## Audio

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `duration` | `number` |  |
| `performer` | `string \| null` |  |
| `title` | `string \| null` |  |
| `mime_type` | `string \| null` |  |

## Contact

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `phone_number` | `string` |  |
| `first_name` | `string` |  |
| `last_name` | `string \| null` |  |
| `user_id` | `number \| null` |  |

## Dice

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `emoji` | `string` |  |
| `value` | `number` |  |

## Document

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `file_name` | `string \| null` |  |
| `mime_type` | `string \| null` |  |

## File

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `file_path` | `string \| null` |  |

## Game

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `title` | `string` |  |
| `description` | `string` |  |
| `photo` | `Photo[]` |  |
| `text` | `string \| null` |  |
| `text_entities` | `MessageEntity[] \| null` |  |
| `animation` | `Animation \| null` |  |

## InlineChatType

Where an inline query was typed: `"sender"` is the private chat with the user (the bot is not a member of it).

```ts
type InlineChatType = InlineChatType;
```

## LinkPreviewOptions

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `is_disabled` | `boolean` |  |
| `url` | `string \| null` |  |
| `prefer_small_media` | `boolean` |  |
| `prefer_large_media` | `boolean` |  |
| `show_above_text` | `boolean` |  |

## Location

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `latitude` | `number` |  |
| `longitude` | `number` |  |
| `horizontal_accuracy` | `number \| null` |  |
| `live_period` | `number \| null` |  |
| `heading` | `number \| null` |  |
| `proximity_alert_radius` | `number \| null` |  |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `toJSON(): any` |  |

## Media

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `file_id` | `string` |  |
| `file_unique_id` | `string` |  |
| `file_size` | `number \| null` |  |

## MessageEntity

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `offset` | `number` |  |
| `length` | `number` |  |
| `url` | `string \| null` |  |
| `user` | `User \| null` |  |
| `language` | `string \| null` |  |
| `custom_emoji_id` | `string \| null` |  |
| `unix_time` | `number \| null` |  |
| `date_time_format` | `string \| null` |  |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `toJSON(): any` |  |

## Photo

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `width` | `number` |  |
| `height` | `number` |  |

## PhotoSize

```ts
type PhotoSize = Photo;
```

## PollOption

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `text` | `string` |  |
| `voter_count` | `number` |  |

## ReactionCount

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `ReactionType` |  |
| `total_count` | `number` |  |

## ReactionType

```ts
type ReactionType = ReactionType;
```

## ReactionTypeCustomEmoji

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `custom_emoji_id` | `string` |  |

## ReactionTypeEmoji

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `emoji` | `string` |  |

## ReactionTypePaid

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |

## Sticker

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `type` | `string` |  |
| `width` | `number` |  |
| `height` | `number` |  |
| `is_animated` | `boolean` |  |
| `is_video` | `boolean` |  |
| `thumbnail` | `Photo \| null` |  |
| `emoji` | `string \| null` |  |
| `set_name` | `string \| null` |  |

## Story

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `chat` | `Chat` |  |
| `id` | `number` |  |

## TextQuote

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `text` | `string` |  |
| `entities` | `MessageEntity[] \| null` |  |
| `position` | `number` |  |
| `is_manual` | `boolean` |  |

## Venue

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `location` | `Location` |  |
| `title` | `string` |  |
| `address` | `string` |  |
| `foursquare_id` | `string \| null` |  |
| `foursquare_type` | `string \| null` |  |
| `google_place_id` | `string \| null` |  |

## Video

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `width` | `number` |  |
| `height` | `number` |  |
| `duration` | `number` |  |
| `mime_type` | `string \| null` |  |
| `file_name` | `string \| null` |  |

## VideoNote

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `length` | `number` |  |
| `duration` | `number` |  |
| `thumbnail` | `Photo \| null` |  |

## Voice

ارث‌بری از `Media`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `duration` | `number` |  |
| `mime_type` | `string \| null` |  |

## WebAppData

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `data` | `string` |  |
| `button_text` | `string` |  |
