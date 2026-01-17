# Supabase 설정 가이드

## 1. 데이터베이스 스키마 생성

### 방법 1: Supabase Dashboard에서 실행

1. [Supabase Dashboard](https://app.supabase.com) 접속
2. 프로젝트 선택
3. 좌측 메뉴에서 **SQL Editor** 클릭
4. `schema.sql` 파일의 내용을 복사하여 붙여넣기
5. **RUN** 버튼 클릭하여 실행

### 방법 2: Supabase CLI 사용 (선택사항)

```bash
# Supabase CLI 설치
npm install -g supabase

# 로그인
supabase login

# 프로젝트 연결
supabase link --project-ref your-project-ref

# 마이그레이션 실행
supabase db push
```

## 2. Storage 버킷 생성

1. Supabase Dashboard > **Storage** 클릭
2. **New bucket** 클릭
3. 설정:
   - **Name**: `eras-images`
   - **Public bucket**: ✅ 체크 (이미지 공유를 위해)
   - **File size limit**: 10 MB
   - **Allowed MIME types**: `image/png`, `image/jpeg`, `image/webp`
4. **Create bucket** 클릭

### Storage 정책 설정

Storage 버킷에 대한 접근 정책 설정:

```sql
-- Storage: 공개 읽기 권한
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'eras-images');

-- Storage: 서비스 롤 쓰기 권한
CREATE POLICY "Service role upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'eras-images');
```

## 3. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일 생성:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Fal.ai (이미지 생성)
FAL_API_KEY=your-fal-api-key
```

### 키 확인 방법

1. Supabase Dashboard > **Settings** > **API**
2. **Project URL**: `NEXT_PUBLIC_SUPABASE_URL`
3. **anon public**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **service_role**: `SUPABASE_SERVICE_ROLE_KEY` (⚠️ 절대 클라이언트에 노출하지 말 것!)

## 4. 데이터베이스 확인

스키마가 올바르게 생성되었는지 확인:

```sql
-- 테이블 목록 확인
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- 각 테이블의 레코드 수 확인
SELECT 'sessions' as table, count(*) FROM sessions
UNION ALL
SELECT 'test_responses', count(*) FROM test_responses
UNION ALL
SELECT 'test_results', count(*) FROM test_results
UNION ALL
SELECT 'generated_images', count(*) FROM generated_images;
```

## 5. 선택 사항: 세션 자동 만료 스케줄러

Supabase에서 주기적으로 만료된 세션을 정리하려면:

1. Dashboard > **Database** > **Functions**
2. 새 함수 생성 또는 Cron Job 설정
3. 매일 실행되도록 설정:

```sql
-- pg_cron을 사용한 자동 만료 (Supabase Pro 이상)
SELECT cron.schedule(
    'expire-sessions',
    '0 * * * *', -- 매시간 실행
    $$SELECT expire_old_sessions()$$
);
```

## 6. 테스트 데이터 삽입 (선택사항)

개발 중 테스트를 위한 샘플 데이터:

```sql
-- 샘플 세션 생성
INSERT INTO sessions (user_nickname, age_group, gender, interests, status)
VALUES ('테스트유저', '20대', '남성', '["음악", "영화", "독서"]'::jsonb, 'active');
```

## 문제 해결

### 권한 오류 발생 시

```sql
-- 모든 테이블에 대한 권한 확인
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
```

### RLS 정책 문제 시

```sql
-- 특정 테이블의 RLS 정책 확인
SELECT * FROM pg_policies WHERE tablename = 'sessions';

-- RLS 임시 비활성화 (개발 중에만)
ALTER TABLE sessions DISABLE ROW LEVEL SECURITY;
```

## 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [PostgreSQL 문서](https://www.postgresql.org/docs/)
- [Row Level Security 가이드](https://supabase.com/docs/guides/auth/row-level-security)

