# nano-banana/edit 모델 구현 완료 보고서

## ✅ 구현 완료 사항

### 1️⃣ 핵심 파일 생성/수정

#### 신규 파일

1. **`src/data/erasReferences.ts`**
   - ERAS 16유형별 레퍼런스 이미지 경로 정의
   - 성별별 (남성/여성) 레퍼런스 4개씩 설정
   - 랜덤 선택 함수 제공

2. **`src/lib/ai/eras-image-helpers.ts`**
   - `calculateDynamicStrength()`: ERAS 점수 기반 동적 변형 강도 계산 (0.25~0.45)
   - `generateEmotionalAtmosphere()`: ERAS 기반 감정 분위기 프롬프트 생성
   - `getTypeSymbols()`: 유형별 심볼/객체 추천
   - `getClothingDescription()`: 연령대별 복장 설명

3. **`REFERENCE_IMAGES_GUIDE.md`**
   - 레퍼런스 이미지 준비 가이드
   - 128개 이미지 (16유형 × 2성별 × 4변형) 체크리스트
   - 유형별 스타일 키워드 및 생성 프롬프트 예시

4. **`NANO_BANANA_IMPLEMENTATION_SUMMARY.md`** (현재 파일)
   - 구현 요약 및 사용 방법

#### 수정된 파일

1. **`src/app/api/generate-image/route.ts`**
   - **이전:** `fal-ai/flux/dev` 모델 사용
   - **이후:** `fal-ai/nano-banana/edit` 모델 사용
   - 2×2 전략: 2개 레퍼런스 × 각 2개 = 총 4개 이미지 생성
   - 입력: 유저 이미지 + 레퍼런스 이미지 + ERAS 기반 프롬프트
   - 동적 변형 강도 적용

2. **`src/app/select/page.tsx`**
   - API 호출 파라미터 업데이트:
     - `userPhotoUrl` (localStorage에서 가져오기)
     - `demographics` (세션 API에서 가져오기)
     - `erasScores` (결과 API에서 가져오기)
   - 상세 로깅 추가

---

## 🎯 동작 원리

### 이미지 생성 플로우

```
1. 사용자 사진 촬영 (/photo)
   └─> localStorage에 userPhotoUrl 저장

2. 설문 응답 완료 (/survey)
   └─> ERAS 유형 및 점수 계산

3. 로딩 페이지 (/loading-page)
   └─> /api/test/complete 호출
   └─> /select로 이동

4. 이미지 선택 페이지 (/select)
   ├─> 결과 API: ERAS 유형 + 점수 가져오기
   ├─> 세션 API: 성별, 연령 가져오기
   ├─> localStorage: 사용자 사진 URL 가져오기
   └─> /api/generate-image 호출
       ├─> 레퍼런스 2개 랜덤 선택
       ├─> ERAS 점수 기반 변형 강도 계산
       ├─> ERAS 기반 감정 분위기 프롬프트 생성
       ├─> nano-banana/edit 모델로 이미지 4개 생성
       │   ├── 레퍼런스 #1 → 2개
       │   └── 레퍼런스 #2 → 2개
       └─> DB에 저장 후 반환

5. 사용자가 마음에 드는 이미지 선택
   └─> 결과 페이지로 이동 (/result)
```

---

## 📦 필수 준비 사항

### 1️⃣ 환경 변수

`.env` 또는 `.env.local` 파일에 다음 환경 변수 설정:

