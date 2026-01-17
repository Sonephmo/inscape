# Inscape 2.0 TRD (Technical Requirements Document)

## 1. 시스템 아키텍처

### 1.1 전체 아키텍처
```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Next.js    │  │    React     │  │   Tailwind   │      │
│  │  App Router  │  │  Components  │  │     CSS      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Layer (Edge)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Next.js API │  │     Auth     │  │   Rate       │      │
│  │   Routes     │  │  Middleware  │  │   Limiter    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       Service Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Business   │  │      AI      │  │    Cache     │      │
│  │    Logic     │  │  Integration │  │   Service    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Data Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Supabase   │  │     Redis    │  │   Storage    │      │
│  │  PostgreSQL  │  │    (Cache)   │  │   (Images)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 기술 스택 상세

#### Frontend
- **Framework**: Next.js 14.2+ (App Router)
- **Runtime**: Node.js 20 LTS
- **Language**: TypeScript 5.3+
- **Package Manager**: pnpm (성능 최적화)
- **상태 관리**: 
  - Zustand 5.0+ (클라이언트 상태)
  - TanStack Query v5 (서버 상태)
- **스타일링**:
  - Tailwind CSS 3.4+
  - CSS Modules (컴포넌트 스타일)
  - CVA (Class Variance Authority)
- **애니메이션**: Framer Motion 11+
- **폼 관리**: React Hook Form + Zod

#### Backend
- **API**: Next.js Route Handlers
- **Edge Runtime**: Vercel Edge Functions
- **인증**: Supabase Auth
- **데이터베이스**: 
  - Supabase (PostgreSQL 15+)
  - Prisma ORM 5.0+
- **캐싱**: Vercel KV (Redis)
- **파일 저장**: Supabase Storage

#### AI/ML Services
- **이미지 생성**: Fal.ai API
- **백업 서비스**: Replicate API
- **프롬프트 최적화**: OpenAI GPT-4

#### DevOps & Infrastructure
- **호스팅**: Vercel Pro
- **CDN**: Vercel Edge Network
- **모니터링**: 
  - Sentry (에러 트래킹)
  - Vercel Analytics (성능)
  - PostHog (사용자 분석)
- **CI/CD**: GitHub Actions
- **테스팅**:
  - Vitest (단위 테스트)
  - React Testing Library
  - Playwright (E2E)

## 2. 데이터베이스 설계

### 2.1 ERD (Entity Relationship Diagram)

```sql
-- 세션 테이블
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '24 hours',
    user_nickname VARCHAR(50),
    age_group VARCHAR(20),
    gender VARCHAR(20),
    interests JSONB,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(20),
    status VARCHAR(20) DEFAULT 'active' -- active, completed, expired
);

-- 검사 응답 테이블
CREATE TABLE test_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL,
    answer_value INTEGER NOT NULL CHECK (answer_value BETWEEN 1 AND 5),
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    response_time_ms INTEGER, -- 응답 시간 추적
    UNIQUE(session_id, question_id)
);

-- 검사 결과 테이블
CREATE TABLE test_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
    eras_type VARCHAR(10) NOT NULL,
    type_scores JSONB NOT NULL, -- 각 차원별 점수
    primary_traits JSONB, -- 주요 특성
    created_at TIMESTAMPTZ DEFAULT NOW(),
    share_url VARCHAR(255) UNIQUE,
    share_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0
);

-- AI 생성 이미지 테이블
CREATE TABLE generated_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    eras_type VARCHAR(10) NOT NULL,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    prompt_used TEXT,
    generation_time_ms INTEGER,
    ai_service VARCHAR(50), -- fal, replicate, etc
    created_at TIMESTAMPTZ DEFAULT NOW(),
    selected BOOLEAN DEFAULT FALSE,
    style VARCHAR(50) -- artistic, realistic, abstract
);

-- 분석 이벤트 테이블
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB,
    page_path VARCHAR(255),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    INDEX idx_event_type (event_type),
    INDEX idx_timestamp (timestamp)
);

