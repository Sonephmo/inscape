# ERAS 프로젝트 API 설정 가이드

이 가이드는 ERAS 프로젝트에서 사용하는 모든 API 키를 발급받고 설정하는 방법을 안내합니다.

## 목차

1. [이미지 생성 API](#1-이미지-생성-api)
2. [데이터베이스 설정](#2-데이터베이스-설정)
3. [Gmail 공유 API](#3-gmail-공유-api)
4. [카카오톡 공유 API](#4-카카오톡-공유-api)
5. [인스타그램 공유 API](#5-인스타그램-공유-api)

---

## 1. 이미지 생성 API

### OpenAI DALL-E (추천)

#### 1.1 API 키 발급

1. [OpenAI Platform](https://platform.openai.com/) 접속
2. 회원가입 또는 로그인
3. 우측 상단 프로필 → "API keys" 클릭
4. "Create new secret key" 클릭
5. 키 이름 입력 후 생성
6. **생성된 키를 안전한 곳에 복사** (다시 볼 수 없음)

#### 1.2 환경변수 설정

```bash
OPENAI_API_KEY=sk-proj-your-api-key-here
```

#### 1.3 비용

- DALL-E 3: 이미지당 $0.04 (Standard 1024x1024)
- 첫 가입 시 무료 크레딧 제공

---

## 2. 데이터베이스 설정

### Option A: Supabase (추천 - 무료)

#### 2.1 프로젝트 생성

1. [Supabase](https://supabase.com/) 접속
2. "Start your project" 클릭
3. 프로젝트 이름 및 비밀번호 설정
4. 리전 선택 (Seoul 추천)

#### 2.2 테이블 생성

SQL Editor에서 다음 쿼리 실행:

```sql
CREATE TABLE eras_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  eras_type TEXT NOT NULL,
  image_url TEXT NOT NULL,
  user_id TEXT NOT NULL,
  dimensions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 추가
CREATE INDEX idx_user_id ON eras_images(user_id);
CREATE INDEX idx_created_at ON eras_images(created_at);
```

#### 2.3 환경변수 설정

Settings → API에서 확인:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Option B: MongoDB Atlas (무료)

#### 2.4 클러스터 생성

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 접속
2. 무료 클러스터 생성
3. Database Access에서 사용자 생성
4. Network Access에서 IP 화이트리스트 추가

#### 2.5 환경변수 설정

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/inscape?retryWrites=true&w=majority
```

---

## 3. Gmail 공유 API

### Option A: Gmail SMTP (간단함)

#### 3.1 앱 비밀번호 생성

1. Google 계정 → [보안](https://myaccount.google.com/security)
2. "2단계 인증" 활성화 (필수)
3. "앱 비밀번호" 검색
4. 앱 선택: "메일", 기기 선택: "기타"
5. 이름 입력 후 생성
6. 16자리 비밀번호 복사

#### 3.2 환경변수 설정

```bash
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop  # 공백 제거하지 마세요
```

#### 3.3 필요 패키지 설치

```bash
npm install nodemailer
npm install -D @types/nodemailer
```

### Option B: Gmail API (OAuth2 - 더 안전)

#### 3.4 Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 새 프로젝트 생성
3. "API 및 서비스" → "라이브러리"
4. "Gmail API" 검색 후 활성화
5. "사용자 인증 정보" → "OAuth 2.0 클라이언트 ID" 생성
6. 애플리케이션 유형: "웹 애플리케이션"
7. 승인된 리디렉션 URI 추가

#### 3.5 환경변수 설정

```bash
GMAIL_CLIENT_ID=your-client-id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your-client-secret
GMAIL_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
GMAIL_REFRESH_TOKEN=your-refresh-token
```

---

## 4. 카카오톡 공유 API

### 4.1 Kakao Developers 앱 생성

1. [Kakao Developers](https://developers.kakao.com/) 접속
2. 로그인 후 "내 애플리케이션" → "애플리케이션 추가하기"
3. 앱 이름 입력 후 생성

### 4.2 플랫폼 설정

1. 앱 선택 → "플랫폼" 메뉴
2. "Web 플랫폼 등록" 클릭
3. 사이트 도메인 입력: `http://localhost:3000`

### 4.3 카카오 로그인 활성화

1. "카카오 로그인" 메뉴
2. "활성화 설정" ON
3. "Redirect URI" 등록: `http://localhost:3000/api/auth/kakao/callback`

### 4.4 동의 항목 설정

1. "동의 항목" 메뉴
2. 다음 항목 설정:
   - 카카오톡 메시지 전송 (선택)
   - 친구 목록 제공 (선택)

### 4.5 API 키 확인

"앱 키" 메뉴에서:

```bash
KAKAO_REST_API_KEY=your-rest-api-key
NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY=your-javascript-key
```

### 4.6 Access Token 발급

토큰 발급은 다음 중 하나의 방법 사용:

#### 방법 1: REST API 직접 호출

```bash
# 1. 인가 코드 받기
https://kauth.kakao.com/oauth/authorize?client_id={REST_API_KEY}&redirect_uri={REDIRECT_URI}&response_type=code

# 2. 토큰 발급
curl -v -X POST "https://kauth.kakao.com/oauth/token" \
 -H "Content-Type: application/x-www-form-urlencoded" \
 -d "grant_type=authorization_code" \
 -d "client_id={REST_API_KEY}" \
 -d "redirect_uri={REDIRECT_URI}" \
 -d "code={AUTHORIZATION_CODE}"
```

#### 방법 2: JavaScript SDK 사용

```javascript
// 프론트엔드에서 실행
Kakao.Auth.login({
  success: function(authObj) {
    console.log(authObj.access_token);
  }
});
```

### 4.7 환경변수 설정

```bash
KAKAO_ACCESS_TOKEN=your-access-token
KAKAO_REFRESH_TOKEN=your-refresh-token
```

### 4.8 카카오 JavaScript SDK 추가

`src/app/layout.tsx`에 추가:

```tsx
<Script
  src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.0/kakao.min.js"
  integrity="sha384-l+xbElFSnPZ2rOaPrU//2FF5B4LB8FiX5q4fXYTlfcG4PGpMkE1vcL7kNXI6Cci0"
  crossOrigin="anonymous"
/>
```

---

## 5. 인스타그램 공유 API

### 5.1 Facebook 개발자 계정 생성

1. [Meta for Developers](https://developers.facebook.com/) 접속
2. 회원가입 또는 로그인
3. "내 앱" → "앱 만들기"
4. 사용 사례: "비즈니스" 선택
5. 앱 이름 및 연락처 입력

### 5.2 Instagram Graph API 추가

1. 대시보드 → "제품 추가"
2. "Instagram Graph API" 선택
3. "설정" 클릭

### 5.3 Instagram 비즈니스 계정 연결

**주의: 개인 계정은 사용 불가, 비즈니스/크리에이터 계정 필요**

1. Instagram 앱에서 프로필 → 설정 → 계정
2. "프로페셔널 계정으로 전환"
3. Facebook 페이지 생성 및 연결

### 5.4 Facebook 페이지 생성

1. [Facebook 페이지 만들기](https://www.facebook.com/pages/create)
2. 페이지 이름 및 카테고리 설정
3. Instagram 계정과 연결

### 5.5 Access Token 발급

1. Meta for Developers → "도구" → "Graph API 탐색기"
2. 사용자 또는 페이지 선택
3. 권한 추가:
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_read_engagement`
4. "액세스 토큰 생성" 클릭

### 5.6 장기 토큰으로 변환

단기 토큰(1시간)을 장기 토큰(60일)으로 변환:

```bash
curl -i -X GET "https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id={APP_ID}&client_secret={APP_SECRET}&fb_exchange_token={SHORT_LIVED_TOKEN}"
```

### 5.7 Instagram User ID 확인

```bash
curl -i -X GET "https://graph.facebook.com/v18.0/me/accounts?access_token={ACCESS_TOKEN}"
```

응답에서 Instagram Business Account ID 확인

### 5.8 환경변수 설정

```bash
INSTAGRAM_ACCESS_TOKEN=your-long-lived-access-token
INSTAGRAM_USER_ID=your-instagram-business-account-id
INSTAGRAM_VERIFY_TOKEN=your-custom-verify-token-123
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
```

### 5.9 주의사항

- Instagram Graph API는 **비즈니스/크리에이터 계정만** 지원
- 개인 계정으로는 DM 전송 불가
- Access Token은 60일마다 갱신 필요

---

## 패키지 설치

프로젝트에서 사용할 모든 패키지 설치:

```bash
# 이메일 전송
npm install nodemailer
npm install -D @types/nodemailer

# 데이터베이스 (선택)
npm install @supabase/supabase-js  # Supabase
# 또는
npm install mongodb  # MongoDB
# 또는
npm install @prisma/client prisma  # Prisma

# 이미지 업로드 (선택)
npm install aws-sdk  # S3
# 또는
npm install cloudinary  # Cloudinary
```

---

## 환경변수 설정 완료 후

1. `.env.example` 파일을 복사하여 `.env.local` 생성:

```bash
cp .env.example .env.local
```

2. `.env.local` 파일에 발급받은 API 키 입력

3. 서버 재시작:

```bash
npm run dev
```

---

## 테스트

각 API가 제대로 작동하는지 확인:

### 이미지 생성 테스트

```bash
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{"erasType":"SRKV","userInfo":{"nickname":"테스터"},"dimensions":{"S":1,"R":1,"K":1,"V":1}}'
```

### Gmail 전송 테스트

```bash
curl -X POST http://localhost:3000/api/share/gmail \
  -H "Content-Type: application/json" \
  -d '{"toEmail":"test@example.com","resultData":{"erasType":"SRKV","userInfo":{"nickname":"테스터"},"dimensions":{}}}'
```

---

## 문제 해결

### OpenAI API 오류

- `Invalid API key`: 키가 올바른지 확인
- `Rate limit exceeded`: 요청 제한 초과, 잠시 대기
- `Insufficient quota`: 크레딧 부족, 결제 필요

### Gmail 오류

- `Invalid credentials`: 앱 비밀번호가 올바른지 확인
- `Less secure apps`: 2단계 인증 활성화 필요

### 카카오톡 오류

- `Invalid token`: Access Token 재발급 필요
- `Insufficient scope`: 동의 항목 설정 확인

### Instagram 오류

- `Invalid user`: 비즈니스 계정으로 전환 필요
- `Token expired`: 60일 주기로 토큰 갱신

---

## 보안 주의사항

1. **절대로** API 키를 Git에 커밋하지 마세요
2. `.env.local` 파일을 `.gitignore`에 추가
3. 프로덕션 환경에서는 환경변수를 안전하게 관리 (Vercel, Railway 등)
4. Access Token을 주기적으로 갱신
5. 서버 측에서만 API 키 사용 (클라이언트 노출 금지)

---

## 추가 리소스

- [OpenAI Documentation](https://platform.openai.com/docs)
- [Gmail API Guide](https://developers.google.com/gmail/api)
- [Kakao Developers](https://developers.kakao.com/docs)
- [Instagram Graph API](https://developers.facebook.com/docs/instagram-api)

---

궁금한 점이 있으면 [Issues](https://github.com/your-repo/issues)에 남겨주세요!
