# Get user

ดึงโปรไฟล์สาธารณะของผู้ใช้หนึ่งคนจากรหัสผู้ใช้ ใช้แสดงหน้าโปรไฟล์ของใครก็ได้ รวมถึงของตัวเอง

> **สถานะ:** ใช้งานได้แล้ว

## Endpoint

| | |
|---|---|
| Method | `GET` |
| Path | `/users/:id` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ไม่มี body และ query string ส่งรหัสผู้ใช้ใน path และส่ง access token ใน header `Authorization` แบบ Bearer:

```http
GET /users/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d HTTP/1.1
Authorization: Bearer <access-token>
```

| Path parameter | Type | เงื่อนไข |
|---|---|---|
| `id` | string (UUID) | ต้องเป็น UUID ที่ถูกรูปแบบ ตัวพิมพ์เล็กหรือใหญ่ก็ได้ |

| Header | Required | เงื่อนไข |
|---|---|---|
| `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | สำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_ERROR` | `id` ไม่ใช่ UUID |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`404 Not Found`](#404-not-found) | `USER_NOT_FOUND` | ไม่พบผู้ใช้ที่มีรหัสนี้ |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

### 200 OK

คืนโปรไฟล์สาธารณะใน key `data` โดยมีเฉพาะ field ด้านล่าง ไม่มีอีเมล รหัสผ่าน หรือ password hash

ได้ข้อมูลชุดเดียวกันเสมอ ไม่ว่าจะเป็นโปรไฟล์ของตัวเองหรือของคนอื่น ถ้าต้องการอีเมลของตัวเองให้ใช้ [Me](../auth/me.md)

Response มี header `Cache-Control: no-store` เพื่อให้เห็นโปรไฟล์ล่าสุดเสมอ

```json
{
  "data": {
    "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:30:00.000Z"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.id` | string (UUID v7) | รหัสผู้ใช้ เป็นตัวพิมพ์เล็กเสมอ แม้ request จะส่งตัวพิมพ์ใหญ่มา |
| `data.displayName` | string \| null | ชื่อที่แสดง |
| `data.bio` | string \| null | ข้อความแนะนำตัว |
| `data.profileImageUrl` | string \| null | URL รูปโปรไฟล์ |
| `data.coverImageUrl` | string \| null | URL รูปปก |
| `data.createdAt` | string (ISO 8601, UTC) | เวลาที่สมัคร ใช้แสดง "เข้าร่วมเมื่อ" |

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
| `id` | ไม่ใช่ UUID ที่ถูกรูปแบบ | `User id must be a valid UUID` |

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "id",
        "message": "User id must be a valid UUID"
      }
    ]
  }
}
```

### 401 Unauthorized

#### `UNAUTHENTICATED`

เหมือน [Me](../auth/me.md#401-unauthorized) ทุกประการ client ต้องลบ token ที่เก็บไว้แล้วให้ผู้ใช้ login ใหม่

ตรวจ token ก่อนตรวจ `id` ถ้าไม่ได้ส่ง token จะได้ `401` แม้ `id` จะผิดรูปแบบก็ตาม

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

`id` ถูกรูปแบบแต่ไม่มีผู้ใช้รหัสนี้ เช่น ไม่เคยมีอยู่ หรือบัญชีถูกลบไปแล้ว

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```

ต่างจาก `401` ของ token ที่หาเจ้าของไม่เจอ: ตรงนี้ปัญหาอยู่ที่ผู้ใช้ที่ขอดู ไม่ใช่ผู้ใช้ที่ login อยู่ client จึงไม่ต้อง logout แค่แสดงหน้า "ไม่พบผู้ใช้"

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