-- 피드백 테이블
CREATE TABLE user_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    feedback_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_sessions_created ON sessions(created_at DESC);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_results_type ON test_results(eras_type);
CREATE INDEX idx_results_created ON test_results(created_at DESC);
CREATE INDEX idx_images_session ON generated_images(session_id);
CREATE INDEX idx_analytics_session ON analytics_events(session_id);

-- RLS (Row Level Security) 정책
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_images ENABLE ROW LEVEL SECURITY;
```

### 2.2 데이터 플로우

```
사용자 입력 → 세션 생성 → 응답 저장 → ERAS 계산 → AI 이미지 생성 → 결과 저장 → 공유 URL 생성
```

## 3. API 명세

### 3.1 RESTful API Endpoints

#### 세션 관리
```typescript
// 세션 생성
POST /api/session/create
Request: {
  nickname?: string
  ageGroup?: string
  gender?: string
  interests?: string[]
}
Response: {
  sessionId: string
  expiresAt: string
}

// 세션 조회
GET /api/session/:sessionId
Response: {
  id: string
  status: string
  progress: number
  currentQuestion: number
}
```

#### 검사 진행
```typescript
// 답변 제출
POST /api/test/answer
Request: {
  sessionId: string
  questionId: number
  answer: number
  responseTime?: number
}
Response: {
  saved: boolean
  nextQuestion: number | null
  isComplete: boolean
}

// 검사 완료
POST /api/test/complete
Request: {
  sessionId: string
}
Response: {
  erasType: string
  resultId: string
  redirectUrl: string
}
```

#### AI 이미지 생성
```typescript
// 이미지 생성 요청
POST /api/image/generate
Request: {
  sessionId: string
  erasType: string
  style?: string
}
Response: {
  jobId: string
  estimatedTime: number
}

// 이미지 생성 상태 확인
GET /api/image/status/:jobId
Response: {
  status: 'pending' | 'processing' | 'completed' | 'failed'
  images?: string[]
  error?: string
}

// 이미지 선택
POST /api/image/select
Request: {
  sessionId: string
  imageId: string
}
Response: {
  success: boolean
}
```

#### 결과 관리
```typescript
// 결과 조회
GET /api/result/:resultId
Response: {
  erasType: string
  typeName: string
  description: string
  traits: string[]
  imageUrl: string
  shareUrl: string
}

