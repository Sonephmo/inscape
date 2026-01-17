# Inscape 2.0 UX/UI Design Guidelines

## 1. 디자인 철학 & 원칙

### 1.1 핵심 디자인 철학
**"Simple, Playful, Personal"**
- **Simple**: 복잡함을 제거한 직관적 경험
- **Playful**: MZ 세대가 즐길 수 있는 재미있는 인터랙션
- **Personal**: 개인에게 맞춤화된 시각적 결과

### 1.2 디자인 원칙

#### 1. Minimalist but Expressive
```
DO: 핵심 정보만 표시, 여백 활용
DON'T: 과도한 정보, 복잡한 레이아웃
```

#### 2. Mobile-First Responsive
```
DO: 터치 친화적 UI, 세로 모드 최적화
DON'T: 데스크톱 전용 기능, 작은 터치 영역
```

#### 3. Delightful Microinteractions
```
DO: 부드러운 전환, 의미있는 피드백
DON'T: 과도한 애니메이션, 무의미한 효과
```

#### 4. Accessible & Inclusive
```
DO: 고대비 색상, 명확한 레이블
DON'T: 색상만으로 정보 전달, 작은 폰트
```

## 2. 페이지 파이프라인 & 사용자 플로우

### 2.1 전체 사용자 여정 맵

```mermaid
graph LR
    A[랜딩 페이지] --> B[시작 페이지]
    B --> C[온보딩]
    C --> D[심리 검사]
    D --> E[로딩/AI 처리]
    E --> F[이미지 선택]
    F --> G[결과 페이지]
    G --> H[공유/저장]
    H --> I[종료/재검사]
```

### 2.2 상세 페이지 파이프라인

#### Stage 1: 진입 (0-5초)
```
┌─────────────────────────────────────┐
│          Landing Page (/)           │
│                                     │
│    [로고]                          │
│    "나를 발견하는 시각적 여정"      │
│                                     │
│    [시작하기] - Primary CTA        │
│    [더 알아보기] - Secondary       │
└─────────────────────────────────────┘
     ↓ 클릭
┌─────────────────────────────────────┐
│        Start Page (/start)         │
│                                     │
│    "안녕하세요!"                   │
│    "당신만의 이야기를 들려주세요"   │
│                                     │
│    [닉네임 입력]                   │
│    [다음]                          │
└─────────────────────────────────────┘
```

#### Stage 2: 정보 수집 (5-30초)
```
┌─────────────────────────────────────┐
│      Onboarding (/onboarding)      │
│                                     │
│    Progress: ○●○○                  │
│                                     │
│    "연령대를 선택해주세요"         │
│    [10대][20대][30대][40대+]       │
│                                     │
│    [이전] [다음]                   │
└─────────────────────────────────────┘
     ↓
┌─────────────────────────────────────┐
│         Gender Selection           │
│                                     │
│    Progress: ○○●○                  │
│                                     │
│    "성별을 선택해주세요"           │
│    [여성][남성][기타][비공개]      │
│                                     │
│    [이전] [다음]                   │
└─────────────────────────────────────┘
     ↓
┌─────────────────────────────────────┐
│        Interest Selection          │
│                                     │
│    Progress: ○○○●                  │
│                                     │
│    "관심사를 선택해주세요 (3개)"   │
│    🎨 🎵 📚 🎮 ⚽ 🍔 ✈️ 💻       │
│                                     │
│    [이전] [검사 시작]              │
└─────────────────────────────────────┘
```

#### Stage 3: 심리 검사 (1-3분)
```
┌─────────────────────────────────────┐
│        Survey (/survey)            │
│                                     │
│    Question 1/12                   │
│    ▓▓░░░░░░░░░░ 8%                │
│                                     │
│    "새로운 사람을 만나는 것이"     │
│                                     │
│    매우 부담 ←─────●─────→ 매우 즐거움│
│         1    2    3    4    5      │
│                                     │
│    [이전] [다음]                   │
└─────────────────────────────────────┘

// 대체 인터랙션 패턴 1: 카드 스와이프
┌─────────────────────────────────────┐
│         Card Swipe Mode            │
│                                     │
│    ╔════════════════════╗          │
│    ║                    ║          │
│    ║  "나는 계획적이다" ║          │
│    ║                    ║          │
│    ╚════════════════════╝          │
│                                     │
│    ← 아니다        그렇다 →       │
└─────────────────────────────────────┘

// 대체 인터랙션 패턴 2: 버튼 선택
┌─────────────────────────────────────┐
│        Button Selection            │
│                                     │
│    "다음 중 더 선호하는 것은?"     │
│                                     │
│    ┌─────────┐  ┌─────────┐       │
│    │ 혼자    │  │ 함께    │       │
│    │ 시간    │  │ 시간    │       │
│    └─────────┘  └─────────┘       │
└─────────────────────────────────────┘
```

