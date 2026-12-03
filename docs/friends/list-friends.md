# List friends

ดูรายการเพื่อนของผู้ใช้คนหนึ่ง ใช้ได้ทั้งกับตัวเองและผู้ใช้คนอื่น นับเฉพาะคนที่ยอมรับเป็นเพื่อนกันแล้ว ไม่รวมคำขอที่ยังรอตอบ

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `GET` |
| Path | `/friends/of/:userId` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ไม่มี body และ query string ส่งรหัสผู้ใช้ที่จะดูรายการเพื่อนใน path และส่ง access token ใน header `Authorization` แบบ Bearer:

```http
GET /friends/of/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d HTTP/1.1
Authorization: Bearer <access-token>
```

| Path parameter | Type | เงื่อนไข |
|---|---|---|
| `userId` | string (UUID) | รหัสผู้ใช้ที่จะดูรายการเพื่อน ต้องเป็น UUID ที่ถูกรูปแบบ ตัวพิมพ์เล็กหรือใหญ่ก็ได้ เป็นรหัสของตัวเองก็ได้ |

| Header | Required | เงื่อนไข |
|---|---|---|
| `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | สำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_ERROR` | `userId` ไม่ใช่ UUID |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`404 Not Found`](#404-not-found) | `USER_NOT_FOUND` | ไม่พบผู้ใช้ที่มีรหัสนี้ |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

ลำดับการตรวจ: token → รูปแบบ `userId` → มีผู้ใช้นี้หรือไม่

### 200 OK

คืน array ของเพื่อนใน key `data` เรียงจากคนที่เป็นเพื่อนกันล่าสุดไปเก่าสุด ถ้ายังไม่มีเพื่อนเลยจะได้ array ว่าง `[]`

ยังไม่มีการแบ่งหน้า คืนเพื่อนทั้งหมดในครั้งเดียว

ได้ข้อมูลชุดเดียวกันเสมอ ไม่ว่าผู้ใช้ที่ login อยู่จะเป็นใคร

Response มี header `Cache-Control: no-store` เพื่อให้เห็นรายการล่าสุดเสมอ

```json
{
  "data": [
    {
      "user": {
        "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
        "displayName": null,
        "profileImageUrl": null
      },
      "friendsSince": "2026-12-03T09:00:00.000Z"
    }
  ]
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data[].user.id` | string (UUID v7) | รหัสผู้ใช้ที่เป็นเพื่อน |
| `data[].user.displayName` | string \| null | ชื่อที่แสดง |
| `data[].user.profileImageUrl` | string \| null | URL รูปโปรไฟล์ |
| `data[].friendsSince` | string (ISO 8601, UTC) | เวลาที่คำขอถูกยอมรับ |

`user` มีเฉพาะ field ด้านบน ถ้าต้องการโปรไฟล์เต็มให้ใช้ [Get user](../users/get.md)

### รูปแบบ error

Error ทุกแบบอยู่ใน key `error`

| Field | Type | คำอธิบาย |
|---|---|---|
| `error.code` | string | รหัสคงที่ ใช้เช็กเงื่อนไขในโค้ด |
| `error.message` | string | คำอธิบายสำหรับคนอ่าน ข้อความอาจเปลี่ยนได้ |
| `error.details` | array | มีเฉพาะ `VALIDATION_ERROR` กรณีอื่นไม่มี key นี้ |
| `error.details[].field` | string | parameter ที่ไม่ผ่าน |
| `error.details[].message` | string | สาเหตุที่ไม่ผ่าน |

Error ที่ไม่ได้กำหนด `code` ไว้จะใช้ชื่อของ status แทน เช่น `404` เป็น `NOT_FOUND`

### 400 Bad Request

#### `VALIDATION_ERROR`

ข้อความที่เป็นไปได้ใน `details`:

| `field` | สาเหตุ | `message` |
|---|---|---|
| `userId` | ไม่ใช่ UUID ที่ถูกรูปแบบ | `User id must be a valid UUID` |

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "userId",
        "message": "User id must be a valid UUID"
      }
    ]
  }
}
```

### 401 Unauthorized

#### `UNAUTHENTICATED`

เหมือน [Me](../auth/me.md#401-unauthorized) ทุกประการ client ต้องลบ token ที่เก็บไว้แล้วให้ผู้ใช้ login ใหม่

ตรวจ token ก่อนตรวจ `userId` ถ้าไม่ได้ส่ง token จะได้ `401` แม้ `userId` จะผิดรูปแบบก็ตาม

Response มี header `WWW-Authenticate: Bearer`

```json
{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Access token is missing"
  }
}
```

### 404 Not Found

#### `USER_NOT_FOUND`

`userId` ถูกรูปแบบแต่ไม่มีผู้ใช้รหัสนี้ เช่น ไม่เคยมีอยู่ หรือบัญชีถูกลบไปแล้ว

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```

### 500 Internal Server Error

#### `INTERNAL_SERVER_ERROR`

```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "Internal server error"
  }
}
```
