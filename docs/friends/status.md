# Friendship status

ดูสถานะความสัมพันธ์ระหว่างผู้ใช้ที่ login อยู่กับผู้ใช้อีกคน จากมุมของผู้ใช้ที่ login อยู่ ใช้เลือกว่าจะแสดงปุ่มอะไรบนหน้าโปรไฟล์ของอีกฝ่าย

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `GET` |
| Path | `/friends/status/:userId` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ไม่มี body และ query string ส่งรหัสผู้ใช้อีกฝ่ายใน path และส่ง access token ใน header `Authorization` แบบ Bearer:

```http
GET /friends/status/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d HTTP/1.1
Authorization: Bearer <access-token>
```

| Path parameter | Type | เงื่อนไข |
|---|---|---|
| `userId` | string (UUID) | รหัสผู้ใช้อีกฝ่าย ต้องเป็น UUID ที่ถูกรูปแบบ ตัวพิมพ์เล็กหรือใหญ่ก็ได้ และต้องไม่ใช่ตัวเอง |

| Header | Required | เงื่อนไข |
|---|---|---|
| `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | สำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_ERROR` | `userId` ไม่ใช่ UUID |
| [`400 Bad Request`](#400-bad-request) | `CANNOT_FRIEND_SELF` | `userId` เป็นของตัวเอง |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`404 Not Found`](#404-not-found) | `USER_NOT_FOUND` | ไม่พบผู้ใช้ที่มีรหัสนี้ |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

ลำดับการตรวจ: token → รูปแบบ `userId` → เป็นตัวเองหรือไม่ → มีผู้ใช้นี้หรือไม่

### 200 OK

คืนสถานะใน key `data`

Response มี header `Cache-Control: no-store` เพื่อให้เห็นสถานะล่าสุดเสมอ

```json
{
  "data": {
    "userId": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "status": "INCOMING_REQUEST"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.userId` | string (UUID v7) | รหัสผู้ใช้อีกฝ่าย เป็นตัวพิมพ์เล็กเสมอ แม้ request จะส่งตัวพิมพ์ใหญ่มา |
| `data.status` | string | ค่าใดค่าหนึ่งในตารางด้านล่าง |

| `status` | ความหมาย | สิ่งที่ผู้ใช้ที่ login อยู่ทำได้ |
|---|---|---|
| `NONE` | ยังไม่มีความสัมพันธ์ | [ส่งคำขอ](send-request.md) |
| `OUTGOING_REQUEST` | ผู้ใช้ที่ login อยู่ส่งคำขอไปแล้ว รออีกฝ่ายตอบ | [ยกเลิกคำขอ](cancel-request.md) |
| `INCOMING_REQUEST` | อีกฝ่ายส่งคำขอมา รอผู้ใช้ที่ login อยู่ตอบ | [ยอมรับ](accept-request.md) หรือ [ปฏิเสธ](reject-request.md) |
| `FRIENDS` | เป็นเพื่อนกันแล้ว | [เลิกเป็นเพื่อน](unfriend.md) |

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

#### `CANNOT_FRIEND_SELF`

`userId` เป็นรหัสของผู้ใช้ที่ login อยู่เอง ไม่ว่าจะส่งเป็นตัวพิมพ์เล็กหรือใหญ่ client ไม่ควรเรียก endpoint นี้บนหน้าโปรไฟล์ของตัวเอง

```json
{
  "error": {
    "code": "CANNOT_FRIEND_SELF",
    "message": "Cannot be friends with yourself"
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