#### Stage 4: AI 처리 (30초-1분)
```
┌─────────────────────────────────────┐
│        Loading (/loading)          │
│                                     │
│         ◐ ◓ ◑ ◒                   │
│                                     │
│    "당신만의 이미지를 그리는 중..."│
│                                     │
│    [재미있는 사실 #1]              │
│    "ERAS 유형은 16가지가 있어요"   │
│                                     │
│    Progress: 45%                   │
│    ████████░░░░░░░░               │
└─────────────────────────────────────┘

// 로딩 중 표시할 메시지 로테이션
- "색을 섞는 중..."
- "패턴을 찾는 중..."
- "당신의 본질을 담는 중..."
- "마지막 터치 추가 중..."
```

#### Stage 5: 이미지 선택 (30초)
```
┌─────────────────────────────────────┐
│     Select (/select/[uuid])        │
│                                     │
│    "마음에 드는 이미지를 선택하세요"│
│                                     │
│    ┌──────┐ ┌──────┐ ┌──────┐    │
│    │      │ │      │ │      │    │
│    │  IMG │ │  IMG │ │  IMG │    │
│    │   1  │ │   2  │ │   3  │    │
│    └──────┘ └──────┘ └──────┘    │
│                                     │
│    [다시 생성] [선택 완료]        │
└─────────────────────────────────────┘
```

#### Stage 6: 결과 표시 (무제한)
```
┌─────────────────────────────────────┐
│      Result (/result/[uuid])       │
│                                     │
│    ┌─────────────────────┐         │
│    │                     │         │
│    │   AI Generated      │         │
│    │      Image          │         │
│    │                     │         │
│    └─────────────────────┘         │
│                                     │
│    [ERAS Type]                     │
│    "창의적인 몽상가"               │
│                                     │
│    ⭐ 상상력이 풍부해요            │
│    ⭐ 독창적인 아이디어            │
│    ⭐ 감성이 풍부해요              │
│                                     │
│    [이미지 저장] [공유하기]        │
│    [다시 검사하기]                 │
└─────────────────────────────────────┘
```

### 2.3 페이지 전환 매트릭스

| From | To | 전환 방식 | 애니메이션 | 시간 |
|------|-----|----------|------------|------|
| Landing | Start | 페이드 인 | opacity + scale | 300ms |
| Start | Onboarding | 슬라이드 좌측 | translateX | 250ms |
| Onboarding Steps | Next Step | 슬라이드 좌측 | translateX | 200ms |
| Survey Questions | Next Question | 페이드 | opacity | 150ms |
| Survey | Loading | 페이드 + 블러 | opacity + blur | 400ms |
| Loading | Select | 페이드 인 | opacity + scale | 300ms |
| Select | Result | 확대 | scale + opacity | 500ms |

## 3. 디자인 시스템

### 3.1 컬러 팔레트

#### Primary Colors
```css
:root {
  /* 메인 그라디언트 */
  --gradient-primary: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
  --gradient-secondary: linear-gradient(135deg, #F093FB 0%, #F5576C 100%);
  
  /* 브랜드 컬러 */
  --color-primary: #667EEA;
  --color-primary-dark: #5A67D8;
  --color-primary-light: #7F8FFF;
  
  /* 보조 컬러 */
  --color-secondary: #F093FB;
  --color-accent: #F5576C;
}
```

#### Semantic Colors
```css
:root {
  /* 상태 컬러 */
  --color-success: #48BB78;
  --color-warning: #ED8936;
  --color-error: #F56565;
  --color-info: #4299E1;
  
  /* 텍스트 컬러 */
  --color-text-primary: #2D3748;
  --color-text-secondary: #718096;
  --color-text-muted: #A0AEC0;
  
  /* 배경 컬러 */
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #F7FAFC;
  --color-bg-overlay: rgba(0, 0, 0, 0.5);
}
```

#### Dark Mode Colors
```css
[data-theme="dark"] {
  --color-text-primary: #F7FAFC;
  --color-text-secondary: #CBD5E0;
  --color-bg-primary: #1A202C;
  --color-bg-secondary: #2D3748;
}
```

### 3.2 타이포그래피