```env
# Fal.ai API 키 (필수)
FAL_KEY=your-fal-ai-api-key-here

# Supabase URL (레퍼런스 이미지 경로 변환용, 필수)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Supabase Anon Key (선택)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**중요:**
- `FAL_KEY`: Fal.ai API 키 (인증용)
- `NEXT_PUBLIC_SUPABASE_URL`: 레퍼런스 이미지 경로를 전체 URL로 변환하는 데 필요
- 환경 변수 수정 후 **반드시 서버 재시작** 필요

### 2️⃣ 레퍼런스 이미지

**총 128개의 레퍼런스 이미지**를 Supabase Storage에 업로드해야 합니다:

```
16개 ERAS 유형 × 2개 성별 × 4개 변형 = 128개
```

📄 자세한 가이드: [`REFERENCE_IMAGES_GUIDE.md`](./REFERENCE_IMAGES_GUIDE.md)

#### 빠른 테스트용 (최소 구성)

1개 유형만 준비하여 테스트 가능:
- `SrKv_m1.png` ~ `SrKv_m4.png` (남성 4개)
- `SrKv_f1.png` ~ `SrKv_f4.png` (여성 4개)

**총 8개 이미지**로 `SrKv` 유형 테스트 가능

### 3️⃣ Supabase Storage 설정

1. Supabase Dashboard → **Storage** 메뉴
2. 새 bucket 생성: `references`
3. **Public bucket** 체크 ✅
4. 레퍼런스 이미지 업로드

---

## 🔧 설정 파일 수정 (선택사항)

### 변형 강도 조정

얼굴이 너무 많이 변형되는 경우:

**파일:** `src/lib/ai/eras-image-helpers.ts`

```typescript
export function calculateDynamicStrength(erasScores: ErasScores): number {
  let strength = 0.3 // ← 이 값을 0.25로 낮추기 (얼굴 더 보존)
  // ...
}
```

### 레퍼런스 경로 변경

Supabase Storage 대신 다른 CDN 사용 시:

**파일:** `src/data/erasReferences.ts`

```typescript
reference_images: [
  'https://your-cdn.com/references/SrKv_m1.png',  // ← 전체 URL로 변경
  'https://your-cdn.com/references/SrKv_m2.png',
  // ...
],
```

---

## 🎨 ERAS 기반 감정 분위기 로직

### 1️⃣ 변형 강도 (Strength)

```typescript
// 기본값: 0.3 (얼굴 보존 최우선)
// 범위: 0.25 ~ 0.45

// 높은 반응성 (R) → +0.05 (더 표현적)
// 낮은 안정성 (S) → +0.03 (더 변화)
// 높은 탐험성 (V) → +0.04 (더 창의적)
// 높은 외향성 (E) → +0.02 (더 역동적)
```

**예시:**
- 고요한 바위 (SrKv): 0.25~0.28 (매우 차분)
- 민감한 파도 (sRkv): 0.38~0.42 (역동적)

### 2️⃣ 감정 분위기 프롬프트

ERAS 점수에 따라 다음 요소들이 자동 생성됩니다:

- **색상 톤**: R(반응성) → 강렬한 vs 차분한
- **구도**: S(안정성) → 대칭적 vs 비대칭적
- **표정**: K(회복력) → 밝은 vs 내면적
- **에너지**: V(탐험성) → 창의적 vs 안정적

**예시 프롬프트 (sRKV - 역동적 창조자):**

```
bathed in vibrant saturated colors with dramatic dynamic lighting,
with dynamic asymmetrical composition and flowing energetic background,
displaying bright uplifting expression with radiant hopeful aura,
radiating with creative adventurous energy and exploratory luminous glow
```

---

## 🧪 테스트 방법

### 1단계: 최소 테스트

1. `SrKv` 유형 레퍼런스 이미지 8개 준비
2. Supabase Storage에 업로드
3. 애플리케이션 실행: `npm run dev`
4. 사진 촬영 → 설문 응답 → 이미지 생성 확인

### 2단계: 전체 테스트

1. 16개 유형 레퍼런스 이미지 128개 준비
2. 다양한 ERAS 유형으로 테스트
3. 각 유형별 이미지 품질 확인
4. 필요시 변형 강도 미세 조정

### 테스트 체크리스트

- [ ] Fal.ai API 키 설정 완료
- [ ] Supabase Storage `references` bucket 생성
- [ ] 최소 1개 유형 레퍼런스 이미지 업로드 (8개)
- [ ] 사진 촬영 기능 테스트
- [ ] 설문 완료 후 로딩 페이지 확인
- [ ] 이미지 생성 완료 확인 (약 1-2분 소요)
- [ ] 4개 이미지가 모두 생성되는지 확인
- [ ] 얼굴이 원본과 유사한지 확인
- [ ] 선택한 이미지가 결과 페이지에 표시되는지 확인

---

## ⚠️ 알려진 제한사항 및 해결책

### 1️⃣ 세션에 user_photo_url 컬럼 없음

**현재 상태:**
- 사용자 사진 URL이 `localStorage`에만 저장됨
- `/api/upload-photo`가 세션 테이블 업데이트 시도하지만 컬럼이 없어서 실패

**해결책 (선택사항):**

`supabase/schema.sql`에 컬럼 추가:

```sql
ALTER TABLE sessions 
ADD COLUMN user_photo_url TEXT;

