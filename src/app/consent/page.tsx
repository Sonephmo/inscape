'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTestStore } from '@/lib/store/testStore'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'

export default function ConsentPage() {
  const router = useRouter()
  const { setStage } = useJourneyTheme()
  const { setUserInfo } = useTestStore()
  
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false)
  const [email, setEmail] = useState('')
  const [isEmailValid, setIsEmailValid] = useState(true)

  useEffect(() => {
    setStage('intro')
  }, [setStage])

  const validateEmail = (email: string) => {
    if (!email) return true // Empty is valid (optional)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setEmail(value)
    setIsEmailValid(validateEmail(value))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!agreedToTerms || !agreedToPrivacy) {
      alert('필수 약관에 동의해주세요.')
      return
    }

    if (email && !isEmailValid) {
      alert('올바른 이메일 주소를 입력해주세요.')
      return
    }

    // Save email to user info
    if (email) {
      setUserInfo({ email })
      localStorage.setItem('userEmail', email)
    }

    // Proceed to survey
    router.push('/survey')
  }

  const isFormValid = agreedToTerms && agreedToPrivacy && isEmailValid

  return (
    <main 
      className="min-h-screen flex items-center justify-center p-4 safe-y safe-x transition-colors duration-1000"
      style={{ backgroundColor: 'var(--journey-bg)', color: 'var(--journey-text)' }}
    >
      <div className="max-w-2xl w-full space-y-4 md:space-y-8 animate-fadeInUp">
        <div className="text-center space-y-2 md:space-y-4">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">시작하기 전에</h1>
          <p className="text-base md:text-lg opacity-80">
            개인정보 처리 방침을 확인해주세요
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          {/* Terms and Conditions */}
          <div className="relative">
            {/* 블러 레이어 (Rectangle 3) - 글로우 효과 */}
            <div 
              className="absolute inset-0 rounded-[18px]"
              style={{
                background: 'rgba(255, 255, 255, 0.18)',
                border: '1px solid rgba(211, 226, 255, 0.79)',
                filter: 'blur(2px)',
                borderRadius: '18px',
              }}
            />
            
            {/* 메인 레이어 (Rectangle 2) */}
            <div 
              className="relative rounded-[18px] p-4 md:p-6 space-y-3 md:space-y-4"
              style={{
                background: 'rgba(255, 255, 255, 0.18)',
                border: '1px solid rgba(211, 226, 255, 0.79)',
                borderRadius: '18px',
              }}
            >
              <h2 className="text-lg md:text-xl font-semibold">약관 동의</h2>
              
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer group touch-manipulation">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-0.5 w-6 h-6 min-w-[44px] min-h-[44px] rounded border-2 border-white/30 
                             checked:bg-white checked:border-white
                             focus:outline-none focus:ring-2 focus:ring-white/50
                             cursor-pointer touch-manipulation"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  />
                  <span className="flex-1 group-active:opacity-80 transition-opacity text-sm md:text-base leading-relaxed">
                    <strong>[필수]</strong> 서비스 이용약관에 동의합니다
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer group touch-manipulation">
                  <input
                    type="checkbox"
                    checked={agreedToPrivacy}
                    onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                    className="mt-0.5 w-6 h-6 min-w-[44px] min-h-[44px] rounded border-2 border-white/30 
                             checked:bg-white checked:border-white
                             focus:outline-none focus:ring-2 focus:ring-white/50
                             cursor-pointer touch-manipulation"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  />
                  <span className="flex-1 group-active:opacity-80 transition-opacity text-sm md:text-base leading-relaxed">
                    <strong>[필수]</strong> 개인정보 수집 및 이용에 동의합니다
                  </span>
                </label>
              </div>

              <div className="text-xs md:text-sm opacity-60 space-y-1.5 md:space-y-2 pt-3 md:pt-4 border-t border-white/20">
                <p className="leading-relaxed">
                  • 수집 항목: 닉네임, 이메일(선택), 검사 응답 데이터
                </p>
                <p className="leading-relaxed">
                  • 이용 목적: ERAS 감정 프로필 분석 및 결과 제공
                </p>
                <p className="leading-relaxed">
                  • 보유 기간: 서비스 이용 종료 시까지 (최대 1년)
                </p>
              </div>
            </div>
          </div>

          {/* Email Collection (Optional) */}
          <div className="relative">
            {/* 블러 레이어 (Rectangle 3) - 글로우 효과 */}
            <div 
              className="absolute inset-0 rounded-[18px]"
              style={{
                background: 'rgba(255, 255, 255, 0.18)',
                border: '1px solid rgba(211, 226, 255, 0.79)',
                filter: 'blur(2px)',
                borderRadius: '18px',
              }}
            />
            
            {/* 메인 레이어 (Rectangle 2) */}
            <div 
              className="relative rounded-[18px] p-4 md:p-6 space-y-3 md:space-y-4"
              style={{
                background: 'rgba(255, 255, 255, 0.18)',
                border: '1px solid rgba(211, 226, 255, 0.79)',
                borderRadius: '18px',
              }}
            >
              <h2 className="text-lg md:text-xl font-semibold">이메일 주소 (선택)</h2>
              <p className="text-xs md:text-sm opacity-70 leading-relaxed">
                결과를 이메일로 받아보시려면 입력해주세요
              </p>
              
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="example@email.com"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                className={`w-full px-4 py-3 text-base border-2 rounded-xl
                         bg-white/10 backdrop-blur-sm
                         focus:outline-none transition-colors
                         placeholder:text-white/40 touch-manipulation
                         ${isEmailValid 
                           ? 'border-white/30 focus:border-white/50' 
                           : 'border-red-400 focus:border-red-500'
                         }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              />
              {!isEmailValid && (
                <p className="text-xs md:text-sm text-red-300">올바른 이메일 주소를 입력해주세요</p>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2 md:pt-4">
            <button
              type="button"
              onClick={() => router.push('/photo')}
              className="flex-1 min-h-[48px] px-6 py-3 md:py-4 border-2 border-white/30 rounded-xl
                       font-medium active:bg-white/10 active:scale-95 transition-all touch-manipulation"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              이전
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              className={`flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation
                       ${isFormValid
                         ? 'bg-white text-stone-900 active:scale-95 active:shadow-md'
                         : 'bg-white/20 opacity-50 cursor-not-allowed'
                       }`}
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              검사 시작하기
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

