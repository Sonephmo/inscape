# Inscape 프로젝트 설정 가이드

## 🚀 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 프로젝트 루트에 생성하고 다음 내용을 추가하세요:

```bash
# Supabase (필수)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Fal.ai (필수 - 이미지 생성용)
FAL_API_KEY=your-fal-api-key
```

### 3. Supabase 데이터베이스 설정

1. [Supabase Dashboard](https://app.supabase.com) 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. **SQL Editor** 메뉴로 이동
4. `supabase/schema.sql` 파일의 내용을 복사하여 붙여넣기
5. **RUN** 버튼 클릭하여 실행
6. **Storage** 메뉴로 이동
7. **New bucket** 클릭
   - Name: `eras-images`
   - Public bucket: ✅ 체크
   - File size limit: 10 MB
   - Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`
8. **Create bucket** 클릭

자세한 내용은 `supabase/README.md`를 참조하세요.

### 4. Fal.ai API 키 발급

1. [Fal.ai](https://fal.ai) 접속
2. 회원가입 또는 로그인
3. Dashboard에서 API 키 생성
4. `.env.local`에 추가

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

### 6. 프로덕션 빌드

```bash
npm run build
npm start
```

## 📋 환경 변수 상세 설명

### Supabase

**NEXT_PUBLIC_SUPABASE_URL**
- Supabase 프로젝트 URL
- Dashboard > Settings > API > Project URL에서 확인

**NEXT_PUBLIC_SUPABASE_ANON_KEY**
- 공개 API 키 (클라이언트 사이드용)
- Dashboard > Settings > API > anon public에서 확인

**SUPABASE_SERVICE_ROLE_KEY**
- 서비스 롤 키 (서버 사이드용, 전체 권한)
- Dashboard > Settings > API > service_role에서 확인
- ⚠️ **절대 클라이언트에 노출하지 마세요!**

### Fal.ai

**FAL_API_KEY**
- Fal.ai API 키
- 이미지 생성에 사용됩니다
- [Fal.ai Dashboard](https://fal.ai/dashboard)에서 발급

## 🗂️ 프로젝트 구조

```
inscape/
├── src/
│   ├── app/                    # Next.js App Router 페이지
│   │   ├── api/               # API Routes
│   │   │   ├── generate-image/  # 이미지 생성
│   │   │   ├── session/         # 세션 관리
│   │   │   ├── test/            # 검사 진행
│   │   │   └── result/          # 결과 조회
│   │   ├── onboarding/        # 온보딩 페이지
│   │   ├── survey/            # 검사 페이지
│   │   └── result/            # 결과 페이지
│   ├── components/            # React 컴포넌트
│   ├── lib/                   # 라이브러리 및 유틸리티
│   │   ├── ai/               # AI 관련 (Fal.ai, 프롬프트)
│   │   ├── db/               # 데이터베이스 유틸리티
│   │   ├── eras/             # ERAS 계산 엔진
│   │   └── supabase/         # Supabase 클라이언트
│   ├── data/                  # 정적 데이터 (질문, 유형 정보)
│   └── types/                 # TypeScript 타입 정의
├── supabase/                  # Supabase 설정
│   ├── schema.sql            # 데이터베이스 스키마
│   └── README.md             # Supabase 설정 가이드
├── docs/                      # 프로젝트 문서
└── public/                    # 정적 파일

```

## 🔧 주요 기능

### 1. 세션 관리
- 사용자 세션 생성 및 관리
- 24시간 자동 만료
- 진행률 추적

### 2. ERAS 검사
- 50문항 5점 척도 검사
- 실시간 진행률 표시
- 답변 저장 및 수정 가능

### 3. ERAS 유형 계산
- 1차 요인 점수 계산 (N, O, ER, REC)
- 정서 시스템 축 계산 (S, R, K, V)
- 16가지 유형 자동 판정

### 4. AI 이미지 생성
- Fal.ai를 사용한 고품질 이미지 생성
- Jasper-style 흑백 아트 효과
- ERAS 유형별 맞춤 프롬프트

### 5. 결과 공유
- 고유 공유 URL 생성
- 조회수 및 공유 횟수 추적
- 이미지 다운로드

## 🎨 디자인 시스템

### Stone/Clay 톤
- 배경: `#FBFAF8` (clay-bg)
- 액센트: `#EBE9E4` (clay-accent)
- Stone 팔레트: 50-900

### Jasper-style 효과
- Grayscale 필터
- Film grain 텍스처
- Halftone 패턴

## 🧪 테스트

### 개발 환경에서 테스트

```bash
npm run dev
```

1. http://localhost:3000 접속
2. 온보딩 진행
3. 검사 완료
4. 결과 확인

### API 테스트

```bash
# 세션 생성
curl -X POST http://localhost:3000/api/session/create \
  -H "Content-Type: application/json" \
  -d '{"nickname":"테스터","ageGroup":"20대","gender":"남성"}'

# 답변 저장
curl -X POST http://localhost:3000/api/test/answer \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"xxx","questionId":1,"answerValue":4}'
```

## 📚 추가 문서

- [구현 완료 내역](IMPLEMENTATION_COMPLETE.md)
- [Supabase 설정 가이드](supabase/README.md)
- [TRD 문서](docs/TRD_Inscape_v2.md)
- [UX/UI 가이드라인](docs/UXUI_Guidelines_v2.md)

## ⚠️ 문제 해결

### 빌드 에러

**"Missing environment variable"**
- `.env.local` 파일이 올바르게 설정되었는지 확인
- 환경 변수 이름이 정확한지 확인

**"Supabase connection failed"**
- Supabase URL과 키가 올바른지 확인
- Supabase 프로젝트가 활성 상태인지 확인

**"Image generation failed"**
- FAL_API_KEY가 설정되었는지 확인
- Fal.ai 계정에 크레딧이 있는지 확인

### 데이터베이스 에러

**"Table does not exist"**
- `supabase/schema.sql`이 실행되었는지 확인
- Supabase Dashboard에서 테이블 목록 확인

**"Permission denied"**
- RLS 정책이 올바르게 설정되었는지 확인
- Service Role Key를 사용하고 있는지 확인

## 💡 팁

1. **개발 중에는** 환경 변수를 placeholder로 설정해도 빌드는 가능합니다
2. **Supabase 무료 플랜**으로도 충분히 개발 가능합니다
3. **Fal.ai 무료 크레딧**으로 초기 테스트 가능합니다
4. **이미지 생성은 비용이 발생**하므로 개발 중에는 제한적으로 사용하세요

## 🤝 기여

문제가 발생하거나 개선 사항이 있다면 이슈를 등록해주세요.

## 📄 라이선스

이 프로젝트는 비공개 프로젝트입니다.

