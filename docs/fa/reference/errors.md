# خطاها و کنترل مسیر

[مرجع API](README.md)

`TelegramError` و دو استثنایی که مسیر اجرا را هدایت می‌کنند.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [Base](#base) · [ContinuePropagation](#continuepropagation) · [StopPropagation](#stoppropagation) · [TelegramError](#telegramerror)

## Base

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `readonly raw` | `any` |  |

| متد | توضیح |
| --- | --- |
| `toJSON(): any` |  |

## ContinuePropagation

Throw from a handler to let the next matching handler of the same group try.

ارث‌بری از `Error`.

## StopPropagation

Throw from a handler to end the update.

ارث‌بری از `Error`.

## TelegramError

Every failed Bot API call. Check `code` (the Bot API `error_code`) and `description`.

ارث‌بری از `Error`.

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `code?` | `number \| undefined` |  |
| `method?` | `string \| undefined` |  |
| `description` | `string \| null` |  |
| `parameters` | `object \| null` |  |
| `retry_after?` | `number \| undefined` |  |

| متد | توضیح |
| --- | --- |
| `toJSON(): object` |  |