#### Font Family
```css
:root {
  --font-primary: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: 'Montserrat', sans-serif;
}
```

#### Type Scale
```css
/* Headings */
.heading-1 {
  font-size: 2.5rem;    /* 40px */
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.heading-2 {
  font-size: 2rem;      /* 32px */
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.heading-3 {
  font-size: 1.5rem;    /* 24px */
  line-height: 1.33;
  font-weight: 600;
}

/* Body */
.body-large {
  font-size: 1.125rem;  /* 18px */
  line-height: 1.6;
}

.body-base {
  font-size: 1rem;      /* 16px */
  line-height: 1.5;
}

.body-small {
  font-size: 0.875rem;  /* 14px */
  line-height: 1.5;
}

/* Labels */
.label {
  font-size: 0.75rem;   /* 12px */
  line-height: 1.33;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
```

### 3.3 간격 시스템 (Spacing)

```css
:root {
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.5rem;    /* 24px */
  --space-6: 2rem;      /* 32px */
  --space-8: 3rem;      /* 48px */
  --space-10: 4rem;     /* 64px */
  --space-12: 6rem;     /* 96px */
}
```

### 3.4 그림자 (Shadows)

```css
:root {
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.12);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1);
  --shadow-2xl: 0 25px 50px rgba(0, 0, 0, 0.25);
  
  /* 컬러 그림자 */
  --shadow-primary: 0 10px 30px rgba(102, 126, 234, 0.3);
  --shadow-glow: 0 0 20px rgba(102, 126, 234, 0.5);
}
```

### 3.5 Border Radius

```css
:root {
  --radius-sm: 0.25rem;   /* 4px */
  --radius-md: 0.5rem;    /* 8px */
  --radius-lg: 1rem;      /* 16px */
  --radius-xl: 1.5rem;    /* 24px */
  --radius-full: 9999px;  /* 완전 둥근 */
}
```

## 4. 컴포넌트 라이브러리

### 4.1 버튼 (Buttons)

#### Primary Button
```tsx
<button className="btn-primary">
  시작하기
</button>

/* CSS */
.btn-primary {
  background: var(--gradient-primary);
  color: white;
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  font-weight: 600;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-primary);
}

.btn-primary:active {
  transform: translateY(0);
}
```

#### Button Variants
```tsx
// Secondary
<button className="btn-secondary">더 알아보기</button>

// Ghost
<button className="btn-ghost">건너뛰기</button>

// Icon Button
<button className="btn-icon">
  <Icon name="share" />
</button>

// Loading State
<button className="btn-primary btn-loading">
  <Spinner /> 처리중...
</button>
```

### 4.2 카드 (Cards)

```tsx
// Question Card
<div className="card-question">
  <div className="card-number">1/12</div>
  <h3 className="card-title">질문 제목</h3>
  <div className="card-content">
    {/* 답변 옵션 */}
  </div>
</div>

// Result Card
<div className="card-result">
  <img className="card-image" />
  <div className="card-body">
    <h2 className="card-title">유형명</h2>
    <p className="card-description">설명</p>
  </div>
</div>
```

### 4.3 입력 필드 (Input Fields)

```tsx
// Text Input
<div className="input-group">
  <label className="input-label">닉네임</label>
  <input 
    className="input-field"
    placeholder="닉네임을 입력해주세요"
  />
  <span className="input-helper">2-10자 한글/영문</span>
</div>

// Slider Input
<div className="slider-group">
  <label className="slider-label">매우 아니다</label>
  <input 
    type="range"
    className="slider"
    min="1"
    max="5"
  />
  <label className="slider-label">매우 그렇다</label>
</div>
```

### 4.4 프로그레스 바 (Progress Bar)

```tsx
// Linear Progress
<div className="progress-linear">
  <div className="progress-track">
    <div 
      className="progress-fill"
      style={{ width: '25%' }}
    />
  </div>
  <span className="progress-label">25%</span>
</div>

// Step Progress
<div className="progress-steps">
  <div className="step completed">1</div>
  <div className="step active">2</div>
  <div className="step">3</div>
  <div className="step">4</div>
</div>
```

### 4.5 모달 (Modal)

```tsx
<div className="modal-overlay">
  <div className="modal">
    <div className="modal-header">
      <h2 className="modal-title">공유하기</h2>
      <button className="modal-close">×</button>
    </div>
    <div className="modal-body">
      {/* Content */}
    </div>
    <div className="modal-footer">
      <button className="btn-secondary">취소</button>
      <button className="btn-primary">확인</button>
    </div>
  </div>
</div>
```

