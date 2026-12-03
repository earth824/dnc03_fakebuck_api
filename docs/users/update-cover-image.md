# Update cover image

อัปโหลดรูปหน้าปกของผู้ใช้ที่เข้าสู่ระบบอยู่ รูปถูกเก็บที่ Cloudinary แล้วบันทึก URL ไว้ที่โปรไฟล์ แก้ได้เฉพาะรูปของตัวเอง

ทำงานเหมือน [Update profile image](update-profile-image.md) ทุกอย่าง ต่างกันแค่ path และ field ที่ถูกแก้ (`coverImageUrl`)

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `PUT` |
| Path | `/users/me/cover-image` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ส่ง body แบบ `multipart/form-data` ที่มีไฟล์รูปหนึ่งไฟล์ใน field `image` และส่ง access token ใน header `Authorization` แบบ Bearer:

```bash
curl -X PUT http://localhost:8000/users/me/cover-image \
  -H "Authorization: Bearer <access-token>" \
  -F image=@cover.jpg
```

| Field | Type | Required | เงื่อนไข |
|---|---|---|---|
| `image` | file | ใช่ | JPEG, PNG หรือ WebP ขนาดไม่เกิน 5 MB |

ชนิดไฟล์ตรวจจากเนื้อไฟล์ (magic bytes) เหมือน [Update profile image](update-profile-image.md#request) header ที่ต้องส่งก็เหมือนกัน

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | อัปโหลดและบันทึกสำเร็จ |
| [`400 Bad Request`](update-profile-image.md#400-bad-request) | `VALIDATION_ERROR` | ไม่มีไฟล์ หรือไฟล์ไม่ใช่ JPEG, PNG, WebP |
| [`400 Bad Request`](update-profile-image.md#bad_request) | `BAD_REQUEST` | ส่งไฟล์มาใน field อื่นที่ไม่ใช่ `image` |
| [`401 Unauthorized`](update-profile-image.md#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`413 Payload Too Large`](update-profile-image.md#413-payload-too-large) | `PAYLOAD_TOO_LARGE` | ไฟล์ใหญ่เกิน 5 MB |
| [`502 Bad Gateway`](update-profile-image.md#502-bad-gateway) | `IMAGE_UPLOAD_FAILED` | อัปโหลดไป Cloudinary ไม่สำเร็จ |
| [`500 Internal Server Error`](update-profile-image.md#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

Error ทุกตัว ทั้งข้อความ ตัวอย่าง และลำดับการตรวจ เหมือน [Update profile image](update-profile-image.md#responses)

### 200 OK

คืนโปรไฟล์สาธารณะที่อัปเดตแล้วใน key `data` รูปแบบเดียวกับ [Get user](get.md#200-ok) ทุก field

Response มี header `Cache-Control: no-store`

```json
{
  "data": {
    "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": "https://res.cloudinary.com/<cloud-name>/image/upload/v1764750000/fakebuck/users/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d/cover.jpg",
    "createdAt": "2026-12-01T05:30:00.000Z"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.coverImageUrl` | string | URL รูปใหม่ (HTTPS) |
| field อื่น | | เหมือน [Get user](get.md#200-ok) |

ผู้ใช้แต่ละคนมีรูปหน้าปกบน Cloudinary ได้รูปเดียว อัปโหลดใหม่จะแทนที่รูปเดิม ไม่เก็บรูปเก่าไว้ ตัวเลข version ใน URL เปลี่ยนทุกครั้งที่อัปโหลด client จึงควรใช้ URL จาก response นี้ หรือโหลดโปรไฟล์ใหม่

รูปหน้าปกแสดงในอัตราส่วนประมาณ 2.7 : 1 API ไม่ครอปหรือบังคับขนาดให้ รูปที่สัดส่วนต่างไปจะถูก client ตัดขอบตอนแสดง