// 공유 URL 생성
POST /api/share/create
Request: {
  resultId: string
}
Response: {
  shareUrl: string
  shortUrl: string
}
```

### 3.2 WebSocket Events (실시간 기능)

```typescript
// 이미지 생성 진행상황
socket.on('image:progress', (data: {
  sessionId: string
  progress: number
  status: string
})

// 실시간 통계
socket.on('stats:update', (data: {
  onlineUsers: number
  todayTests: number
  popularType: string
})
```

## 4. 핵심 모듈 설계

### 4.1 ERAS 계산 엔진

```typescript
interface ErasCalculator {
  // 점수 계산
  calculateScores(responses: Answer[]): DimensionScores
  
  // 유형 결정
  determineType(scores: DimensionScores): ErasType
  
  // 유형 해석
  interpretType(type: ErasType): TypeInterpretation
}

interface DimensionScores {
  E_I: number  // 외향-내향
  R_A: number  // 현실-추상
  A_S: number  // 분석-종합
  S_D: number  // 구조-유연
}

type ErasType = 'ERAS' | 'ERAD' | 'ERSD' | 'ERSA' | 
                'EAAS' | 'EAAD' | 'EASD' | 'EASA' |
                'IRAS' | 'IRAD' | 'IRSD' | 'IRSA' |
                'IAAS' | 'IAAD' | 'IASD' | 'IASA'
```

### 4.2 AI 프롬프트 생성기

```typescript
interface PromptGenerator {
  // 기본 프롬프트 생성
  generateBasePrompt(erasType: ErasType): string
  
  // 사용자 맞춤 프롬프트
  personalizePrompt(
    basePrompt: string, 
    userInfo: UserInfo
  ): string
  
  // 스타일 적용
  applyStyle(
    prompt: string, 
    style: ImageStyle
  ): string
}

// 프롬프트 템플릿 예시
const promptTemplates = {
  ERAS: "A vibrant, energetic scene with practical elements...",
  IRAS: "A serene, introspective landscape with realistic details...",
  // ... 16개 유형별 템플릿
}
```

### 4.3 캐싱 전략

```typescript
interface CacheStrategy {
  // 레벨 1: 브라우저 캐시 (sessionStorage)
  browser: {
    responses: Map<questionId, answer>
    tempResults: Partial<TestResult>
  }
  
  // 레벨 2: CDN 캐시 (Vercel Edge)
  cdn: {
    staticAssets: 31일
    apiRoutes: {
      '/api/questions': 1일
      '/api/result/*': 1시간
    }
  }
  
  // 레벨 3: Redis 캐시
  redis: {
    sessions: 24시간
    aiImages: 7일
    results: 30일
  }
}
```

## 5. 보안 요구사항

### 5.1 인증 및 권한

```typescript
// JWT 토큰 구조
interface SessionToken {
  sessionId: string
  createdAt: number
  expiresAt: number
  permissions: string[]
}

// Rate Limiting
const rateLimits = {
  '/api/session/create': '10/hour/ip',
  '/api/image/generate': '5/hour/session',
  '/api/test/answer': '100/hour/session'
}
```

### 5.2 데이터 보안

- **암호화**: 
  - 전송: TLS 1.3
  - 저장: AES-256 (민감 데이터)
- **입력 검증**: Zod 스키마 검증
- **SQL Injection 방지**: Parameterized queries
- **XSS 방지**: Content Security Policy
- **CSRF 방지**: Double Submit Cookie

### 5.3 개인정보 보호

```typescript
// 개인정보 자동 삭제
const dataRetention = {
  sessions: 24시간,
  testResponses: 7일,
  analyticsEvents: 30일,
  ipAddress: 익명화
}

// GDPR 준수
interface PrivacyCompliance {
  dataExport(): UserData
  dataDelete(): void
  consentManagement(): ConsentStatus
}
```

## 6. 성능 최적화

### 6.1 프론트엔드 최적화

```typescript
// 코드 스플리팅
const LazyComponents = {
  ResultPage: dynamic(() => import('./ResultPage')),
  ImageGallery: dynamic(() => import('./ImageGallery')),
  ShareModal: dynamic(() => import('./ShareModal'))
}

// 이미지 최적화
const imageOptimization = {
  format: 'webp',
  quality: 85,
  sizes: [640, 750, 1080, 1200],
  lazy: true,
  placeholder: 'blur'
}

// 번들 최적화
const bundleConfig = {
  splitChunks: true,
  minify: true,
  treeshake: true,
  compression: 'gzip'
}
```

### 6.2 백엔드 최적화

```typescript
// 데이터베이스 쿼리 최적화
const queryOptimizations = {
  indexing: ['session_id', 'created_at', 'eras_type'],
  pagination: { limit: 20, cursor: true },
  projection: 'SELECT only required fields',
  joins: 'Minimize N+1 queries'
}

// API 응답 최적화
const apiOptimizations = {
  compression: 'gzip',
  caching: 'stale-while-revalidate',
  streaming: true,
  partial: 'Return early with partial data'
}
```

### 6.3 성능 목표

| 메트릭 | 목표 | 측정 방법 |
|--------|------|-----------|
| FCP (First Contentful Paint) | < 1.2s | Lighthouse |
| TTI (Time to Interactive) | < 3.5s | Lighthouse |
| CLS (Cumulative Layout Shift) | < 0.1 | Web Vitals |
| API Response Time (P95) | < 200ms | Monitoring |
| Image Generation Time | < 30s | Custom Metric |
| Database Query Time (P95) | < 50ms | Monitoring |

## 7. 모니터링 및 로깅

### 7.1 모니터링 스택

```typescript
// 에러 모니터링
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  profilesSampleRate: 0.1
})

