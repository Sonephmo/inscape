# 🔧 Supabase 데이터베이스 마이그레이션 가이드

## 문제 상황

`test_responses` 테이블의 `question_id` 컬럼이 `INTEGER` 타입으로 정의되어 있어서, 
문자열 ID(`"A1"`, `"B2"`, `"C6"` 등)를 저장할 때 다음과 같은 오류가 발생합니다:

```
Error: invalid input syntax for type integer: "A1"
```

## 해결 방법

### 옵션 1: Supabase Dashboard에서 직접 마이그레이션 (권장)

1. **Supabase Dashboard 접속**
   - https://app.supabase.com 로그인
   - 프로젝트 선택

2. **SQL Editor 열기**
   - 좌측 메뉴에서 "SQL Editor" 클릭
   - "New query" 버튼 클릭

3. **마이그레이션 SQL 실행**
   - 다음 SQL을 복사하여 붙여넣기:
   ```sql
   -- question_id 컬럼 타입을 INTEGER에서 VARCHAR(10)으로 변경
   ALTER TABLE test_responses 
       ALTER COLUMN question_id TYPE VARCHAR(10) 
       USING question_id::VARCHAR;
   ```

4. **실행**
   - "RUN" 버튼 클릭 (또는 Ctrl/Cmd + Enter)
   - 성공 메시지 확인

5. **검증**
   ```sql
   -- 컬럼 타입 확인
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'test_responses' AND column_name = 'question_id';
   ```
   - `data_type`이 `character varying`으로 표시되면 성공!

### 옵션 2: 테이블 재생성 (데이터가 없는 경우)

데이터가 없거나 테스트 중인 경우:

```sql
-- 1. 기존 테이블 삭제
DROP TABLE IF EXISTS test_responses CASCADE;

-- 2. 수정된 스키마로 테이블 재생성
CREATE TABLE test_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    question_id VARCHAR(10) NOT NULL,
    answer_value INTEGER NOT NULL CHECK (answer_value BETWEEN 1 AND 5),
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    response_time_ms INTEGER,
    UNIQUE(session_id, question_id)
);

-- 3. 인덱스 재생성
CREATE INDEX IF NOT EXISTS idx_responses_session ON test_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_responses_answered ON test_responses(answered_at DESC);
```

### 옵션 3: Supabase CLI 사용

1. **마이그레이션 파일 적용**
   ```bash
   # Supabase 프로젝트 연결
   supabase link --project-ref your-project-ref
   
   # 마이그레이션 실행
   supabase db push
   ```

2. **또는 직접 SQL 실행**
   ```bash
   supabase db execute --file supabase/migration_fix_question_id.sql
   ```

## 마이그레이션 후 확인사항

### 1. 테이블 구조 확인
```sql
\d test_responses
```

### 2. 테스트 데이터 삽입
```sql
INSERT INTO test_responses (session_id, question_id, answer_value)
VALUES (
    (SELECT id FROM sessions LIMIT 1),
    'A1',
    5
);
```

### 3. 애플리케이션 테스트
- 설문 페이지에서 답변 제출
- 터미널에서 오류 로그 확인
- 성공 시: `POST /api/test/answer 200` (Supabase 경고 없음)

## 문제 해결

### "relation test_responses does not exist" 오류
전체 스키마를 처음부터 생성:
```bash
# SQL Editor에서 실행
supabase/schema.sql 파일의 내용을 전체 복사하여 실행
```

### RLS (Row Level Security) 관련 오류
```sql
-- RLS 정책 재생성
ALTER TABLE test_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access - responses"
    ON test_responses FOR ALL
    USING (true)
    WITH CHECK (true);
```

## 추가 정보

- 마이그레이션 파일: `supabase/migration_fix_question_id.sql`
- 전체 스키마: `supabase/schema.sql`
- 수정된 부분: `question_id INTEGER` → `question_id VARCHAR(10)`

## 참고사항

이 변경은 **하위 호환성을 유지**합니다:
- 기존에 숫자로 저장된 데이터가 있다면 자동으로 문자열로 변환됩니다
- 새로운 데이터는 문자열 ID("A1", "B2" 등)를 정상적으로 저장할 수 있습니다

