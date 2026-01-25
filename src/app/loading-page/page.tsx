'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'
import { useTestStore } from '@/lib/store/testStore'
import { questions } from '@/data/questions'
import { surveySections } from '@/data/surveySections'
import SurveyBackground from '../survey/SurveyBackground'

function LoadingPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('sessionId')
  const { setStage } = useJourneyTheme()
  const { userInfo, emotionSurvey, answers } = useTestStore()

  const [status, setStatus] = useState<string>('initializing') // initializing, processing, completed, error
  const [error, setError] = useState<string | null>(null)
  const [recapComplete, setRecapComplete] = useState(false)
  const [resultId, setResultId] = useState<string | null>(null)
  const isProcessingRef = useRef(false)

  // Recap Animation State
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)

  useEffect(() => {
    setStage('loading')
  }, [setStage])

  // 1. Process Results & Start Generation
  useEffect(() => {
    if (!sessionId) {
      const stored = localStorage.getItem('erasSessionId')
      if (!stored) {
        setError('세션 ID가 없습니다.')
        return
      }
    }

    const processResult = async () => {
      if (isProcessingRef.current) return
      isProcessingRef.current = true

      const actualSessionId = sessionId || localStorage.getItem('erasSessionId')
      if (!actualSessionId) return

      try {
        setStatus('processing')

        // 1. Complete Test
        const completeResponse = await fetch('/api/test/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: actualSessionId })
        })
        const completeData = await completeResponse.json()

        if (!completeData.success) {
          // Fallback logic could go here
          if (completeData.error === 'Already completed') {
            // Retrieve existing result
            const existingRes = await fetch(`/api/result/by-session/${actualSessionId}`)
            const existingData = await existingRes.json()
            if (existingData.success) {
              setResultId(existingData.result.id)
              // Start polling immediately if already completed
              pollImageStatus(actualSessionId)
              return
            }
          }
          throw new Error(completeData.error || '결과 처리 실패')
        }

        const newResultId = completeData.result.id
        setResultId(newResultId)

        // 2. Start Image Generation
        const userPhotoUrl = localStorage.getItem('userPhotoUrl')
        // if (!userPhotoUrl) ... handle error or skip

        const generateResponse = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: actualSessionId,
            erasType: completeData.result.erasType,
            userPhotoUrl,
            demographics: {
              gender: userInfo.gender,
              age: userInfo.ageGroup,
              occupation: userInfo.occupation
            },
            erasScores: completeData.result.scores,
            emotionSurvey,
          })
        })

        // 3. Start Polling
        pollImageStatus(actualSessionId)

      } catch (err) {
        console.error(err)
        setError('처리 중 오류가 발생했습니다.')
        setStatus('error')
      }
    }

    processResult()
  }, [sessionId, userInfo.ageGroup, userInfo.gender, userInfo.occupation, emotionSurvey])

  // Polling Logic
  const pollImageStatus = async (sid: string) => {
    const maxAttempts = 60 // 2 minutes
    let attempts = 0

    const poll = async () => {
      try {
        const res = await fetch(`/api/generate-image/status?sessionId=${sid}`)
        const data = await res.json()

        if (data.status === 'completed') {
          setStatus('completed')
          return
        }
        if (data.status === 'failed') {
          setStatus('error')
          setError(data.error || '이미지 생성 실패')
          return
        }

        if (attempts < maxAttempts) {
          attempts++
          setTimeout(poll, 2000)
        } else {
          setStatus('error')
          setError('시간 초과')
        }
      } catch (e) {
        console.error(e)
        // retry
        if (attempts < maxAttempts) {
          attempts++
          setTimeout(poll, 2000)
        }
      }
    }

    poll()
  }

  // Recap Animation Logic
  useEffect(() => {
    // Cycle through sections
    // 7 Sections. Show each for 5 seconds? -> 35 seconds.
    // If image generation is faster, we wait.
    // If image generation is slower, we loop or show "Finalizing".

    if (currentSectionIndex < surveySections.length) {
      const timer = setTimeout(() => {
        setCurrentSectionIndex(prev => prev + 1)
      }, 6000) // 6 seconds per section
      return () => clearTimeout(timer)
    } else {
      setRecapComplete(true)
    }
  }, [currentSectionIndex])

  // Navigation Logic
  useEffect(() => {
    if (status === 'completed' && recapComplete && resultId) {
      // Both done!
      setTimeout(() => {
        router.push(`/select?result=${resultId}`)
      }, 1000)
    }
  }, [status, recapComplete, resultId, router])


  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-900 text-white p-4">
        <div className="text-center">
          <h1 className="text-xl font-bold mb-4">오류가 발생했습니다</h1>
          <p className="opacity-70 mb-6">{error}</p>
          <button onClick={() => router.push('/')} className="px-6 py-2 bg-white text-stone-900 rounded-full">홈으로</button>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center text-white">
      {/* Dynamic Background */}
      <SurveyBackground step={currentSectionIndex < surveySections.length ? currentSectionIndex : 6} />

      <div className="relative z-10 w-full max-w-2xl px-6 text-center space-y-12">

        {/* Header Text */}
        <div className="space-y-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            key={recapComplete ? 'done' : 'processing'}
            className="text-2xl md:text-3xl font-bold"
          >
            {recapComplete ? '분석이 완료되었습니다' : '당신의 별자리를 잇고 있습니다...'}
          </motion.h2>
          <p className="text-white/60 text-sm">
            {recapComplete ? '잠시 후 결과 페이지로 이동합니다' : '잠시만 기다려주세요 (약 1분 소요)'}
          </p>
        </div>

        {/* Recap Visualization */}
        <div className="aspect-square w-full max-h-[400px] relative bg-white/5 rounded-full border border-white/10 backdrop-blur-sm mx-auto p-8 flex items-center justify-center overflow-hidden">

          <AnimatePresence mode='wait'>
            {!recapComplete ? (
              <RecapSection
                key={currentSectionIndex}
                sectionIndex={currentSectionIndex}
                answers={answers}
              />
            ) : (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center space-y-4"
              >
                <div className="w-20 h-20 bg-white/20 rounded-full mx-auto flex items-center justify-center animate-pulse">
                  <svg className="w-10 h-10 text-[#FAE4AB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-lg font-medium text-[#FAE4AB]">All Stars Connected</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading Spinner ring if processing */}
          {!recapComplete && (
            <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
          )}
          {status === 'processing' && !recapComplete && (
            <div className="absolute inset-0 border-4 border-t-white/30 rounded-full animate-spin duration-3000" />
          )}
        </div>

        {/* Status Text (Debug or User Info) */}
        {/* <div className="text-xs text-white/30">
           Status: {status} | Recap: {currentSectionIndex}/{surveySections.length}
        </div> */}

      </div>
    </main>
  )
}

