# Incoming friend requests

ดูรายการคำขอเป็นเพื่อนที่ผู้ใช้คนอื่นส่งมาหาผู้ใช้ที่ login อยู่ และยังรอตอบ

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `GET` |
| Path | `/friends/requests/incoming` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ไม่มี body, path parameter และ query string ส่งแค่ access token ใน header `Authorization` แบบ Bearer:

```http
GET /friends/requests/incoming HTTP/1.1
Authorization: Bearer <access-token>
```

| Header | Required | เงื่อนไข |
|---|---|---|
| `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | สำเร็จ |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

### 200 OK

คืน array ของคำขอใน key `data` เรียงจากคำขอใหม่สุดไปเก่าสุด ถ้าไม่มีคำขอเลยจะได้ array ว่าง `[]`

ยังไม่มีการแบ่งหน้า คืนคำขอทั้งหมดในครั้งเดียว

Response มี header `Cache-Control: no-store` เพื่อให้เห็นรายการล่าสุดเสมอ

```json
{
  "data": [
    {
      "user": {
        "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
        "displayName": null,
        "profileImageUrl": "https://res.cloudinary.com/demo/image/upload/v1764750000/fakebuck/users/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d/profile.jpg"
      },
      "requestedAt": "2026-12-03T08:15:00.000Z"
    }
  ]
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data[].user.id` | string (UUID v7) | รหัสผู้ใช้ที่ส่งคำขอมา ใช้กับ [Accept](accept-request.md) และ [Reject](reject-request.md) |
| `data[].user.displayName` | string \| null | ชื่อที่แสดง |
| `data[].user.profileImageUrl` | string \| null | URL รูปโปรไฟล์ |
| `data[].requestedAt` | string (ISO 8601, UTC) | เวลาที่ส่งคำขอ |

`user` มีเฉพาะ field ด้านบน ถ้าต้องการโปรไฟล์เต็มให้ใช้ [Get user](../users/get.md)

### รูปแบบ error

Error ทุกแบบอยู่ใน key `error`

| Field | Type | คำอธิบาย |
|---|---|---|
| `error.code` | string | รหัสคงที่ ใช้เช็กเงื่อนไขในโค้ด |
| `error.message` | string | คำอธิบายสำหรับคนอ่าน ข้อความอาจเปลี่ยนได้ |

Error ที่ไม่ได้กำหนด `code` ไว้จะใช้ชื่อของ status แทน เช่น `404` เป็น `NOT_FOUND`

### 401 Unauthorized

#### `UNAUTHENTICATED`

เหมือน [Me](../auth/me.md#401-unauthorized) ทุกประการ client ต้องลบ token ที่เก็บไว้แล้วให้ผู้ใช้ login ใหม่

Response มี header `WWW-Authenticate: Bearer`

```json
{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Access token is missing"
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
