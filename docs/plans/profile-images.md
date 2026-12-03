# Plan: อัปโหลดรูปโปรไฟล์และรูปหน้าปก (ฝั่ง API)

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement
>
> ส่วนของ web อยู่ใน repo web ที่ `docs/plans/profile-images.md`

## ที่มา

หน้า `/profile/[userId]` ใน web แสดง `profileImageUrl` และ `coverImageUrl` ได้แล้ว คอลัมน์ทั้งสองอยู่ในตาราง `users` ตั้งแต่ migration แรก (`profile_image_url`, `cover_image_url`, nullable) แต่ยังไม่มี endpoint ให้ตั้งค่ารูป

เป้าหมาย: เจ้าของโปรไฟล์อัปโหลดรูปได้ ระบบเก็บไฟล์ไว้ที่ Cloudinary และบันทึก URL ลง DB

## การตัดสินใจ

| เรื่อง | เลือก | เหตุผล |
|---|---|---|
| เส้นทางไฟล์ | Browser → Server Action (web) → **API** → Cloudinary | เข้ากับ BFF ที่มีอยู่ ความลับของ Cloudinary อยู่ที่ API ที่เดียว |
| รูปเก่า | **เขียนทับ public_id คงที่ต่อ user** | ไม่ต้องเพิ่มคอลัมน์หรือ migration ไม่ต้องลบรูปเอง URL ใหม่มี version ใหม่จึงไม่ติด cache |
| Library | `cloudinary` (Node SDK v2) | `@nestjs/storage` ไม่มี driver ของ Cloudinary |

public_id ที่ใช้:
- รูปโปรไฟล์: `fakebuck/users/{userId}/profile`
- รูปหน้าปก: `fakebuck/users/{userId}/cover`

อัปโหลดด้วย `overwrite: true` และ `invalidate: true` (ล้าง CDN cache ของรูปเดิม)

## Endpoints

| Method | Path | ใช้ทำอะไร |
|---|---|---|
| `PUT` | `/users/me/profile-image` | ตั้งรูปโปรไฟล์ของผู้ใช้ที่ login อยู่ |
| `PUT` | `/users/me/cover-image` | ตั้งรูปหน้าปกของผู้ใช้ที่ login อยู่ |

- ต้องส่ง access token (global `AccessTokenGuard` เดิม) ใช้ `@CurrentUser()` หา user จึงแก้ได้เฉพาะของตัวเอง
- Body เป็น `multipart/form-data` field ชื่อ `image`
- รับเฉพาะ `image/jpeg`, `image/png`, `image/webp` ตรวจจาก magic bytes ไม่ใช่นามสกุลไฟล์
- ขนาดไม่เกิน 5 MB
- 200 ตอบ `{ data: UserProfileDto }` (ใช้ `toUserProfileDto` เดิม) พร้อม `Cache-Control: no-store`

### Responses

| Status | `error.code` | เมื่อไร |
|---|---|---|
| 200 | — | อัปโหลดและบันทึกสำเร็จ |
| 400 | `VALIDATION_ERROR` | ไม่มีไฟล์ หรือชนิดไฟล์ไม่รองรับ `details[].field` เป็น `image` |
| 400 | `BAD_REQUEST` | ส่งไฟล์มาใน field อื่นที่ไม่ใช่ `image` (multer: `Unexpected file field - <field>`) |
| 401 | `UNAUTHENTICATED` | ไม่มี token หรือ token ไม่ถูกต้อง |
| 413 | `PAYLOAD_TOO_LARGE` | ไฟล์ใหญ่เกิน 5 MB (multer ตัดก่อนเข้า handler) |
| 502 | `IMAGE_UPLOAD_FAILED` | Cloudinary ตอบ error หรือติดต่อไม่ได้ |
| 500 | `INTERNAL_SERVER_ERROR` | ข้อผิดพลาดอื่น |

400 สร้างด้วย `validationExceptionFactory` เดิม เพื่อให้ web ใช้ `toFieldErrors` ได้เหมือน endpoint อื่น

## โครงสร้างโค้ด

แยก layer ตามที่ตกลงกันไว้: ใช้ type ของเราเอง domain ไม่รู้จัก HTTP และไม่รู้จัก Cloudinary

### `src/image-storage/` (module ใหม่)

| ไฟล์ | หน้าที่ |
|---|---|
| `image-storage.ts` | abstract class `ImageStorage` มี `upload(file: ImageFile, publicId: string): Promise<{ url: string }>` และ type `ImageFile { buffer: Buffer; mimeType: string }` |
| `cloudinary-image-storage.ts` | implement ด้วย `uploader.upload_stream` (`overwrite: true`, `invalidate: true`, `resource_type: 'image'`) คืน `secure_url` และห่อ error ของ SDK เป็น `ImageUploadFailedError({ cause })` |
| `image-storage.module.ts` | `{ provide: ImageStorage, useClass: CloudinaryImageStorage }` แล้ว export `ImageStorage` |
| `image-storage.errors.ts` | `ImageUploadFailedError` (`IMAGE_UPLOAD_FAILED`) |

### Config

