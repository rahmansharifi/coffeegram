# کاربران، چت‌ها و اعضا

[مرجع API](README.md)

کاربران، چت‌ها، اعضای چت و دسترسی‌ها.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [Chat](#chat) · [ChatInviteLink](#chatinvitelink) · [ChatMember](#chatmember) · [ChatMemberAdministrator](#chatmemberadministrator) · [ChatMemberBanned](#chatmemberbanned) · [ChatMemberLeft](#chatmemberleft) · [ChatMemberMember](#chatmembermember) · [ChatMemberOwner](#chatmemberowner) · [ChatMemberRestricted](#chatmemberrestricted) · [ChatPermissions](#chatpermissions) · [ChatShared](#chatshared) · [SharedUser](#shareduser) · [User](#user) · [UsersShared](#usersshared)

## Chat

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `number` |  |
| `type` | `string` |  |
| `title` | `string \| null` |  |
| `username` | `string \| null` |  |
| `first_name` | `string \| null` |  |
| `last_name` | `string \| null` |  |
| `readonly is_private` | `boolean` |  |
| `readonly is_group` | `boolean` |  |
| `readonly is_channel` | `boolean` |  |
| `is_forum` | `boolean` |  |
| `is_direct_messages` | `boolean` |  |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `send_message(text: string, opts?: SendOptions): Promise<Message>` |  |
| `get_member(user: number \| User): Promise<ChatMember>` |  |
| `ban_member(user: number \| User, opts?: object): Promise<boolean>` |  |
| `unban_member(user: number \| User, opts?: object): Promise<boolean>` |  |
| `restrict_member(user: number \| User, permissions: object, opts?: object): Promise<boolean>` |  |
| `leave(): Promise<boolean>` |  |
| `get_member_count(): Promise<number>` |  |
| `get_admins(): Promise<ChatMember[]>` |  |
| `toJSON(): any` |  |

## ChatInviteLink

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `invite_link` | `string` |  |
| `creator` | `User` |  |
| `creates_join_request` | `boolean` |  |
| `is_primary` | `boolean` |  |
| `is_revoked` | `boolean` |  |
| `name` | `string \| null` |  |
| `expire_date` | `Date \| null` |  |
| `member_limit` | `number \| null` |  |
| `pending_join_request_count` | `number \| null` |  |
| `subscription_period` | `number \| null` |  |
| `subscription_price` | `number \| null` |  |

## ChatMember

```ts
type ChatMember = ChatMember;
```

## ChatMemberAdministrator

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `status` | `"administrator"` |  |
| `user` | `User` |  |
| `can_be_edited` | `boolean` |  |
| `is_anonymous` | `boolean` |  |
| `custom_title` | `string \| null` |  |
| `can_manage_chat` | `boolean` |  |
| `can_delete_messages` | `boolean` |  |
| `can_manage_video_chats` | `boolean` |  |
| `can_restrict_members` | `boolean` |  |
| `can_promote_members` | `boolean` |  |
| `can_change_info` | `boolean` |  |
| `can_invite_users` | `boolean` |  |
| `can_post_stories` | `boolean` |  |
| `can_edit_stories` | `boolean` |  |
| `can_delete_stories` | `boolean` |  |
| `can_post_messages` | `boolean \| null` |  |
| `can_edit_messages` | `boolean \| null` |  |
| `can_pin_messages` | `boolean \| null` |  |
| `can_manage_topics` | `boolean \| null` |  |

## ChatMemberBanned

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `status` | `"kicked"` |  |
| `user` | `User` |  |
| `until_date` | `number` |  |

## ChatMemberLeft

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `status` | `"left"` |  |
| `user` | `User` |  |

## ChatMemberMember

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `status` | `"member"` |  |
| `user` | `User` |  |

## ChatMemberOwner

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `status` | `"creator"` |  |
| `user` | `User` |  |
| `is_anonymous` | `boolean` |  |
| `custom_title` | `string \| null` |  |

## ChatMemberRestricted

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `status` | `"restricted"` |  |
| `user` | `User` |  |
| `is_member` | `boolean` |  |
| `until_date` | `number` |  |
| `permissions` | `ChatPermissions` |  |

## ChatPermissions

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `can_send_messages` | `boolean \| null` |  |
| `can_send_audios` | `boolean \| null` |  |
| `can_send_documents` | `boolean \| null` |  |
| `can_send_photos` | `boolean \| null` |  |
| `can_send_videos` | `boolean \| null` |  |
| `can_send_video_notes` | `boolean \| null` |  |
| `can_send_voice_notes` | `boolean \| null` |  |
| `can_send_polls` | `boolean \| null` |  |
| `can_send_other_messages` | `boolean \| null` |  |
| `can_add_web_page_previews` | `boolean \| null` |  |
| `can_change_info` | `boolean \| null` |  |
| `can_invite_users` | `boolean \| null` |  |
| `can_pin_messages` | `boolean \| null` |  |
| `can_manage_topics` | `boolean \| null` |  |

## ChatShared

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `request_id` | `number` |  |
| `chat_id` | `number` |  |
| `title` | `string \| null` |  |
| `username` | `string \| null` |  |
| `photo` | `Photo[] \| null` |  |

## SharedUser

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `user_id` | `number` |  |
| `first_name` | `string \| null` |  |
| `last_name` | `string \| null` |  |
| `username` | `string \| null` |  |
| `photo` | `Photo[] \| null` |  |

## User

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `id` | `number` |  |
| `is_bot` | `boolean` |  |
| `first_name` | `string` |  |
| `last_name` | `string \| null` |  |
| `username` | `string \| null` |  |
| `language_code` | `string \| null` |  |
| `readonly full_name` | `string` |  |
| `readonly mention` | `string` |  |
| `is_premium` | `boolean` |  |
| `active_usernames` | `string[] \| null` |  |
| `inline_query_placeholder` | `string \| null` |  |
| `needs_inline_query_location` | `boolean \| null` |  |
| `has_topic_sidebar` | `boolean \| null` |  |
| `added_to_attachment_menu` | `boolean` |  |
| `can_join_groups` | `boolean \| null` |  |
| `can_read_all_group_messages` | `boolean \| null` |  |
| `supports_guest_queries` | `boolean \| null` |  |
| `supports_inline_queries` | `boolean \| null` |  |
| `can_connect_to_business` | `boolean \| null` |  |
| `has_main_web_app` | `boolean \| null` |  |
| `has_topics_enabled` | `boolean \| null` |  |
| `allows_users_to_create_topics` | `boolean \| null` |  |
| `can_manage_bots` | `boolean \| null` |  |
| `supports_join_request_queries` | `boolean \| null` |  |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `send_message(text: string, opts?: SendOptions): Promise<Message>` |  |
| `profile_photos(opts?: { offset?: number; limit?: number; } \| undefined): Promise<{ total_count: number; photos: Photo[][]; }>` |  |
| `toJSON(): any` |  |

## UsersShared

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `request_id` | `number` |  |
| `users` | `SharedUser[]` |  |