## 5. 인터랙션 패턴

### 5.1 터치 제스처

| 제스처 | 용도 | 구현 위치 |
|--------|------|-----------|
| Tap | 선택, 진행 | 모든 버튼 |
| Swipe Left/Right | 답변 선택, 페이지 전환 | 설문 카드 |
| Long Press | 추가 옵션 | 이미지 선택 |
| Pinch | 이미지 확대 | 결과 이미지 |
| Pull to Refresh | 새로고침 | 결과 페이지 |

### 5.2 애니메이션 가이드

#### 진입 애니메이션
```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeInUp {
  animation: fadeInUp 0.3s ease-out;
}
```

#### 로딩 애니메이션
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loading-pulse {
  animation: pulse 2s infinite;
}

.loading-spin {
  animation: spin 1s linear infinite;
}
```

#### 스켈레톤 스크린
```tsx
<div className="skeleton">
  <div className="skeleton-line" />
  <div className="skeleton-line short" />
  <div className="skeleton-box" />
</div>
```

### 5.3 피드백 패턴

#### 즉각적 피드백
- 버튼 클릭: 즉시 색상/크기 변화
- 입력 필드: 실시간 유효성 검사
- 슬라이더: 값 변경시 햅틱 피드백

#### 진행 상태 표시
- 로딩: 프로그레스 바 + 메시지
- 완료: 체크 아이콘 + 성공 메시지
- 에러: 경고 아이콘 + 재시도 버튼

## 6. 반응형 디자인

### 6.1 브레이크포인트

```css
/* Mobile First Approach */
:root {
  --breakpoint-sm: 640px;   /* Small devices */
  --breakpoint-md: 768px;   /* Tablets */
  --breakpoint-lg: 1024px;  /* Desktops */
  --breakpoint-xl: 1280px;  /* Large screens */
}

/* Usage */
@media (min-width: 768px) {
  .container {
    max-width: 768px;
  }
}
```

### 6.2 레이아웃 그리드

```css
.container {
  width: 100%;
  padding: 0 var(--space-4);
  margin: 0 auto;
}

/* Mobile: 1 column */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

/* Tablet: 2 columns */
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop: 3 columns */
@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

### 6.3 터치 타겟 크기

```css
/* 최소 터치 영역: 44x44px (iOS) / 48x48px (Android) */
.touch-target {
  min-width: 48px;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 터치 영역 확장 */
.btn-small {
  padding: var(--space-2) var(--space-3);
  position: relative;
}

.btn-small::before {
  content: '';
  position: absolute;
  top: -8px;
  right: -8px;
  bottom: -8px;
  left: -8px;
}
```

## 7. 접근성 가이드라인

### 7.1 WCAG 2.1 Level AA 준수

#### 색상 대비
- 일반 텍스트: 4.5:1 이상
- 큰 텍스트 (18px+): 3:1 이상
- UI 컴포넌트: 3:1 이상

#### 키보드 접근성
```css
/* Focus 스타일 */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Skip Links */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
```

#### ARIA 레이블
```tsx
// 버튼
<button aria-label="닫기" aria-pressed="false">
  <Icon name="close" aria-hidden="true" />
</button>

// 프로그레스
<div 
  role="progressbar"
  aria-valuenow={25}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-label="검사 진행률"
>
  25%
</div>

// 라이브 리전
<div aria-live="polite" aria-atomic="true">
  결과를 생성하는 중입니다...
</div>
```

### 7.2 스크린 리더 지원

```tsx
// 숨김 텍스트 (스크린 리더만)
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

// 사용 예시
<span className="sr-only">
  현재 3단계 중 1단계
</span>
```

## 8. 성능 최적화 가이드

### 8.1 이미지 최적화

```tsx
// Next.js Image 컴포넌트 활용
import Image from 'next/image'

<Image
  src="/hero.jpg"
  alt="Hero image"
  width={1200}
  height={600}
  priority // LCP 이미지
  placeholder="blur"
  blurDataURL={blurData}
  sizes="(max-width: 768px) 100vw,
         (max-width: 1200px) 50vw,
         33vw"
/>
```

### 8.2 폰트 최적화

```css
/* Pretendard 폰트 서브셋 */
@font-face {
  font-family: 'Pretendard';
  font-weight: 400;
  font-display: swap; /* FOUT 방지 */
  src: url('/fonts/pretendard-regular-subset.woff2') format('woff2');
  unicode-range: U+AC00-D7AF; /* 한글 범위 */
}
```

### 8.3 CSS 최적화