// Sub-component for individual section recap
function RecapSection({ sectionIndex, answers }: { sectionIndex: number, answers: any[] }) {
  if (sectionIndex >= surveySections.length) return null
  const section = surveySections[sectionIndex]

  // Filter questions for this section
  const sectionQuestions = questions.filter(q => section.questionIds.includes(q.id))

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      className="w-full h-full flex flex-col items-center justify-center space-y-6"
    >
      <div className="space-y-2">
        <h3 className="text-[#FAE4AB] font-bold text-xl tracking-widest uppercase opacity-80">
          SECTION {sectionIndex + 1}
        </h3>
        <h2 className="text-3xl md:text-4xl font-bold text-white">
          {section.keyword}
        </h2>
      </div>

      <div className="flex gap-2 justify-center flex-wrap">
        {sectionQuestions.map((q, i) => {
          // Find answer value
          const ans = answers.find(a => a.questionId === q.id)
          const val = ans ? ans.value : 0
          return (
            <motion.div
              key={q.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1, transition: { delay: i * 0.2 } }}
              className={`w-3 h-3 rounded-full ${val > 3 ? 'bg-[#FAE4AB] shadow-[0_0_10px_#FAE4AB]' : 'bg-white/30'}`}
            />
          )
        })}
      </div>

      <p className="text-white/60 text-sm max-w-[80%] break-keep leading-relaxed">
        {section.message.split('\n')[0]}...
      </p>
    </motion.div>
  )
}

export default function LoadingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <LoadingPageContent />
    </Suspense>
  )
}


