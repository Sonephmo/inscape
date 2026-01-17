# 🚨 설정 필요 사항

현재 프로젝트를 완전히 실행하려면 다음 설정이 필요합니다:

## 1. Supabase 설정

### 1.1 Supabase 프로젝트 생성
1. https://supabase.com 에서 무료 계정 생성
2. 새 프로젝트 생성
3. 프로젝트 설정에서 API 키 확인

### 1.2 환경 변수 설정
프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Fal.ai (이미지 생성)
FAL_API_KEY=your_fal_api_key
```

### 1.3 데이터베이스 스키마 생성
Supabase 대시보드의 SQL Editor에서 `supabase/schema.sql` 파일 내용 실행

### 1.4 Storage 버킷 생성
Supabase 대시보드의 Storage에서 다음 버킷들을 생성:
- `user-images` (Public) - 사용자 사진
- `generated-images` (Public) - AI 생성 이미지

## 2. Fal.ai API 설정

### 2.1 Fal.ai 계정 생성
1. https://fal.ai 에서 계정 생성
2. API 키 발급
3. `.env.local`에 추가

## 3. 개발 환경에서 실행

```bash
npm install
npm run dev
```

서버가 http://localhost:3001 (또는 3000)에서 실행됩니다.

## 4. 현재 상태

### ✅ 구현 완료
- [x] 사진 촬영 페이지 (웹캠 접근)
- [x] 설문 동의 + 이메일 수집
- [x] 50문항 설문 (10문항씩 5페이지)
- [x] 섹션별 메시지 및 테마 변화
- [x] 로딩 페이지 (텍스트 애니메이션)
- [x] 이미지 셀렉트 페이지 (4장 중 선택)
- [x] 결과 페이지 (ERAS 유형 + 이미지)

### ⚠️ 설정 필요
- [ ] Supabase 데이터베이스 (세션, 답변, 결과 저장)
- [ ] Fal.ai API (AI 이미지 생성)
- [ ] Storage 버킷 (이미지 업로드)

### 🔄 Fallback 모드
설정 없이도 개발 중에는 기본 동작이 가능하도록 fallback이 구현되어 있습니다:
- API 실패 시 로컬 스토리지 사용
- 이미지 생성 실패 시 플레이스홀더 사용

## 5. 사용자 플로우

1. **메인 페이지** (`/`)
2. **시작** (`/start`) - 디졸브 애니메이션 + 닉네임 입력
3. **사진 촬영** (`/photo`) - 웹캠으로 사진 촬영 (선택)
4. **온보딩** (`/onboarding`) - 연령대, 성별, 관심사
5. **동의** (`/consent`) - 약관 동의 + 이메일 (선택)
6. **설문** (`/survey`) - 50문항 (10문항 × 5페이지)
   - 배경색이 점진적으로 어두운색 → 밝은색으로 변화
7. **로딩** (`/loading-page`) - ERAS 계산 + 이미지 생성
8. **선택** (`/select`) - 4장 중 1장 선택
9. **결과** (`/result/[id]`) - ERAS 유형 + 이미지 + 공유

## 6. 문제 해결

### Supabase 연결 오류
```
Warning: NEXT_PUBLIC_SUPABASE_URL is not set
```
→ `.env.local` 파일을 생성하고 환경 변수를 설정하세요.

### 이미지 생성 실패
```
Warning: FAL_API_KEY is not set
```
→ Fal.ai API 키를 `.env.local`에 추가하세요.

### 카메라 접근 불가
→ HTTPS 환경이거나 localhost에서만 웹캠 접근이 가능합니다.
→ 브라우저 설정에서 카메라 권한을 확인하세요.

## 7. 추가 정보

자세한 설정 가이드는 다음 문서를 참고하세요:
- `SETUP_GUIDE.md` - 상세 설정 가이드
- `supabase/README.md` - Supabase 설정
- `PIPELINE_IMPLEMENTATION.md` - 구현 완료 사항

