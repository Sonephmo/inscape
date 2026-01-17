# ERAS 레퍼런스 이미지 준비 가이드

## 📸 개요

`nano-banana/edit` 모델은 **유저 이미지 + 레퍼런스 이미지**를 결합하여 감정 초상화를 생성합니다.

각 ERAS 16유형별로 **레퍼런스 이미지**가 필요하며, 이 이미지들은 해당 유형의 **감정적 분위기와 스타일**을 정의합니다.

---

## 🎨 레퍼런스 이미지 요구사항

### 1️⃣ 필요한 이미지 수

**총 128개의 레퍼런스 이미지**가 필요합니다:

```
16개 유형 × 2개 성별 (남/여) × 4개 변형 = 128개
```

### 2️⃣ 각 유형별 이미지 구조

```typescript
/storage/references/
  ├── SrKv_m1.png     // 고요한 바위 - 남성 #1
  ├── SrKv_m2.png     // 고요한 바위 - 남성 #2
  ├── SrKv_m3.png     // 고요한 바위 - 남성 #3
  ├── SrKv_m4.png     // 고요한 바위 - 남성 #4
  ├── SrKv_f1.png     // 고요한 바위 - 여성 #1
  ├── SrKv_f2.png     // 고요한 바위 - 여성 #2
  ├── SrKv_f3.png     // 고요한 바위 - 여성 #3
  ├── SrKv_f4.png     // 고요한 바위 - 여성 #4
  ├── SrKV_m1.png     // 느긋한 탐험가 - 남성 #1
  ├── ...
  └── sRkv_f4.png     // 민감한 파도 - 여성 #4
```

### 3️⃣ 이미지 스타일 가이드

각 유형에 맞는 **감정적 분위기**를 표현해야 합니다:

#### 📌 예시: `SrKv` (고요한 바위)

- **분위기:** 차분하고 안정적
- **색감:** 따뜻한 earth-tone, 차분한 색상
- **조명:** 부드럽고 자연스러운 빛
- **표정:** 평온하고 중심이 잡힌 표정
- **배경:** 정돈되고 균형 잡힌 구도
- **추천 스타일:** 유화(oil painting), 수채화(watercolor), 리얼리즘

#### 📌 예시: `sRKV` (역동적 창조자)

- **분위기:** 역동적이고 창의적
- **색감:** 강렬하고 다채로운 색상
- **조명:** 드라마틱한 명암 대비
- **표정:** 표현적이고 감정이 풍부한
- **배경:** 비대칭적이고 역동적인 구도
- **추천 스타일:** 인상파(impressionism), 표현주의(expressionism), 팝아트

---

## 📂 Supabase Storage 설정

### 1️⃣ Storage Bucket 생성

Supabase Dashboard에서:

1. **Storage** 메뉴 이동
2. **New bucket** 클릭
3. Bucket name: `references`
4. **Public bucket** 체크 (✅)
5. **Create** 클릭

### 2️⃣ 이미지 업로드

```
references/
  └── [유형코드]_[성별][번호].png
```

예시:
- `SrKv_m1.png`
- `SrKV_f3.png`
- `sRkv_m2.png`

### 3️⃣ Public URL 형식 확인

업로드된 이미지의 Public URL 형식:

```
https://[PROJECT_ID].supabase.co/storage/v1/object/public/references/SrKv_m1.png
```

이 URL이 `src/data/erasReferences.ts`에 정의된 경로와 일치해야 합니다.

---

## 🎯 ERAS 16유형별 스타일 키워드

### 안정형 (S+) 그룹

| 유형코드 | 유형명 | 스타일 키워드 |
|---------|--------|--------------|
| `SrKv` | 고요한 바위 | calm, steady, grounded, peaceful, earth-tones |
| `SrKV` | 느긋한 탐험가 | balanced, curious, warm, expanding, natural |
| `SrKx` | 균형 잡힌 정원사 | harmonious, gentle, nurturing, green, serene |
| `SRKV` | 고요한 모험가 | confident, adventurous, vibrant, dynamic, rich-colors |
| `SRkv` | 민감한 수호자 | attentive, protective, soft, watchful, pastel |
| `SRKV` | 강인한 예술가 | expressive, bold, creative, intense, vivid |
| `SRKx` | 침착한 리더 | composed, authoritative, steady, powerful, structured |
| `SRkV` | 열정적 탐험가 | energetic, curious, bright, lively, warm-colors |

### 반응형 (S-) 그룹

| 유형코드 | 유형명 | 스타일 키워드 |
|---------|--------|--------------|
| `srKv` | 조용한 관찰자 | contemplative, quiet, subtle, introspective, muted |
| `srKV` | 내면의 탐험가 | thoughtful, deep, mysterious, layered, cool-tones |
| `srKx` | 균형 잡힌 은둔자 | peaceful, withdrawn, meditative, soft-focus, neutral |
| `sRKv` | 민감한 회복자 | sensitive, resilient, healing, gentle-light, warm |
| `sRKV` | 역동적 창조자 | dynamic, creative, expressive, colorful, flowing |
| `sRKx` | 강인한 공감자 | empathetic, strong, connected, radiant, golden |
| `sRkV` | 불안정한 탐험가 | volatile, adventurous, unpredictable, vibrant, contrasting |
| `sRkv` | 민감한 파도 | turbulent, emotional, intense, dramatic, deep-colors |

---

## 🖼️ 이미지 생성 도구 추천

레퍼런스 이미지를 생성할 때 다음 AI 도구를 추천합니다:

### 1. Midjourney

