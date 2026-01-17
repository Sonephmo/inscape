'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTestStore } from '@/lib/store/testStore'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'

const introTexts = [
  '당신의 감정은\n 어떻게 작동하나요?',
  'ERAS',
  '감정 시스템 탐험을 시작합니다',
]

export default function StartPage() {
  const router = useRouter()
  const { setStage } = useJourneyTheme()
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [showIntro, setShowIntro] = useState(true)
  const [fadeState, setFadeState] = useState<'in' | 'out'>('in')
  const [nickname, setNickname] = useState('')
  const [isMounted, setIsMounted] = useState(false)
  const [isCreatingSession, setIsCreatingSession] = useState(false)
  const { setUserInfo, setSessionId } = useTestStore()

  // Handle client-side mounting
  useEffect(() => {
    console.log('StartPage mounted')
    setIsMounted(true)
    // Reset animation state when page loads
    setCurrentTextIndex(0)
    setShowIntro(true)
    setFadeState('in')
  }, [])

  useEffect(() => {
    if (isMounted) {
      setStage('intro')
    }
  }, [setStage, isMounted])

  useEffect(() => {
    if (!isMounted || !showIntro) return

    console.log('Animation step:', currentTextIndex, '/', introTexts.length)

    if (currentTextIndex < introTexts.length) {
      const timer = setTimeout(() => {
        console.log('Fading out text:', currentTextIndex)
        setFadeState('out')
        
        setTimeout(() => {
          console.log('Moving to next text:', currentTextIndex + 1)
          setCurrentTextIndex(prev => prev + 1)
          setFadeState('in')
        }, 500)
      }, 2000) // Show each text for 2 seconds

      return () => clearTimeout(timer)
    } else {
      // Animation complete, show form
      console.log('Animation complete, showing form')
      const formTimer = setTimeout(() => {
        setShowIntro(false)
      }, 1000)
      
      return () => clearTimeout(formTimer)
    }
  }, [currentTextIndex, showIntro, isMounted])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreatingSession(true)
    
    const trimmedNickname = nickname.trim() || 'Guest'
    
    console.log('🚀 [Start] Creating session for:', trimmedNickname)
    
    try {
      // 1. 사용자 정보 저장
      setUserInfo({ nickname: trimmedNickname })
      if (typeof window !== 'undefined') {
        localStorage.setItem('userNickname', trimmedNickname)
        console.log('  - Saved nickname to localStorage')
      }
      
      // 2. 세션 생성 (UUID 생성)
      console.log('  - Calling /api/session/create...')
      const response = await fetch('/api/session/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: trimmedNickname,
        }),
      })

      console.log('  - API response status:', response.status)
      const data = await response.json()
      console.log('  - API response data:', data)
      
      if (data.success && data.session?.id) {
        const sessionId = data.session.id
        
        // 3. 세션 ID 저장
        setSessionId(sessionId)
        if (typeof window !== 'undefined') {
          localStorage.setItem('erasSessionId', sessionId)
          console.log('  - Saved sessionId to localStorage:', sessionId)
          console.log('  - localStorage now contains:', Object.keys(localStorage))
        }
        
        console.log('✅ Session created successfully:', sessionId)
      } else {
        console.warn('⚠️ Session creation returned success=false or no session ID')
        console.warn('  - data:', data)
      }
      
      // 4. 다음 페이지로 이동
      console.log('  - Navigating to /photo')
      router.push('/photo')
    } catch (error) {
      console.error('❌ Failed to create session:', error)
      // 에러가 발생해도 계속 진행 (fallback 세션 사용)
      console.warn('  - Continuing to /photo without session')
      router.push('/photo')
    } finally {
      setIsCreatingSession(false)
    }
  }
  
  const handleSkip = async () => {
    setIsCreatingSession(true)
    
    console.log('🚀 [Start] Creating session (skip mode)')
    
    try {
      // 닉네임 없이도 세션 생성
      setUserInfo({ nickname: 'Guest' })
      
      console.log('  - Calling /api/session/create...')
      const response = await fetch('/api/session/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: 'Guest',
        }),
      })

      console.log('  - API response status:', response.status)
      const data = await response.json()
      console.log('  - API response data:', data)
      
      if (data.success && data.session?.id) {
        const sessionId = data.session.id
        setSessionId(sessionId)
        if (typeof window !== 'undefined') {
          localStorage.setItem('erasSessionId', sessionId)
          console.log('  - Saved sessionId to localStorage:', sessionId)
        }
        console.log('✅ Session created (skip):', sessionId)
      } else {
        console.warn('⚠️ Session creation failed in skip mode')
      }
      
      console.log('  - Navigating to /photo')
      router.push('/photo')
    } catch (error) {
      console.error('❌ Failed to create session (skip):', error)
      router.push('/photo')
    } finally {
      setIsCreatingSession(false)
    }
  }

  const handleSkipIntro = () => {
    setShowIntro(false)
  }

  // Don't render anything until mounted (prevent hydration mismatch)
  if (!isMounted) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  if (showIntro) {
    return (
      <main 
        className="min-h-screen flex items-center justify-center p-4 safe-y safe-x transition-colors duration-1000"
        style={{ backgroundColor: 'var(--journey-bg)', color: 'var(--journey-text)' }}
      >
        <div className="text-center space-y-4 md:space-y-8">
          <div
            className={`transition-opacity duration-500 min-h-[150px] md:min-h-[200px] flex items-center justify-center ${
              fadeState === 'in' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {currentTextIndex < introTexts.length && (
              <h1 className="text-2xl md:text-4xl lg:text-6xl font-bold whitespace-pre-line leading-tight">
                {introTexts[currentTextIndex] || '\u00A0'}
              </h1>
            )}
          </div>

          <button
            onClick={handleSkipIntro}
            className="min-h-[44px] text-sm opacity-50 active:opacity-100 transition-opacity underline touch-manipulation"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            건너뛰기
          </button>
        </div>
      </main>
    )
  }

  return (
    <main 
      className="min-h-screen flex items-center justify-center p-4 safe-y safe-x transition-colors duration-1000"
      style={{ backgroundColor: 'var(--journey-bg)', color: 'var(--journey-text)' }}
    >
      <div className="max-w-md w-full space-y-4 md:space-y-8 animate-fadeInUp">
        <div className="text-center space-y-2 md:space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold">안녕하세요!</h1>
          <p className="text-base md:text-lg opacity-80">
            당신만의 이야기를 들려주세요
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <div>
            <label
              htmlFor="nickname"
              className="block text-sm font-medium mb-2 opacity-90"
            >
              닉네임 (선택)
            </label>
            <input
              type="text"
              id="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="닉네임을 입력해주세요"
              autoComplete="nickname"
              autoCapitalize="words"
              autoCorrect="off"
              className="w-full px-4 py-3 text-base border-2 border-white/30 rounded-xl
                       bg-white/10 backdrop-blur-sm
                       focus:border-white/50 focus:outline-none transition-colors
                       placeholder:text-white/40 touch-manipulation"
              maxLength={20}
              style={{ WebkitTapHighlightColor: 'transparent' }}
            />
            <p className="mt-2 text-xs md:text-sm opacity-60">
              결과 페이지에 표시될 이름입니다
            </p>
          </div>

          <div className="flex flex-col gap-2 md:gap-3">
            <button
              type="submit"
              disabled={isCreatingSession}
              className="w-full min-h-[48px] px-6 py-3 bg-white text-stone-900 rounded-xl
                       font-semibold active:scale-95 active:shadow-md transition-all touch-manipulation
                       disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {isCreatingSession ? '세션 생성 중...' : '다음'}
            </button>
            <button
              type="button"
              onClick={handleSkip}
              disabled={isCreatingSession}
              className="w-full min-h-[48px] px-6 py-3 border-2 border-white/30 rounded-xl
                       font-medium active:bg-white/10 active:scale-95 transition-all touch-manipulation
                       disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              건너뛰기
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              disabled={isCreatingSession}
              className="w-full min-h-[44px] px-6 py-2 text-xs md:text-sm opacity-60 active:opacity-100 transition-opacity touch-manipulation
                       disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              ← 메인으로
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out;
        }
      `}</style>
    </main>
  )
}
