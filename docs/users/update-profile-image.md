# Update profile image

อัปโหลดรูปโปรไฟล์ของผู้ใช้ที่เข้าสู่ระบบอยู่ รูปถูกเก็บที่ Cloudinary แล้วบันทึก URL ไว้ที่โปรไฟล์ แก้ได้เฉพาะรูปของตัวเอง

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `PUT` |
| Path | `/users/me/profile-image` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ส่ง body แบบ `multipart/form-data` ที่มีไฟล์รูปหนึ่งไฟล์ใน field `image` และส่ง access token ใน header `Authorization` แบบ Bearer:

```http
PUT /users/me/profile-image HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: multipart/form-data; boundary=----boundary

------boundary
Content-Disposition: form-data; name="image"; filename="avatar.jpg"
Content-Type: image/jpeg

<binary>
------boundary--
```

ตัวอย่างด้วย curl:

```bash
curl -X PUT http://localhost:8000/users/me/profile-image \
  -H "Authorization: Bearer <access-token>" \
  -F image=@avatar.jpg
```

| Field | Type | Required | เงื่อนไข |
|---|---|---|---|
| `image` | file | ใช่ | JPEG, PNG หรือ WebP ขนาดไม่เกิน 5 MB |

ชนิดไฟล์ตรวจจากเนื้อไฟล์ (magic bytes) ไม่ได้ดูจากนามสกุลหรือ `Content-Type` ที่ client ส่งมา ไฟล์ข้อความที่เปลี่ยนนามสกุลเป็น `.jpg` จึงไม่ผ่าน

| Header | Required | เงื่อนไข |
|---|---|---|
| `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |
| `Content-Type` | ใช่ | `multipart/form-data` พร้อม `boundary` ส่วนใหญ่ client (curl, `FormData`) ตั้งให้เอง |

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | อัปโหลดและบันทึกสำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_ERROR` | ไม่มีไฟล์ หรือไฟล์ไม่ใช่ JPEG, PNG, WebP |
| [`400 Bad Request`](#bad_request) | `BAD_REQUEST` | ส่งไฟล์มาใน field อื่นที่ไม่ใช่ `image` |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`413 Payload Too Large`](#413-payload-too-large) | `PAYLOAD_TOO_LARGE` | ไฟล์ใหญ่เกิน 5 MB |
| [`502 Bad Gateway`](#502-bad-gateway) | `IMAGE_UPLOAD_FAILED` | อัปโหลดไป Cloudinary ไม่สำเร็จ |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

ลำดับการตรวจ: token → ขนาดไฟล์ → มีไฟล์และชนิดไฟล์ → อัปโหลด เช่น ไม่ได้ส่ง token จะได้ `401` แม้ไฟล์จะใหญ่เกินก็ตาม

### 200 OK

คืนโปรไฟล์สาธารณะที่อัปเดตแล้วใน key `data` รูปแบบเดียวกับ [Get user](get.md#200-ok) ทุก field

Response มี header `Cache-Control: no-store`

```json
{
  "data": {
    "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "displayName": null,
    "bio": null,
    "profileImageUrl": "https://res.cloudinary.com/<cloud-name>/image/upload/v1764750000/fakebuck/users/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d/profile.jpg",
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:30:00.000Z"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.profileImageUrl` | string | URL รูปใหม่ (HTTPS) |
| field อื่น | | เหมือน [Get user](get.md#200-ok) |

ผู้ใช้แต่ละคนมีรูปโปรไฟล์บน Cloudinary ได้รูปเดียว อัปโหลดใหม่จะแทนที่รูปเดิม ไม่เก็บรูปเก่าไว้ ตัวเลข version ใน URL (`v1764750000`) เปลี่ยนทุกครั้งที่อัปโหลด client จึงควรใช้ URL จาก response นี้ หรือโหลดโปรไฟล์ใหม่ แทน URL ที่เก็บไว้ก่อนหน้า

### รูปแบบ error

เหมือน [Get user](get.md#รูปแบบ-error) โดย `error.details[].field` ของ endpoint นี้คือ field ใน form (`image`)

### 400 Bad Request

#### `VALIDATION_ERROR`

ข้อความที่เป็นไปได้ใน `details`:

| `field` | สาเหตุ | `message` |
|---|---|---|
| `image` | ไม่มีไฟล์ใน field `image` รวมถึงส่ง body ที่ไม่ใช่ multipart | `Image is required` |
| `image` | ไม่ใช่ JPEG, PNG หรือ WebP | `Image must be a JPEG, PNG or WebP file` |

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "image",
        "message": "Image must be a JPEG, PNG or WebP file"
      }
    ]
  }
}
```

#### `BAD_REQUEST`

ส่งไฟล์มาใน field ที่ไม่ใช่ `image` หรือส่งมากกว่าหนึ่งไฟล์ multer ปฏิเสธก่อนตรวจอย่างอื่น ไม่มี `details` ท้าย `message` คือชื่อ field ที่ส่งมา

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Unexpected file field - avatar"
  }
}
```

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

### 413 Payload Too Large

#### `PAYLOAD_TOO_LARGE`

ไฟล์ใหญ่เกิน 5 MB เซิร์ฟเวอร์หยุดรับไฟล์ทันทีที่เกิน ไม่มีการอัปโหลดไป Cloudinary

```json
{
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "File too large"
  }
}
```

client ควรเช็กขนาดก่อนส่ง จะได้ไม่ต้องรอส่งไฟล์ใหญ่จนโดนปฏิเสธ

### 502 Bad Gateway

#### `IMAGE_UPLOAD_FAILED`

ไฟล์ผ่านการตรวจแล้ว แต่ Cloudinary ตอบ error หรือติดต่อไม่ได้ โปรไฟล์ไม่ถูกแก้ รูปเดิมยังอยู่

```json
{
  "error": {
    "code": "IMAGE_UPLOAD_FAILED",
    "message": "Image upload failed"
  }
}
```

ปัญหาอยู่ที่บริการภายนอก ไม่ใช่ที่ไฟล์ client ให้ผู้ใช้ลองใหม่ได้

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
