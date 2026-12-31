# پرداخت‌ها

[مرجع API](README.md)

فاکتور، سفارش و نتیجهٔ پرداخت.

> این صفحه با `scripts/generate-reference.js` تولید می‌شود. آن را دستی ویرایش نکنید.

**در این صفحه:** [Invoice](#invoice) · [OrderInfo](#orderinfo) · [ShippingAddress](#shippingaddress) · [SuccessfulPayment](#successfulpayment)

## Invoice

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `title` | `string` |  |
| `description` | `string` |  |
| `start_parameter` | `string` |  |
| `currency` | `string` |  |
| `total_amount` | `number` |  |

## OrderInfo

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `name` | `string \| null` |  |
| `phone_number` | `string \| null` |  |
| `email` | `string \| null` |  |
| `shipping_address` | `ShippingAddress \| null` |  |

## ShippingAddress

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `country_code` | `string` |  |
| `state` | `string` |  |
| `city` | `string` |  |
| `street_line1` | `string` |  |
| `street_line2` | `string` |  |
| `post_code` | `string` |  |

## SuccessfulPayment

| ویژگی | نوع | توضیح |
| --- | --- | --- |
| `currency` | `string` |  |
| `total_amount` | `number` |  |
| `invoice_payload` | `string` |  |
| `subscription_expiration_date` | `Date \| null` |  |
| `is_recurring` | `boolean` |  |
| `is_first_recurring` | `boolean` |  |
| `shipping_option_id` | `string \| null` |  |
| `order_info` | `OrderInfo \| null` |  |
| `telegram_payment_charge_id` | `string` |  |
| `provider_payment_charge_id` | `string` |  |
