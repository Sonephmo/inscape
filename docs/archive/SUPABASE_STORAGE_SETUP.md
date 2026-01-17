# Supabase Storage 버켓 설정 가이드

## 개요

선택된 이미지를 Supabase Storage에 영구 저장하기 위한 버켓 설정 가이드입니다.

---

## 1. Supabase Dashboard에서 버켓 생성

### 1.1 Storage 메뉴로 이동

1. Supabase Dashboard (https://supabase.com/dashboard) 접속
2. 프로젝트 선택
3. 왼쪽 메뉴에서 **Storage** 클릭

### 1.2 `selected-image` 버켓 생성

1. **"New bucket"** 버튼 클릭
2. 다음과 같이 설정:

```
Name: selected-image
Public bucket: ✅ (체크)
File size limit: 5 MB (또는 필요에 따라 조정)
Allowed MIME types: image/png, image/jpeg, image/webp
```

3. **"Save"** 버튼 클릭

---

## 2. 버켓 정책 설정 (RLS)

버켓을 공개 읽기 가능하도록 설정합니다.

### 2.1 정책 추가

1. 생성한 `selected-image` 버켓 옆의 **⋮** (더보기) 메뉴 클릭
2. **"Policies"** 선택
3. **"New Policy"** 클릭
4. **"For full customization"** 선택
5. 다음 정책 추가:

#### 공개 읽기 정책 (Public Read)

```sql
-- Policy name: Public Read Access
-- Operation: SELECT

-- Allow public read access
CREATE POLICY "Public Read Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'selected-image');
```

#### 서비스 역할 쓰기 정책 (Service Write)

```sql
-- Policy name: Service Role Write Access
-- Operation: INSERT

-- Allow authenticated service role to upload
CREATE POLICY "Service Role Write Access"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'selected-image' AND
  auth.role() = 'service_role'
);
```

#### 서비스 역할 업데이트 정책 (Service Update)

```sql
-- Policy name: Service Role Update Access
-- Operation: UPDATE

-- Allow authenticated service role to update
CREATE POLICY "Service Role Update Access"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'selected-image' AND
  auth.role() = 'service_role'
);
```

#### 서비스 역할 삭제 정책 (Service Delete)

```sql
-- Policy name: Service Role Delete Access
-- Operation: DELETE

-- Allow authenticated service role to delete
CREATE POLICY "Service Role Delete Access"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'selected-image' AND
  auth.role() = 'service_role'
);
```

---

## 3. 환경 변수 확인

`.env.local` 파일에 다음 환경 변수가 설정되어 있는지 확인:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # ⚠️ 중요: 서버 사이드 전용!
```

**중요:** `SUPABASE_SERVICE_ROLE_KEY`는 절대 클라이언트에 노출되면 안 됩니다!

---

## 4. 폴더 구조

선택된 이미지는 다음과 같은 구조로 저장됩니다:

```
selected-image/
├── {sessionId}/
│   ├── {imageId}.png
│   ├── {imageId}.jpg
│   └── ...
└── ...
```

예시:
```
selected-image/
└── 5e6cc2e5-ef1b-44ee-b5c8-570c971c2a65/
    ├── a1b2c3d4-e5f6-7890-abcd-ef1234567890.png
    └── b2c3d4e5-f6g7-8901-bcde-f12345678901.png
```

---

## 5. 테스트

### 5.1 이미지 선택 흐름 테스트

1. 설문 완료 후 `/loading` 페이지에서 이미지 생성
2. `/select` 페이지에서 4개 이미지 중 하나 선택
3. 선택 시 다음이 수행됨:
   - Fal.ai URL에서 이미지 다운로드
   - Supabase Storage `selected-image` 버켓에 업로드
   - DB에 `storage_path` 및 `thumbnail_url` 업데이트
   - `selected: true` 플래그 설정
4. `/result` 페이지에서 Supabase Storage URL로 이미지 표시

### 5.2 터미널 로그 확인

이미지 선택 시 다음과 같은 로그가 나타나야 합니다:

```
🎯 [POST /api/image/select] Starting selection process...
  - Session ID: 5e6cc2e5-ef1b-44ee-b5c8-570c971c2a65
  - Image ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
  ✓ Image found: https://fal.media/.../image.png
💾 [saveSelectedImageToStorage] Starting...
  - Session ID: 5e6cc2e5-ef1b-44ee-b5c8-570c971c2a65
  - Image ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
  - Source URL: https://fal.media/.../image.png
  - Target path: selected-image/5e6cc2e5-.../a1b2c3d4-....png
📥 [copyImageToStorage] Downloading image from: https://fal.media/.../image.png
  ✓ Image downloaded: { size: '1234.56 KB', contentType: 'image/png' }
📤 [copyImageToStorage] Uploading to bucket: selected-image / 5e6cc2e5-.../a1b2c3d4-....png
  ✓ Uploaded successfully: 5e6cc2e5-.../a1b2c3d4-....png
  ✓ Public URL: https://your-project.supabase.co/storage/v1/object/public/selected-image/...
✅ [saveSelectedImageToStorage] Success!
  - Supabase URL: https://your-project.supabase.co/storage/v1/object/public/selected-image/...
🎯 [selectImage] Selecting image: { imageId: '...', sessionId: '...' }
  ✓ All images deselected for session
  ✓ Image selected: [...]
  ✓ Selection verified: { id: '...', selected: true }
  ✓ Storage path updated in DB
✅ [POST /api/image/select] Selection complete!
```

### 5.3 Supabase Dashboard에서 확인

1. Supabase Dashboard → Storage → `selected-image` 버켓
2. 업로드된 이미지 파일 확인
3. 파일 클릭 → **"Get URL"** → 공개 URL 확인 및 브라우저에서 열기 테스트

---

## 6. 트러블슈팅

### 문제 1: "Failed to fetch image" 에러

**원인:** Fal.ai URL이 만료되었거나 접근 불가
**해결:** 
- Fal.ai URL이 유효한지 확인
- 네트워크 방화벽 설정 확인

### 문제 2: "Upload error: new row violates row-level security policy"

**원인:** RLS 정책이 올바르게 설정되지 않음
**해결:**
- `service_role` 키를 사용 중인지 확인 (`SUPABASE_SERVICE_ROLE_KEY`)
- RLS 정책에서 `auth.role() = 'service_role'` 조건 확인

### 문제 3: "Bucket not found"

**원인:** 버켓 이름이 잘못되었거나 존재하지 않음
**해결:**
- Supabase Dashboard에서 `selected-image` 버켓 존재 여부 확인
- 코드에서 버켓 이름 오타 확인 (`src/lib/storage/images.ts`)

### 문제 4: 이미지가 표시되지 않음

**원인:** 공개 읽기 정책이 설정되지 않음
**해결:**
- "Public Read Access" 정책이 활성화되어 있는지 확인
- 버켓 설정에서 "Public bucket" 옵션이 체크되어 있는지 확인

---

## 7. 보안 고려사항

### 7.1 환경 변수 관리

- ⚠️ **절대** `SUPABASE_SERVICE_ROLE_KEY`를 클라이언트 코드에 노출하지 마세요
- `.env.local` 파일을 `.gitignore`에 추가하세요
- CI/CD 환경에서는 환경 변수를 안전하게 관리하세요

### 7.2 업로드 제한

- 파일 크기 제한 (권장: 5MB)
- 허용된 MIME 타입만 업로드 (`image/png`, `image/jpeg`, `image/webp`)
- 세션별로 하나의 이미지만 선택 가능하도록 제한

### 7.3 정리 작업 (선택사항)

오래된 이미지를 정기적으로 삭제하려면:

```typescript
// 예시: 90일 이상 된 이미지 삭제
// src/app/api/cron/cleanup-images/route.ts (구현 필요)
```

---

## 8. 요약

✅ **구현 완료:**
- `selected-image` 버켓 생성 및 공개 읽기 설정
- 이미지 선택 시 Supabase Storage에 자동 저장
- DB에 `storage_path` 및 `thumbnail_url` 업데이트
- `/result` 페이지에서 Supabase Storage URL 우선 사용

🔄 **워크플로우:**
1. 사용자가 이미지 선택
2. Fal.ai URL에서 다운로드
3. Supabase Storage에 업로드
4. DB 업데이트 (`selected: true`, `storage_path`, `thumbnail_url`)
5. `/result` 페이지에서 Supabase URL로 표시

🎉 **완료!** 이제 선택된 이미지가 안전하게 Supabase Storage에 저장됩니다.