// 성능 모니터링
const metrics = {
  custom: {
    testCompletionRate: number,
    averageTestDuration: number,
    imageGenerationSuccess: number,
    shareConversionRate: number
  }
}

// 로그 레벨
enum LogLevel {
  ERROR = 0,   // 시스템 오류
  WARN = 1,    // 경고
  INFO = 2,    // 일반 정보
  DEBUG = 3,   // 디버그 정보
}
```

### 7.2 알림 설정

```typescript
const alertRules = {
  errorRate: 'errors > 100/minute',
  responseTime: 'p95 > 500ms',
  availability: 'uptime < 99.9%',
  aiFailure: 'image_generation_fails > 10/hour'
}
```

## 8. 개발 환경 설정

### 8.1 로컬 개발

```bash
# 환경 변수 (.env.local)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
FAL_API_KEY=
REDIS_URL=
SENTRY_DSN=

# 개발 서버 실행
pnpm dev

# 타입 체크
pnpm type-check

# 린트
pnpm lint

# 테스트
pnpm test
pnpm test:e2e
```

### 8.2 브랜치 전략

```
main (production)
  ├── develop (staging)
  │   ├── feature/eras-calculator
  │   ├── feature/ai-integration
  │   └── feature/share-system
  └── hotfix/critical-bug
```

### 8.3 배포 파이프라인

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    - Run unit tests
    - Run integration tests
    - Run E2E tests
    
  build:
    - Type check
    - Lint
    - Build application
    
  deploy:
    - Deploy to Vercel
    - Run smoke tests
    - Update monitoring
```

## 9. 확장성 계획

### 9.1 수평 확장

```typescript
// 마이크로서비스 분리 계획
const microservices = {
  core: 'Main application',
  ai: 'Image generation service',
  analytics: 'Analytics service',
  notification: 'Email/Push service'
}

// 로드 밸런싱
const loadBalancing = {
  strategy: 'Round Robin',
  healthCheck: '/api/health',
  scaling: 'Auto-scale based on CPU/Memory'
}
```

### 9.2 데이터베이스 확장

```sql
-- 파티셔닝 전략
CREATE TABLE analytics_events_2024_01 PARTITION OF analytics_events
FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- 읽기 전용 복제본
CREATE PUBLICATION events_pub FOR TABLE analytics_events;
CREATE SUBSCRIPTION events_sub 
CONNECTION 'host=replica.db port=5432'
PUBLICATION events_pub;
```

## 10. 마이그레이션 계획

### 10.1 기존 시스템 마이그레이션

```typescript
// 단계별 마이그레이션
const migrationPhases = {
  phase1: 'Database schema migration',
  phase2: 'User data migration',
  phase3: 'Image assets migration',
  phase4: 'API endpoint migration',
  phase5: 'DNS cutover'
}

// 롤백 계획
const rollbackStrategy = {
  database: 'Point-in-time recovery',
  application: 'Blue-Green deployment',
  dns: 'Quick DNS revert'
}
```

## 11. 부록

### 11.1 용어 사전

| 용어 | 설명 |
|------|------|
| ERAS | 16가지 성격 유형 분류 체계 |
| FCP | First Contentful Paint - 첫 콘텐츠 렌더링 시간 |
| TTI | Time to Interactive - 상호작용 가능 시간 |
| Edge Function | 엣지 서버에서 실행되는 서버리스 함수 |
| RLS | Row Level Security - 행 수준 보안 |

### 11.2 참고 링크

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Fal.ai API Reference](https://fal.ai/docs)
- [Vercel Edge Functions](https://vercel.com/docs/functions)

---

*이 문서는 Inscape 2.0 개발을 위한 기술 요구사항을 정의합니다.*
*버전: 2.0.0*
*최종 수정일: 2024년 1월*