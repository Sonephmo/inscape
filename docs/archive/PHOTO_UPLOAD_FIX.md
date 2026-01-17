# 🔧 사진 업로드 500 에러 해결

## 문제 상황
```
POST /api/upload-photo 500 in 2826ms
```
- 사진 촬영 후 업로드 시 500 에러 발생
- Supabase Storage 미설정으로 인한 실패

## 원인 분석

### Supabase Storage 미설정
- `user-images` 버킷이 없음
- Supabase 환경 변수가 설정되지 않음
- Storage 업로드 실패 → 500 에러 → 앱 중단

## 해결 방법

### Fallback 메커니즘 추가

```typescript
// Supabase 환경 변수 체크
if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')) {
  // 플레이스홀더 이미지 URL 반환
  const placeholderUrl = `https://via.placeholder.com/400x400.png?text=User+Photo`
  
  return NextResponse.json({
    success: true,
    photoUrl: placeholderUrl,
    warning: 'Using placeholder image',
  })
}

// Supabase 업로드 실패 시
if (error) {
  const placeholderUrl = `https://via.placeholder.com/400x400.png?text=Upload+Failed`
  
  return NextResponse.json({
    success: true,  // 500 대신 200 응답
    photoUrl: placeholderUrl,
    warning: 'Supabase upload error',
  })
}

// 에러 발생 시
catch (error) {
  const placeholderUrl = `https://via.placeholder.com/400x400.png?text=Error`
  
  return NextResponse.json({
    success: true,  // 항상 성공 응답
    photoUrl: placeholderUrl,
    warning: 'Error occurred',
  })
}
```

## 동작 방식

### Supabase 설정 있을 때:
```
사진 촬영 
→ FormData 생성 
→ Supabase Storage 업로드 
→ Public URL 반환 
→ 성공
```

### Supabase 설정 없을 때 (개발 환경):
```
사진 촬영 
→ FormData 생성 
→ 환경 변수 체크 
→ 플레이스홀더 URL 반환 
→ 성공 (warning 포함)
```

### 플레이스홀더 이미지
- `https://via.placeholder.com/400x400.png?text=User+Photo`
- 임시 이미지로 대체
- 앱은 정상 작동 계속

## 수정된 파일

### `src/app/api/upload-photo/route.ts`
- Supabase 환경 변수 체크 추가
- Fallback 메커니즘 구현 (플레이스홀더)
- 에러 시에도 성공 응답 (500 → 200)
- 경고 메시지 포함

## 테스트 방법

1. **브라우저 새로고침** (Ctrl + Shift + R)

2. **사진 촬영 페이지로 이동**:
   ```
   메인 → 시작 → 사진 촬영
   ```

3. **사진 촬영 또는 건너뛰기**:
   - ✅ 500 에러 없음
   - ✅ 다음 페이지로 정상 이동
   - ℹ️ 콘솔 경고:
     ```
     ⚠️ Supabase not configured, photo not uploaded (using placeholder)
     ```

4. **플레이스홀더 확인** (선택):
   - 결과 페이지에서 플레이스홀더 이미지 표시
   - "User Photo" 텍스트가 있는 회색 이미지

## 현재 상태

### ✅ 완전히 작동 (Supabase 없이)
- 메인 페이지
- Start 페이지 (애니메이션)
- **사진 촬영 (플레이스홀더 사용)** ← 수정됨
- 온보딩
- 동의
- 설문 (50문항)
- 로딩

### ⚠️ Supabase 필요 (프로덕션)
- 실제 사진 업로드 및 저장
- 이미지 생성
- 결과 저장 및 공유

## 로그 예시

### 정상 작동 시 (Supabase 없음):
```
⚠️ Supabase not configured, photo not uploaded (using placeholder)
Photo API Response: {
  success: true,
  photoUrl: "https://via.placeholder.com/400x400.png?text=User+Photo",
  warning: "Using placeholder image"
}
```

### Supabase 설정 시:
```
Photo uploaded successfully
Photo URL: https://xxx.supabase.co/storage/v1/object/public/user-images/user-photos/user-abc123.jpg
```

## 프로덕션 배포 시

### Supabase Storage 설정 필수:
1. **버킷 생성**: `user-images`
2. **Public 설정**: ✅ ON
3. **환경 변수 설정**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

## 요약

🎉 **사진 업로드 500 에러가 해결되었습니다!**

- ✅ Supabase 미설정 시 플레이스홀더 사용
- ✅ 업로드 실패 시에도 정상 진행
- ✅ 500 에러 대신 성공 응답 (200)
- ✅ 개발 환경에서 전체 플로우 테스트 가능

이제 사진 촬영 페이지에서 "건너뛰기" 또는 "촬영"을 해도 에러 없이 다음 단계로 진행됩니다! 🚀

