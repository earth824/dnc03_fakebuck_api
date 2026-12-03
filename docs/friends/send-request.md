# Send friend request

ส่งคำขอเป็นเพื่อนจากผู้ใช้ที่ login อยู่ไปหาผู้ใช้อีกคน คำขอจะอยู่ในสถานะรอตอบจนกว่าอีกฝ่ายจะยอมรับหรือปฏิเสธ หรือผู้ส่งยกเลิกเอง

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `POST` |
| Path | `/friends/requests/:userId` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ไม่มี body และ query string ส่งรหัสผู้ใช้ที่จะขอเป็นเพื่อนใน path และส่ง access token ใน header `Authorization` แบบ Bearer:

```http
POST /friends/requests/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d HTTP/1.1
Authorization: Bearer <access-token>
```

| Path parameter | Type | เงื่อนไข |
|---|---|---|
| `userId` | string (UUID) | รหัสผู้ใช้ที่จะขอเป็นเพื่อน ต้องเป็น UUID ที่ถูกรูปแบบ ตัวพิมพ์เล็กหรือใหญ่ก็ได้ และต้องไม่ใช่ตัวเอง |

| Header | Required | เงื่อนไข |
|---|---|---|
| `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

Body ที่ส่งมาจะถูกเพิกเฉย

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`201 Created`](#201-created) | – | ส่งคำขอสำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_ERROR` | `userId` ไม่ใช่ UUID |
| [`400 Bad Request`](#400-bad-request) | `CANNOT_FRIEND_SELF` | `userId` เป็นของตัวเอง |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`404 Not Found`](#404-not-found) | `USER_NOT_FOUND` | ไม่พบผู้ใช้ที่มีรหัสนี้ |
| [`409 Conflict`](#409-conflict) | `FRIEND_REQUEST_ALREADY_EXISTS` | มีคำขอที่รอตอบระหว่างสองคนนี้อยู่แล้ว ไม่ว่าใครเป็นคนส่ง |
| [`409 Conflict`](#409-conflict) | `ALREADY_FRIENDS` | เป็นเพื่อนกันอยู่แล้ว |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

ลำดับการตรวจ: token → รูปแบบ `userId` → เป็นตัวเองหรือไม่ → มีผู้ใช้นี้หรือไม่ → มีคำขอหรือเป็นเพื่อนกันอยู่แล้วหรือไม่ เจอข้อแรกที่ไม่ผ่านก็ตอบ error นั้นทันที

### 201 Created

คืนสถานะความสัมพันธ์ใหม่จากมุมของผู้ใช้ที่ login อยู่ใน key `data` รูปแบบเดียวกับ [Friendship status](status.md)

```json
{
  "data": {
    "userId": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "status": "OUTGOING_REQUEST"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.userId` | string (UUID v7) | รหัสผู้ใช้อีกฝ่าย เป็นตัวพิมพ์เล็กเสมอ แม้ request จะส่งตัวพิมพ์ใหญ่มา |
| `data.status` | string | เป็น `OUTGOING_REQUEST` เสมอ แปลว่าผู้ใช้ที่ login อยู่ส่งคำขอไปแล้วและรออีกฝ่ายตอบ |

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

`userId` เป็นรหัสของผู้ใช้ที่ login อยู่เอง ไม่ว่าจะส่งเป็นตัวพิมพ์เล็กหรือใหญ่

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

### 409 Conflict

#### `FRIEND_REQUEST_ALREADY_EXISTS`

มีคำขอที่รอตอบระหว่างสองคนนี้อยู่แล้ว เกิดได้ 2 แบบ:

- ผู้ใช้ที่ login อยู่เคยส่งคำขอไปแล้ว ถ้าจะส่งใหม่ต้อง [ยกเลิก](cancel-request.md) ก่อน
- อีกฝ่ายส่งคำขอมาก่อนแล้ว ให้ใช้ [Accept friend request](accept-request.md) แทน

ใช้ [Friendship status](status.md) ดูได้ว่าเป็นแบบไหน (`OUTGOING_REQUEST` หรือ `INCOMING_REQUEST`)

```json
{
  "error": {
    "code": "FRIEND_REQUEST_ALREADY_EXISTS",
    "message": "Friend request already exists"
  }
}
```

#### `ALREADY_FRIENDS`

สองคนนี้เป็นเพื่อนกันอยู่แล้ว

```json
{
  "error": {
    "code": "ALREADY_FRIENDS",
    "message": "Already friends"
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