- `src/config/env.schema.ts`: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `.env.example`: เพิ่ม 3 key (ไม่ใส่ค่าจริง)
- `src/config/app-config.service.ts`: getter `cloudinary` แบบเดียวกับ `jwt`

### Error

- `src/common/error/domain.error.ts`: เพิ่ม `'IMAGE_UPLOAD_FAILED'` ใน `DomainErrorCode`
- `src/common/filter/domain-error-status.ts`: `IMAGE_UPLOAD_FAILED: HttpStatus.BAD_GATEWAY`

### User

- `src/user/user.types.ts`: `UpdateUserImagesData { profileImageUrl?: string; coverImageUrl?: string }`
- `src/user/user.repository.ts`: `updateImages(id, data)` ใช้ `userSelect` เดิม (ไม่ select `passwordHash`)
- `src/user/user.service.ts`: `updateProfileImage(userId, file)` และ `updateCoverImage(userId, file)` → `imageStorage.upload` → `repository.updateImages` → คืน `User`
- `src/user/user.controller.ts`: 2 route ใช้ `ImageFileInterceptor` + `ParseImageFilePipe` แล้วแปลง `Express.Multer.File` เป็น `ImageFile` ก่อนส่งให้ service
- `src/user/user.module.ts`: import `ImageStorageModule`

### รับไฟล์: `src/common/upload/image-upload.ts`

ใช้ร่วมกันทั้ง 2 route

- `ImageFileInterceptor` = `FileInterceptor('image', { limits: { fileSize: 5 MB } })` เก็บไฟล์ใน memory
- `ParseImageFilePipe` เช็คว่ามีไฟล์ แล้วใช้ `FileTypeValidator` ตรวจชนิดจาก magic bytes ไม่ใช้ `ParseFilePipe` เพราะ error ตอนไม่มีไฟล์เป็นแค่ข้อความ `File is required` ซึ่งต้องเทียบ string ถึงจะเปลี่ยนข้อความได้

### Packages

- `cloudinary`
- `file-type` (`FileTypeValidator` import ตอนตรวจ ถ้าไม่มีจะปฏิเสธทุกไฟล์)
- dev: `@types/multer` (ตัว multer มากับ `@nestjs/platform-express` แล้ว) และเพิ่ม `multer` ใน `types` ของ `tsconfig.json`

### Docs

- `docs/users/update-profile-image.md`
- `docs/users/update-cover-image.md`

ใช้ layout เดียวกับ `docs/users/get.md`

## ลำดับการ implement

ทำทีละขั้น: ทำเฉพาะขั้นนั้น → ตรวจ (tsc, lint, curl ที่ทำได้) → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง

- [x] **1. Docs ของ 2 endpoint** สถานะ "ออกแบบแล้ว ยังไม่ได้ implement" ([update-profile-image.md](../users/update-profile-image.md), [update-cover-image.md](../users/update-cover-image.md))
- [x] **2. Config Cloudinary** env schema, `.env.example`, getter `cloudinary` แล้วผู้ใช้ใส่ key จริงใน `.env`
  - ทดสอบ: app boot ได้ และถ้าขาด key app ต้อง boot ไม่ขึ้น
- [x] **3. Route เปล่า `PUT /users/me/profile-image`** มี `FileInterceptor` + `ParseFilePipe` คืนข้อมูลไฟล์ชั่วคราว (`mimeType`, `size`)
  - ทดสอบ: curl `-F image=@...` ดู flow ของ multipart, กรณี 400 และ 413
- [x] **4. `ImageStorageModule` + Cloudinary** ต่อเข้ากับ route คืน URL ชั่วคราว (ยังไม่บันทึกลง DB)
  - ทดสอบ: เห็นรูปใน Cloudinary console และอัปซ้ำแล้วรูปเดิมถูกทับ
- [x] **5. บันทึกลง DB** `updateImages` ใน repository, method ใน service, `IMAGE_UPLOAD_FAILED` คืน `UserProfileDto`
  - ทดสอบ: `GET /users/:id` เห็น URL ใหม่ แล้วเปลี่ยนสถานะ docs เป็น "ใช้งานได้แล้ว"
- [ ] **6. `PUT /users/me/cover-image`** ใช้ชิ้นเดิมซ้ำ พร้อม docs

## การทดสอบ

- `pnpm exec tsc --noEmit` และ lint ผ่าน
- รูปถูกต้อง:
  ```bash
  curl -X PUT -H "Authorization: Bearer <token>" \
    -F image=@avatar.jpg \
    http://localhost:8000/users/me/profile-image
  ```
  ต้องได้ 200 และ `data.profileImageUrl` เป็น URL ของ `res.cloudinary.com`
- ไม่ส่งไฟล์ หรือส่งไฟล์ข้อความที่เปลี่ยนนามสกุลเป็น `.jpg` → 400 `VALIDATION_ERROR`
- ไฟล์ใหญ่เกิน 5 MB → 413 `PAYLOAD_TOO_LARGE`
- ไม่มี token → 401 `UNAUTHENTICATED`
- กรณี 401 และ validation ทดสอบได้โดยไม่ต้องสร้าง user ใน dev DB ส่วนกรณีที่ต้อง login ผู้ใช้ทดสอบเองตามขั้นตอนที่ให้
