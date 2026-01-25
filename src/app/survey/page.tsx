'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useTestStore } from '@/lib/store/testStore'
import { questions } from '@/data/questions'
import { surveySections } from '@/data/surveySections'
import { emotionQuestions, EmotionSurveyAnswers } from '@/data/emotionSurvey'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'
import { sectionGradients } from './sectionGradients'
import SurveyBackground from './SurveyBackground'

export default function SurveyPage() {
  const router = useRouter()
  const { answers, addAnswer, userInfo, sessionId, setSessionId, setUserInfo, emotionSurvey, setEmotionSurvey } = useTestStore()
  const { setStage, currentTheme } = useJourneyTheme()
  
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0) // 0-6 (7 sections total)
  const [previousSectionIndex, setPreviousSectionIndex] = useState(0) // 이전 섹션 인덱스 (크로스 디졸브용)
  const [pageAnswers, setPageAnswers] = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSectionMessage, setShowSectionMessage] = useState(true)
  const [isTransitioning, setIsTransitioning] = useState(false) // 섹션 전환 중 상태
  const [showAdditionalQuestions, setShowAdditionalQuestions] = useState(false) // 추가 문항 섹션 표시 여부
  const [showDemographicForm, setShowDemographicForm] = useState(false) // 인구 통계학 폼 표시 여부
  const [showEmotionSurvey, setShowEmotionSurvey] = useState(false) // 감정 설문 표시 여부
  const [ageGroup, setAgeGroup] = useState<string>(userInfo.ageGroup || '')
  const [gender, setGender] = useState<string>(userInfo.gender || '')
  const [occupation, setOccupation] = useState<string>(userInfo.occupation || '')

  // 감정 설문 응답 상태
  const [emotionAnswers, setEmotionAnswers] = useState<EmotionSurveyAnswers>({
    currentMood: emotionSurvey.currentMood || '',
    desiredFeeling: emotionSurvey.desiredFeeling || '',
    stressLevel: emotionSurvey.stressLevel || '',
    energyState: emotionSurvey.energyState || '',
    personalMessage: emotionSurvey.personalMessage || '',
    userEmotionWord: emotionSurvey.userEmotionWord || '',
    userSelectedSituation: emotionSurvey.userSelectedSituation || '',
  })

  const totalPages = surveySections.length // 7 pages (one per section)
  const currentSection = surveySections[currentSectionIndex]
  
  // 현재 섹션의 질문들을 가져오기
  const pageQuestions = useMemo(() => {
    return questions.filter(q => currentSection.questionIds.includes(q.id))
  }, [currentSection])
  
  const progress = ((currentSectionIndex + 1) / totalPages) * 100

  // Apply theme based on current section
  useEffect(() => {
    setStage('survey', currentSectionIndex)
  }, [currentSectionIndex, setStage])

  // 세션 확인 (이미 start 페이지에서 생성됨)
  useEffect(() => {
    const checkSession = () => {
      console.log('🔍 [Survey] Checking session...')
      console.log('  - sessionId from store:', sessionId)
      console.log('  - localStorage keys:', Object.keys(localStorage))
      
      // 세션이 없으면 localStorage에서 가져오기
      if (!sessionId) {
        const storedSessionId = localStorage.getItem('erasSessionId')
        console.log('  - localStorage erasSessionId:', storedSessionId)
        
        if (storedSessionId) {
          setSessionId(storedSessionId)
          console.log('✅ Session loaded from storage:', storedSessionId)
        } else {
          // 세션이 없으면 start 페이지로 리다이렉트
          console.error('❌ No session found!')
          console.log('  - Redirecting to /start')
          router.push('/start')
        }
      } else {
        console.log('✅ Session already exists:', sessionId)
      }
    }

    checkSession()
  }, [sessionId, setSessionId, router])

  // 섹션 변경 시 기존 답변 로드 및 섹션 메시지 표시
  useEffect(() => {
    const newPageAnswers: Record<string, number> = {}
    pageQuestions.forEach(q => {
      const existingAnswer = answers.find(a => a.questionId === q.id)
      if (existingAnswer) {
        newPageAnswers[q.id] = existingAnswer.value
      } else {
        newPageAnswers[q.id] = 3 // Default value
      }
    })
    setPageAnswers(newPageAnswers)
    // 모든 섹션에서 메시지를 표시 (섹션 7 포함)
    setShowSectionMessage(true)
  }, [currentSectionIndex, pageQuestions, answers])

  // 그라데이션 배경 전환을 위한 상태
  const [isBgTransitioning, setIsBgTransitioning] = useState(false)

  // 섹션 변경 시 부드러운 전환 효과
  useEffect(() => {
    if (currentSectionIndex !== previousSectionIndex) {
      setIsBgTransitioning(true)

      const timer = setTimeout(() => {
        setPreviousSectionIndex(currentSectionIndex)
        setIsBgTransitioning(false)
      }, 300) // 0.3초 전환 시간

      return () => clearTimeout(timer)
    }
  }, [currentSectionIndex, previousSectionIndex])

  const handleAnswer = (questionId: string, value: number) => {
    setPageAnswers(prev => ({ ...prev, [questionId]: value }))
  }

  const handleNext = async () => {
    console.log('📝 [Survey] handleNext clicked')
    console.log('  - Current section:', currentSectionIndex + 1)
    console.log('  - Session ID:', sessionId)
    console.log('  - Questions in section:', pageQuestions.length)
    
    setIsLoading(true)
    setError(null)

    try {
      // ✅ 로컬 스토어에만 저장 (서버 저장은 마지막에 한 번만!)
      console.log('  - Saving to local store...')
      pageQuestions.forEach(question => {
        const value = pageAnswers[question.id] ?? 3
        addAnswer({ questionId: question.id, value })
      })
      console.log('  ✅ Local store saved')

      // Check if this is the last section
      if (currentSectionIndex < totalPages - 1) {
        console.log('  - Moving to next section...')
        
        // 🎯 트랜지션 개선: 이전 콘텐츠 완전히 제거 후 새 섹션 표시
        setShowSectionMessage(false) // 1. 먼저 메시지 숨김
        
        setTimeout(() => {
          setIsTransitioning(true) // 2. 트랜지션 시작 (스피너 표시)
        }, 100)
        
        setTimeout(() => {
          setCurrentSectionIndex(currentSectionIndex + 1) // 3. 섹션 변경
        }, 400)
        
        setTimeout(() => {
          setIsTransitioning(false) // 4. 트랜지션 종료
          console.log('  ✅ Moved to section', currentSectionIndex + 2)
        }, 500)
      } else {
        console.log('  - Last section! Moving to additional questions...')
        
        // 섹션 7에서 다음 버튼 클릭 시 추가 문항 섹션으로 이동
        setShowSectionMessage(false)
        setShowAdditionalQuestions(true)
        setIsLoading(false)
      }
    } catch (error) {
      console.error('❌ Survey submission error:', error)
      setError('네트워크 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrevious = () => {
    if (currentSectionIndex > 0) {
      // 🎯 트랜지션 개선: 이전 콘텐츠 완전히 제거 후 이전 섹션 표시
      setShowSectionMessage(false) // 1. 먼저 메시지 숨김
      
      setTimeout(() => {
        setIsTransitioning(true) // 2. 트랜지션 시작 (스피너 표시)
      }, 100)
      
      setTimeout(() => {
        setCurrentSectionIndex(currentSectionIndex - 1) // 3. 섹션 변경
      }, 400)
      
      setTimeout(() => {
        setIsTransitioning(false) // 4. 트랜지션 종료
      }, 500)
    } else {
      // 첫 섹션에서 이전 버튼을 누르면 consent 페이지로 이동
      router.push('/consent')
    }
  }

  const isPageComplete = pageQuestions.every(q => pageAnswers[q.id] !== undefined)

  // 답변 저장 및 다음 페이지로 이동하는 함수
  const saveAnswersAndContinue = async () => {
    console.log('  - Last section! Saving all answers to server...')
    
    // 🚀 마지막 섹션: 모든 답변을 한 번에 서버로 전송
    if (sessionId && answers.length > 0) {
      console.log('  - Total answers to save:', answers.length)
      console.log('  - Saving all answers in parallel...')
      
      const savePromises = answers.map(answer => {
        return fetch('/api/test/answer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            answer: {
              questionId: answer.questionId,
              value: answer.value,
              responseTime: 0
            }
          })
        }).then(res => {
          if (!res.ok) {
            console.warn(`    ⚠️ Q${answer.questionId} failed:`, res.status)
          }
          return res.json()
        }).catch(err => {
          console.warn(`    ❌ Q${answer.questionId} error:`, err)
          return null
        })
      })
      
      // 모든 저장 요청을 동시에 실행
      const results = await Promise.all(savePromises)
      const successCount = results.filter(r => r?.success).length
      console.log(`  ✅ Server save complete: ${successCount}/${answers.length}`)
      
      // 인구 통계학 정보를 세션에 업데이트
      if (userInfo.ageGroup || userInfo.gender || userInfo.occupation) {
        try {
          await fetch(`/api/session/${sessionId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ageGroup: userInfo.ageGroup,
              gender: userInfo.gender,
              occupation: userInfo.occupation,
            })
          })
          console.log('  ✅ Demographic info updated')
        } catch (err) {
          console.warn('  ⚠️ Failed to update demographic info:', err)
        }
      }
      
      // Save sessionId for loading page
      localStorage.setItem('erasSessionId', sessionId)
      console.log('  - Navigating to /loading-page')
      router.push(`/loading-page?sessionId=${sessionId}`)
    } else {
      console.error('  ❌ No sessionId or answers!')
      router.push(`/loading-page`)
    }
  }

  // 인구 통계학 폼 제출 핸들러 (다음: 감정 설문으로 이동)
  const handleDemographicSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!ageGroup || !gender || !occupation) {
      setError('연령대, 성별, 직업을 모두 선택해주세요.')
      return
    }

    // 사용자 정보 저장
    setUserInfo({ ageGroup, gender, occupation })
    console.log('  - Saved demographic info:', { ageGroup, gender, occupation })

    // 감정 설문으로 이동
    setShowDemographicForm(false)
    setShowEmotionSurvey(true)
    setError(null)
  }

  // 감정 설문 응답 핸들러
  const handleEmotionAnswer = (questionId: keyof EmotionSurveyAnswers, value: string) => {
    setEmotionAnswers(prev => ({ ...prev, [questionId]: value }))
  }

  // 감정 설문 완료 여부 확인
  const isEmotionSurveyComplete =
    emotionAnswers.currentMood &&
    emotionAnswers.desiredFeeling &&
    emotionAnswers.stressLevel &&
    emotionAnswers.energyState

  // 감정 설문 제출 핸들러
  const handleEmotionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isEmotionSurveyComplete) {
      setError('모든 감정 설문에 답해주세요.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // 감정 설문 응답 저장
      setEmotionSurvey(emotionAnswers)
      console.log('  - Saved emotion survey:', emotionAnswers)

      // 답변 저장 및 진행
      await saveAnswersAndContinue()
    } catch (error) {
      console.error('❌ Emotion survey submission error:', error)
      setError('정보 저장 중 오류가 발생했습니다.')
      setIsLoading(false)
    }
  }

  // 섹션별 배경 이미지 컴포넌트 (Framer Motion 기반 자연스러운 전환)
  const SectionBackground = () => {
    return <SurveyBackground step={currentSectionIndex} />
  }

  return (
    <main 
      className="min-h-screen flex items-center justify-center p-4 safe-y safe-x transition-colors duration-1000 relative overflow-y-auto font-eulyoo"
      style={{ 
        color: 'var(--journey-text)',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 1rem))',
        opacity: 1,
        backgroundColor: 'transparent',
        zIndex: 1,
        fontFamily: 'var(--font-eulyoo)',
      }}
    >
      <SectionBackground />
      {isTransitioning ? (
        // 트랜지션 중에는 빈 화면 표시
        <div className="max-w-4xl w-full flex items-center justify-center relative z-10">
          <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      ) : showAdditionalQuestions ? (
        // 추가 문항 섹션
        <div className="max-w-2xl w-full space-y-4 md:space-y-8 py-4 relative z-10">
          <div className="text-center space-y-2 md:space-y-4">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">이제 거의 다 왔습니다!</h1>
            <p className="text-base md:text-lg opacity-80">
              마지막으로 몇 가지 질문을 더 드릴게요
            </p>
          </div>

          <div className="space-y-4 md:space-y-6">
            {/* 문항 1: 사용자 감정 단어 (주관식) */}
            <div
              className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5"
              style={{
                background: '#F4F4F4',
                boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
                borderRadius: '26px'
              }}
            >
              <label className="block text-lg md:text-xl font-semibold text-stone-900">
                최근 1~2주 안에, 내 감정이 가장 또렷하게 느껴졌던 순간이나 장면을 하나 떠올려 적어주세요.
              </label>
              <p className="text-sm text-stone-600">
                아주 짧아도 괜찮고, 그 순간이 잘 떠오르지 않아도 괜찮습니다. 그럼에도 계속 알아 차리려는 시도를 하는 것은 의미있고, 지금 이 순간이 그 순간이니까요.
              </p>
              <textarea
                value={emotionAnswers.userEmotionWord || ''}
                onChange={(e) => handleEmotionAnswer('userEmotionWord', e.target.value)}
                placeholder="자유롭게 작성해주세요 (선택사항)"
                className="w-full min-h-[120px] px-4 py-3 text-base border-2 rounded-xl
                         bg-white/50 backdrop-blur-sm text-stone-900
                         focus:outline-none transition-colors
                         focus:border-stone-500 touch-manipulation resize-none"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  borderColor: 'rgba(135, 135, 135, 0.53)'
                }}
              />
            </div>

            {/* 문항 2: 사용자 선택 상황 (객관식) */}
            <div
              className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5"
              style={{
                background: '#F4F4F4',
                boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
                borderRadius: '26px'
              }}
            >
              <label className="block text-lg md:text-xl font-semibold text-stone-900">
                요즘 마음의 에너지를 가장 많이 쓰고 있는 주제나 상황을 골라주세요.
              </label>
              <div className="space-y-2 md:space-y-3">
                {[
                  { value: '1', label: '앞으로의 방향이나 선택을 고민하는 일 (진로, 결정, 다음 단계 등)' },
                  { value: '2', label: '사람들과의 관계 속에서 생기는 생각들 (거리, 역할, 기대, 오해 등)' },
                  { value: '3', label: '나 자신에 대한 생각이나 평가 (잘하고 있는지, 충분한지 등)' },
                  { value: '4', label: '변화나 새로운 상황을 앞두고 드는 감정' },
                  { value: '5', label: '특별한 이유 없이 마음이 자주 머무는 상태 (생각이 많아짐, 멍해짐 등)' },
                  { value: '6', label: '특정한 하나보다는 여러 가지가 겹쳐 있는 느낌' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleEmotionAnswer('userSelectedSituation', option.value)}
                    className={`w-full min-h-[48px] px-4 md:px-6 py-3 md:py-4 rounded-xl font-medium transition-all touch-manipulation text-left ${
                      emotionAnswers.userSelectedSituation === option.value
                        ? 'bg-stone-900 text-white active:scale-95'
                        : 'bg-white/50 text-stone-900 border border-stone-300 active:scale-95'
                    }`}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="text-center text-sm md:text-base text-red-300 bg-red-900/20 rounded-xl p-3 md:p-4 relative z-10">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowAdditionalQuestions(false)
                  setShowSectionMessage(true)
                  setCurrentSectionIndex(totalPages - 1)
                }}
                className="flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation bg-white/90 text-stone-900 border border-stone-300 active:scale-95"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                ← 이전
              </button>
              <button
                type="button"
                onClick={() => {
                  // 추가 문항 응답 저장
                  setEmotionSurvey({
                    userEmotionWord: emotionAnswers.userEmotionWord,
                    userSelectedSituation: emotionAnswers.userSelectedSituation,
                  })
                  console.log('  - Saved additional questions:', {
                    userEmotionWord: emotionAnswers.userEmotionWord,
                    userSelectedSituation: emotionAnswers.userSelectedSituation,
                  })
                  // 인구통계 폼으로 이동
                  setShowAdditionalQuestions(false)
                  setShowDemographicForm(true)
                  setError(null)
                }}
                className="flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation bg-stone-900 text-white active:scale-95 active:shadow-md"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                다음 →
              </button>
            </div>
          </div>
        </div>
      ) : showDemographicForm ? (
        // 인구 통계학 폼 표시
        <div className="max-w-2xl w-full space-y-4 md:space-y-8 py-4 relative z-10">
          <div className="text-center space-y-2 md:space-y-4">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">추가 정보</h1>
            <p className="text-base md:text-lg opacity-80">
              결과 분석을 위해 추가 정보를 입력해주세요
            </p>
          </div>

          <form onSubmit={handleDemographicSubmit} className="space-y-4 md:space-y-6">
            {/* 연령대 선택 */}
            <div className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5" style={{
              background: '#F4F4F4',
              boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
              borderRadius: '26px'
            }}>
              <label className="block text-lg md:text-xl font-semibold text-stone-900">
                연령대를 선택해주세요
              </label>
              <div className="grid grid-cols-2 gap-2 md:gap-3">
                {['10대', '20대', '30대', '40대+'].map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setAgeGroup(age)}
                    className={`min-h-[48px] px-4 md:px-6 py-3 md:py-4 rounded-xl font-medium transition-all touch-manipulation ${
                      ageGroup === age
                        ? 'bg-stone-900 text-white active:scale-95'
                        : 'bg-white/50 text-stone-900 border border-stone-300 active:scale-95'
                    }`}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>

            {/* 성별 선택 */}
            <div className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5" style={{
              background: '#F4F4F4',
              boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
              borderRadius: '26px'
            }}>
              <label className="block text-lg md:text-xl font-semibold text-stone-900">
                성별을 선택해주세요
              </label>
              <div className="grid grid-cols-2 gap-2 md:gap-3">
                {['남성', '여성'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`min-h-[48px] px-4 md:px-6 py-3 md:py-4 rounded-xl font-medium transition-all touch-manipulation ${
                      gender === g
                        ? 'bg-stone-900 text-white active:scale-95'
                        : 'bg-white/50 text-stone-900 border border-stone-300 active:scale-95'
                    }`}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* 직업 선택 */}
            <div className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5" style={{
              background: '#F4F4F4',
              boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
              borderRadius: '26px'
            }}>
              <label className="block text-lg md:text-xl font-semibold text-stone-900">
                직업을 선택해주세요
              </label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full min-h-[48px] px-4 py-3 text-base border-2 rounded-xl
                         bg-white/10 backdrop-blur-sm
                         focus:outline-none transition-colors
                         focus:border-white/50 touch-manipulation
                         [&>option]:bg-stone-900 [&>option]:text-white"
                style={{ 
                  WebkitTapHighlightColor: 'transparent',
                  color: 'var(--border-dark)',
                  borderColor: 'rgba(135, 135, 135, 0.53)'
                }}
              >
                <option value="">선택해주세요</option>
                <option value="학생">학생</option>
                <option value="직장인">직장인</option>
                <option value="자영업자">자영업자</option>
                <option value="무직">무직</option>
                <option value="기타">기타</option>
              </select>
            </div>

            {error && (
              <div className="text-center text-sm md:text-base text-red-300 bg-red-900/20 rounded-xl p-3 md:p-4 relative z-10">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDemographicForm(false)
                  setShowAdditionalQuestions(true)
                }}
                className="flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation bg-white/90 text-stone-900 border border-stone-300 active:scale-95"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                ← 이전
              </button>
              <button
                type="submit"
                disabled={!ageGroup || !gender || !occupation}
                className={`flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation ${
                  ageGroup && gender && occupation
                    ? 'bg-stone-900 text-white active:scale-95 active:shadow-md'
                    : 'bg-stone-400 opacity-50 cursor-not-allowed text-white'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                다음 →
              </button>
            </div>
          </form>
        </div>
      ) : showEmotionSurvey ? (
        // 감정 설문 표시
        <div className="max-w-2xl w-full space-y-4 md:space-y-8 py-4 relative z-10">
          <div className="text-center space-y-2 md:space-y-4">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">감정 설문</h1>
            <p className="text-base md:text-lg opacity-80">
              지금 이 순간의 마음을 들려주세요
            </p>
          </div>

          <form onSubmit={handleEmotionSubmit} className="space-y-4 md:space-y-6">
            {/* 객관식 질문들 */}
            {emotionQuestions.filter(q => q.type === 'multiple_choice').map((question) => (
              <div
                key={question.id}
                className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5"
                style={{
                  background: '#F4F4F4',
                  boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
                  borderRadius: '26px'
                }}
              >
                <label className="block text-lg md:text-xl font-semibold text-stone-900">
                  {question.question}
                </label>
                <div className="space-y-2 md:space-y-3">
                  {question.options?.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleEmotionAnswer(question.id as keyof EmotionSurveyAnswers, option.value)}
                      className={`w-full min-h-[48px] px-4 md:px-6 py-3 md:py-4 rounded-xl font-medium transition-all touch-manipulation text-left ${
                        emotionAnswers[question.id as keyof EmotionSurveyAnswers] === option.value
                          ? 'bg-stone-900 text-white active:scale-95'
                          : 'bg-white/50 text-stone-900 border border-stone-300 active:scale-95'
                      }`}
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* 주관식 질문 */}
            {emotionQuestions.filter(q => q.type === 'open_ended').map((question) => (
              <div
                key={question.id}
                className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5"
                style={{
                  background: '#F4F4F4',
                  boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
                  borderRadius: '26px'
                }}
              >
                <label className="block text-lg md:text-xl font-semibold text-stone-900">
                  {question.question}
                </label>
                <textarea
                  value={emotionAnswers.personalMessage}
                  onChange={(e) => handleEmotionAnswer('personalMessage', e.target.value)}
                  placeholder="자유롭게 작성해주세요 (선택사항)"
                  className="w-full min-h-[120px] px-4 py-3 text-base border-2 rounded-xl
                           bg-white/50 backdrop-blur-sm text-stone-900
                           focus:outline-none transition-colors
                           focus:border-stone-500 touch-manipulation resize-none"
                  style={{
                    WebkitTapHighlightColor: 'transparent',
                    borderColor: 'rgba(135, 135, 135, 0.53)'
                  }}
                />
              </div>
            ))}

            {error && (
              <div className="text-center text-sm md:text-base text-red-300 bg-red-900/20 rounded-xl p-3 md:p-4 relative z-10">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowEmotionSurvey(false)
                  setShowDemographicForm(true)
                }}
                className="flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation bg-white/90 text-stone-900 border border-stone-300 active:scale-95"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                ← 이전
              </button>
              <button
                type="submit"
                disabled={!isEmotionSurveyComplete || isLoading}
                className={`flex-1 min-h-[48px] px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation ${
                  isEmotionSurveyComplete && !isLoading
                    ? 'bg-stone-900 text-white active:scale-95 active:shadow-md'
                    : 'bg-stone-400 opacity-50 cursor-not-allowed text-white'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {isLoading ? '저장 중...' : '결과 확인하기 →'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="max-w-4xl w-full space-y-4 md:space-y-8 relative z-10">
          {/* Section Message (shown at start of each section) */}
          {showSectionMessage && currentSection && (
          <div 
            key={`section-${currentSectionIndex}-message`}
            className="bg-white/90 backdrop-blur-md rounded-2xl p-4 md:p-8 space-y-4 md:space-y-6 border border-white/30 shadow-lg"
            style={{
              animation: 'fadeInUp 0.4s ease-out forwards',
              color: 'rgba(0, 0, 0, 0.9)'
            }}
          >
            <div className="text-center space-y-2 md:space-y-3">
              <div className="text-xs md:text-sm opacity-70 font-medium" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                SECTION {currentSectionIndex + 1}
              </div>
              <h2 
                key={`keyword-${currentSectionIndex}`}
                className="text-xl md:text-3xl lg:text-4xl font-bold leading-tight" 
                style={{ 
                  color: 'var(--clay-dark)',
                  animation: 'fadeIn 0.5s ease-out 0.2s forwards',
                  opacity: 0
                }}
              >
                {currentSection.keyword}
              </h2>
            </div>
            <p 
              key={`message-${currentSectionIndex}`}
              className="text-sm md:text-lg lg:text-xl leading-relaxed whitespace-pre-line text-center"
              style={{
                color: 'rgba(0, 0, 0, 0.85)',
                animation: 'fadeIn 0.5s ease-out 0.4s forwards',
                opacity: 0
              }}
            >
              {currentSection.message}
            </p>
            <div 
              className="flex justify-center pt-3 md:pt-4"
              style={{
                animation: 'fadeIn 0.5s ease-out 0.6s forwards',
                opacity: 0
              }}
            >
              <button
                onClick={() => setShowSectionMessage(false)}
                className="min-h-[48px] px-6 md:px-8 py-3 bg-white text-stone-900 rounded-xl font-semibold 
                         active:scale-95 active:shadow-md transition-all touch-manipulation"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                시작하기
              </button>
            </div>
          </div>
        )}

            {!showSectionMessage && (
          <>
            {/* Progress Bar */}
            <div className="space-y-2 relative z-10">
              <div className="flex justify-between text-xs md:text-sm opacity-80">
                <span>
                  섹션 {currentSectionIndex + 1} / {totalPages}
                </span>
                <span>{Math.round(progress)}% 완료</span>
              </div>
              <div className="h-2 md:h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white/60 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Questions */}
            <div className="space-y-4 md:space-y-6 relative z-10">
              {pageQuestions.map((question, idx) => {
                const value = pageAnswers[question.id] ?? 3

                return (
                  <div
                    key={question.id}
                    className="rounded-3xl p-6 md:p-8 space-y-4 md:space-y-5 animate-fadeInUp"
                    style={{
                      background: '#F4F4F4',
                      boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
                      borderRadius: '26px',
                      color: 'rgba(0, 0, 0, 0.9)'
                    }}
                  >
                    <h3 className="text-base md:text-lg font-semibold leading-relaxed">
                      {question.text}
                    </h3>

                    {/* Slider */}
                    <div className="space-y-2 md:space-y-3">
                      <div className="flex justify-between text-xs md:text-sm opacity-70">
                        <span>전혀 아니다</span>
                        <span>매우 그렇다</span>
                      </div>

                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={value}
                        onChange={(e) => handleAnswer(question.id, Number(e.target.value))}
                        className="w-full h-3 md:h-2 bg-stone-300 rounded-full appearance-none cursor-pointer slider-thumb touch-none"
                        style={{
                          WebkitTapHighlightColor: 'transparent',
                          touchAction: 'none',
                        }}
                      />

                      <div className="flex justify-between gap-1 md:gap-2 px-1">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            onClick={() => handleAnswer(question.id, num)}
                            className={`w-12 h-12 md:w-10 md:h-10 min-w-[48px] min-h-[48px] rounded-full text-sm md:text-sm font-medium transition-all touch-manipulation ${
                              value === num
                                ? 'bg-stone-900 text-white scale-105 active:scale-100'
                                : 'bg-white/50 text-stone-900 border border-stone-300 active:scale-95'
                            }`}
                            style={{ WebkitTapHighlightColor: 'transparent' }}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {error && (
              <div className="text-center text-red-300 bg-red-900/20 rounded-xl p-4 relative z-10">
                {error}
              </div>
            )}

            {/* Navigation */}
            <div className="flex flex-col sm:flex-row gap-2 md:gap-3 pt-2 md:pt-0 relative z-10">
              <button
                onClick={handlePrevious}
                disabled={isLoading}
                className={`flex-1 min-h-[48px] px-4 md:px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation ${
                  isLoading
                    ? 'bg-stone-400 opacity-50 cursor-not-allowed text-white'
                    : 'bg-white/90 text-stone-900 border border-stone-300 active:scale-95'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {currentSectionIndex === 0 ? '← 이전' : '← 이전 섹션'}
              </button>
              <button
                onClick={handleNext}
                disabled={!isPageComplete || isLoading}
                className={`flex-1 min-h-[48px] px-4 md:px-6 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation ${
                  !isPageComplete || isLoading
                    ? 'bg-stone-400 opacity-50 cursor-not-allowed text-white'
                    : 'bg-stone-900 text-white active:scale-95 active:shadow-md'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {isLoading
                  ? '저장 중...'
                  : currentSectionIndex === totalPages - 1
                  ? '다음 →'
                  : '다음 섹션 →'}
              </button>
            </div>
          </>
        )}
        </div>
      )}

      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #292524;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
          touch-action: none;
        }
        .slider-thumb::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #292524;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
          touch-action: none;
        }
        @media (min-width: 768px) {
          .slider-thumb::-webkit-slider-thumb {
            width: 20px;
            height: 20px;
          }
          .slider-thumb::-moz-range-thumb {
            width: 20px;
            height: 20px;
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.4s ease-out;
        }
      `}</style>
    </main>
  )
}
