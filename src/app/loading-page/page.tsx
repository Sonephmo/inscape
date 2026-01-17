'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import LoadingAnimation from '@/components/LoadingAnimation'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'
import { useTestStore } from '@/lib/store/testStore'

function LoadingPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('sessionId') // ✅ 'session' → 'sessionId' 수정
  const { setStage } = useJourneyTheme()
  const { userInfo, emotionSurvey } = useTestStore()
  const [error, setError] = useState<string | null>(null)
  const isProcessingRef = useRef(false)

  useEffect(() => {
    setStage('transition')
  }, [setStage])

  useEffect(() => {
    if (!sessionId) {
      const storedSessionId = localStorage.getItem('erasSessionId')
      
      if (storedSessionId) {
        // URL에 sessionId가 없지만 localStorage에 있으면 계속 진행
        setError(null)
        return
      }
      
      setError('세션 ID가 없습니다.')
      return
    }

    const processResult = async () => {
      if (isProcessingRef.current) {
        return
      }
      
      isProcessingRef.current = true
      // sessionId가 URL에 없으면 localStorage에서 가져오기
      const actualSessionId = sessionId || localStorage.getItem('erasSessionId')
      
      if (!actualSessionId) {
        setError('세션 ID를 찾을 수 없습니다.')
        return
      }
      
      try {
        // Wait minimum time for better UX (12 seconds for all 4 messages to show)
        const loadingPromise = new Promise(resolve => setTimeout(resolve, 12000))
        
        // 1. Complete the test (calculate ERAS)
        const completeResponse = await fetch('/api/test/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: actualSessionId })
        })

        const completeData = await completeResponse.json()

        if (!completeData.success) {
          // Fallback: sessionId로 기존 결과 찾기
          const existingResultResponse = await fetch(`/api/result/by-session/${actualSessionId}`)
          const existingResultData = await existingResultResponse.json()
          
          if (existingResultData.success && existingResultData.result?.id) {
            await loadingPromise
            // 하이라이트 페이지로 이동
            router.push(`/highlight/${existingResultData.result.id}`)
            return
          }
          
          setError('결과 생성에 실패했습니다.')
          return
        }

        const resultId = completeData.result.id
        const erasType = completeData.result.erasType

        // 2. 이미지 생성 작업 큐에 등록
        // 인구통계학 정보 (userInfo에서 가져오기)
        const demographics = {
          gender: userInfo.gender || '',
          age: userInfo.ageGroup || '',
          occupation: userInfo.occupation || '',
        }
        
        // 사용자 사진 URL
        const userPhotoUrl = localStorage.getItem('userPhotoUrl')
        
        if (!userPhotoUrl) {
          await loadingPromise
          // 하이라이트 페이지로 이동
          router.push(`/highlight/${resultId}`)
          return
        }

        // ERAS 점수
        const erasScores = completeData.result.scores || {}

        // 이미지 생성 작업 등록 (비동기) - 감정 설문 포함
        const generateResponse = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: actualSessionId,
            erasType,
            userPhotoUrl,
            demographics,
            erasScores,
            emotionSurvey, // GPT 프롬프트 개인화용
          })
        })

        const generateData = await generateResponse.json()

        // Wait for loading animation to complete
        await loadingPromise

        // 3. 하이라이트 페이지로 이동 (이미지 생성은 백그라운드에서 진행)
        router.push(`/highlight/${resultId}`)
      } catch (error) {
        // Fallback: sessionId로 기존 결과 찾기
        try {
          const existingResultResponse = await fetch(`/api/result/by-session/${actualSessionId}`)
          const existingResultData = await existingResultResponse.json()
          
          if (existingResultData.success && existingResultData.result?.id) {
            await new Promise(resolve => setTimeout(resolve, 12000))
            router.push(`/highlight/${existingResultData.result.id}`)
            return
          }
        } catch (fallbackError) {
          // Fallback 실패
        }
        
        setError('결과 처리 중 오류가 발생했습니다.')
        isProcessingRef.current = false // 에러 시에만 리셋
      }
      // 성공 시에는 isProcessingRef를 true로 유지하여 재호출 방지
    }

    processResult()

    // Cleanup function - Do NOT reset isProcessingRef to prevent duplicate calls
    // Only reset it when component unmounts completely
  }, [sessionId, router])

  if (error) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-stone-900 mb-4">오류가 발생했습니다</h1>
          <p className="text-stone-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-stone-900 text-white rounded-xl font-semibold hover:bg-stone-800 transition-all"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 transition-colors duration-1000"
      style={{ backgroundColor: 'var(--journey-bg)' }}
    >
      <LoadingAnimation duration={3000} />
    </div>
  )
}

export default function LoadingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <div className="w-20 h-20 border-4 border-stone-900 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoadingPageContent />
    </Suspense>
  )
}