```
/imagine portrait of a [gender] with [emotion], [style], [lighting], [color palette]

예시:
/imagine portrait of a man with calm peaceful presence, oil painting style, 
soft natural lighting, warm earth-tone palette, balanced composition, 
grounded and steady expression --ar 4:3 --style raw --v 6
```

### 2. DALL-E 3

```
Create a painterly portrait of a [gender] expressing [emotion].
Art style: [style keywords]
Color palette: [color keywords]
Lighting: [lighting keywords]
Mood: [mood keywords]
```

### 3. Stable Diffusion (SDXL)

```
(portrait:1.3), (oil painting:1.2), [gender], [emotion expression],
[color palette], [lighting style], [composition style],
masterpiece, best quality, highly detailed

Negative prompt: photo, realistic, modern, digital art
```

---

## ⚙️ 코드 수정이 필요한 경우

### 레퍼런스 경로 자동 변환

시스템이 자동으로 상대 경로를 전체 URL로 변환합니다:

**내부 경로 (`erasReferences.ts`):**
```typescript
reference_images: [
  '/storage/references/SrKv_m1.png',  // 상대 경로
  '/storage/references/SrKv_m2.png',
]
```

**자동 변환 결과 (런타임):**
```typescript
// NEXT_PUBLIC_SUPABASE_URL 환경 변수 사용
'https://your-project.supabase.co/storage/v1/object/public/references/SrKv_m1.png'
```

**필수 환경 변수:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
```

이 환경 변수가 없으면 레퍼런스 이미지 URL 변환이 실패합니다!

---

## 🚀 테스트 방법

### 1️⃣ 간단한 테스트 (최소 1개 유형)

1. 한 가지 유형 (예: `SrKv`)의 남성/여성 이미지 4개씩 (총 8개) 준비
2. Supabase Storage에 업로드
3. 해당 유형의 사용자로 테스트 진행
4. 이미지 생성 확인

### 2️⃣ 전체 시스템 테스트

1. 모든 16개 유형의 이미지 128개 준비
2. Supabase Storage에 업로드
3. 다양한 유형의 사용자로 테스트
4. 각 유형별 이미지 생성 품질 확인

---

## ❗ 주의사항

### 1️⃣ 이미지 품질

- **해상도:** 최소 1024x1024px 이상 권장
- **포맷:** PNG 또는 JPEG
- **파일 크기:** 각 파일 5MB 이하 권장

### 2️⃣ 저작권

- **AI 생성 이미지:** 대부분 상업적 사용 가능 (각 서비스 약관 확인 필요)
- **사진/일러스트:** 저작권 확인 필수
- **모델 초상권:** 실제 인물 사진 사용 시 초상권 동의 필요

### 3️⃣ 일관성

- 각 유형 내에서 4개 이미지는 **비슷한 스타일**을 유지
- 남성/여성 이미지는 **동일한 예술 스타일** 사용
- 16개 유형 간에는 **명확한 차별화** 필요

---

## 📊 진행 상황 체크리스트

### 안정형 (S+) 그룹

- [ ] `SrKv` - 고요한 바위 (8개)
- [ ] `SrKV` - 느긋한 탐험가 (8개)
- [ ] `SrKx` - 균형 잡힌 정원사 (8개)
- [ ] `SRKV` - 고요한 모험가 (8개)
- [ ] `SRkv` - 민감한 수호자 (8개)
- [ ] `SRKV` - 강인한 예술가 (8개)
- [ ] `SRKx` - 침착한 리더 (8개)
- [ ] `SRkV` - 열정적 탐험가 (8개)

### 반응형 (S-) 그룹

- [ ] `srKv` - 조용한 관찰자 (8개)
- [ ] `srKV` - 내면의 탐험가 (8개)
- [ ] `srKx` - 균형 잡힌 은둔자 (8개)
- [ ] `sRKv` - 민감한 회복자 (8개)
- [ ] `sRKV` - 역동적 창조자 (8개)
- [ ] `sRKx` - 강인한 공감자 (8개)
- [ ] `sRkV` - 불안정한 탐험가 (8개)
- [ ] `sRkv` - 민감한 파도 (8개)

**총 진행률: 0 / 128 (0%)**

---

## 🆘 문제 해결

### Q: 이미지가 생성되지 않아요

1. Supabase Storage에 이미지가 정상 업로드되었는지 확인
2. Bucket이 **Public**으로 설정되었는지 확인
3. 이미지 파일명이 정확히 일치하는지 확인 (`SrKv_m1.png` vs `srkv_m1.png`)
4. 브라우저 개발자 도구에서 Network 탭 확인 (404 에러 등)

### Q: 얼굴이 너무 많이 변형돼요

`src/lib/ai/eras-image-helpers.ts`에서 `calculateDynamicStrength` 함수의 기본값 조정:

```typescript
let strength = 0.3 // 0.3 → 0.25로 낮추기 (얼굴 더 보존)
```

### Q: 레퍼런스 스타일이 너무 강해요

프롬프트에 강조 추가 (`src/app/api/generate-image/route.ts`):

```typescript
const prompt = `...

CRITICAL INSTRUCTIONS FOR FACE PRESERVATION:
- Transfer ONLY 50% of the painting style... // 50% → 30%로 조정
...`
```

---

## 📚 추가 자료

- [Fal.ai nano-banana/edit 문서](https://fal.ai/models/nano-banana-edit)
- [Supabase Storage 문서](https://supabase.com/docs/guides/storage)
- [ERAS 16유형 설명서](./docs/ERAS%2016유형%20산출%20과정.md)

---

**작성 완료! 🎉**