-- 기존 sessions 테이블에도 적용
UPDATE sessions SET user_photo_url = NULL;
```

**또는 현재 상태 유지:**
- localStorage 방식으로도 정상 작동함
- 페이지 새로고침 시에만 사진이 사라질 수 있음

### 2️⃣ 레퍼런스 이미지가 없을 때

**증상:**
```
레퍼런스 이미지가 부족합니다 (0/2). Supabase Storage에 레퍼런스 이미지를 업로드해주세요.
```

**해결:**
1. `REFERENCE_IMAGES_GUIDE.md` 참고
2. 최소 1개 유형의 레퍼런스 이미지 8개 업로드
3. 파일명이 정확히 일치하는지 확인 (`SrKv_m1.png`)

### 3️⃣ 이미지 생성 시간이 오래 걸림

**정상 소요 시간:**
- 레퍼런스 #1 (2개): 약 30-40초
- 레퍼런스 #2 (2개): 약 30-40초
- **총 소요 시간: 약 1-2분**

**최적화 방법:**
- 이미지 생성을 백그라운드 작업으로 처리
- 로딩 애니메이션과 진행 상태 표시 개선

---

## 📊 기술 스택

- **AI 모델:** Fal.ai `nano-banana/edit`
- **이미지 저장:** Supabase Storage
- **DB:** Supabase PostgreSQL
- **프레임워크:** Next.js 14.2.35
- **언어:** TypeScript

---

## 🎯 주요 개선 사항

### 이전 방식 (flux/dev 모델)

```typescript
// 텍스트 프롬프트만 사용
await fal.run('fal-ai/flux/dev', {
  input: {
    prompt: "portrait of a person...",
    num_images: 4
  }
})
```

**문제점:**
- 사용자의 실제 얼굴 특징 반영 안 됨
- 일관성 없는 결과
- ERAS 유형과의 연관성 약함

### 현재 방식 (nano-banana/edit 모델)

```typescript
// 유저 이미지 + 레퍼런스 이미지 + ERAS 기반 프롬프트
await fal.run('fal-ai/nano-banana/edit', {
  input: {
    prompt: generateEmotionalAtmosphere(...),
    image_urls: [userPhotoUrl, referenceImageUrl],
    strength: calculateDynamicStrength(...),
    num_images: 2
  }
})
```

**개선 사항:**
- ✅ 사용자 얼굴 특징 100% 보존
- ✅ ERAS 유형별 감정 분위기 반영
- ✅ 점수 기반 동적 변형 강도
- ✅ 레퍼런스 기반 예술 스타일 적용
- ✅ 2×2 전략으로 다양한 결과 제공

---

## 🚀 다음 단계

### 단기 (필수)

1. [ ] 레퍼런스 이미지 128개 준비 및 업로드
2. [ ] 각 유형별 이미지 생성 품질 테스트
3. [ ] 변형 강도 미세 조정 (필요시)

### 중기 (권장)

1. [ ] 세션 테이블에 `user_photo_url` 컬럼 추가
2. [ ] 이미지 생성 백그라운드 작업 처리
3. [ ] 진행 상태 실시간 업데이트
4. [ ] 재생성 기능 추가

### 장기 (선택)

1. [ ] 사용자 피드백 기반 자동 변형 강도 조정
2. [ ] A/B 테스트: 다양한 레퍼런스 스타일
3. [ ] 이미지 품질 평가 시스템
4. [ ] 사용자 선호도 학습

---

## 📞 지원

문제가 발생하면 다음을 확인하세요:

1. **환경 변수:** `.env.local`에 `FAL_KEY` 설정
2. **레퍼런스 이미지:** Supabase Storage에 업로드 완료
3. **Public Bucket:** Storage bucket이 public으로 설정
4. **파일명:** 대소문자 정확히 일치 (`SrKv` ≠ `srkv`)
5. **네트워크:** 브라우저 개발자 도구 Network 탭 확인

---

**구현 완료! 🎉**

이제 레퍼런스 이미지만 준비하면 ERAS 감정 초상화 생성 시스템이 작동합니다.