```css
/* Critical CSS 인라인 */
<style>
  /* 초기 렌더링에 필요한 스타일만 */
  .hero { ... }
  .btn-primary { ... }
</style>

/* 나머지는 비동기 로드 */
<link rel="preload" href="/styles.css" as="style">
<link rel="stylesheet" href="/styles.css" media="print" onload="this.media='all'">
```

## 9. 다크 모드 지원

### 9.1 시스템 설정 감지

```tsx
// 시스템 다크모드 감지
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

// 테마 토글
function toggleTheme() {
  const theme = document.documentElement.getAttribute('data-theme')
  const newTheme = theme === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', newTheme)
  localStorage.setItem('theme', newTheme)
}
```

### 9.2 다크 모드 색상 매핑

```css
[data-theme="dark"] {
  /* 배경 */
  --color-bg-primary: #1A202C;
  --color-bg-secondary: #2D3748;
  --color-bg-tertiary: #4A5568;
  
  /* 텍스트 */
  --color-text-primary: #F7FAFC;
  --color-text-secondary: #CBD5E0;
  --color-text-muted: #718096;
  
  /* 그라디언트 조정 */
  --gradient-primary: linear-gradient(135deg, #7F8FFF 0%, #9F7AEA 100%);
  
  /* 그림자 조정 */
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
}
```

## 10. 디자인 QA 체크리스트

### 10.1 시각 디자인
- [ ] 모든 컬러가 브랜드 팔레트 사용
- [ ] 타이포그래피 일관성
- [ ] 간격 시스템 준수
- [ ] 아이콘 스타일 통일

### 10.2 인터랙션
- [ ] 모든 인터랙티브 요소에 hover/active 상태
- [ ] 애니메이션 부드러움 (60fps)
- [ ] 로딩 상태 표시
- [ ] 에러 상태 처리

### 10.3 반응형
- [ ] 모바일 (320px~) 테스트
- [ ] 태블릿 (768px~) 테스트
- [ ] 데스크톱 (1024px~) 테스트
- [ ] 가로/세로 모드 전환

### 10.4 접근성
- [ ] 키보드 네비게이션
- [ ] 스크린 리더 테스트
- [ ] 색상 대비 검증
- [ ] 포커스 표시

### 10.5 성능
- [ ] Lighthouse 점수 90+
- [ ] FCP < 1.2초
- [ ] TTI < 3.5초
- [ ] CLS < 0.1

## 11. 디자인 핸드오프

### 11.1 디자인 파일 구조
```
Figma/
├── 📁 Design System
│   ├── Colors
│   ├── Typography
│   ├── Components
│   └── Icons
├── 📁 Screens
│   ├── Mobile
│   ├── Tablet
│   └── Desktop
├── 📁 Prototypes
│   └── User Flow
└── 📁 Assets
    ├── Images
    ├── Icons
    └── Illustrations
```

### 11.2 개발 전달 사항

#### Spacing Tokens
```json
{
  "spacing": {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px",
    "2xl": "48px",
    "3xl": "64px"
  }
}
```

#### Component Specs
```json
{
  "button": {
    "height": {
      "sm": "32px",
      "md": "40px",
      "lg": "48px"
    },
    "padding": {
      "horizontal": "24px",
      "vertical": "12px"
    },
    "borderRadius": "24px",
    "fontSize": {
      "sm": "14px",
      "md": "16px",
      "lg": "18px"
    }
  }
}
```

## 12. 부록

### 12.1 디자인 참고 자료
- [Material Design 3](https://m3.material.io/)
- [Apple Human Interface Guidelines](https://developer.apple.com/design/)
- [Tailwind UI](https://tailwindui.com/)

### 12.2 도구 및 리소스
- **디자인**: Figma
- **프로토타이핑**: Figma, Framer
- **아이콘**: Lucide Icons, Heroicons
- **일러스트**: Undraw, Storyset
- **애니메이션**: Lottie, Rive

### 12.3 용어 정의
| 용어 | 설명 |
|------|------|
| CTA | Call to Action - 사용자 행동 유도 버튼 |
| FCP | First Contentful Paint - 첫 콘텐츠 표시 시간 |
| TTI | Time to Interactive - 상호작용 가능 시간 |
| CLS | Cumulative Layout Shift - 레이아웃 이동 누적 |
| WCAG | Web Content Accessibility Guidelines |

---

*이 문서는 Inscape 2.0의 UX/UI 디자인 가이드라인입니다.*
*버전: 2.0.0*
*최종 수정일: 2024년 1월*