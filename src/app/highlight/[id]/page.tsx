'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { highlightCards } from '@/data/highlightCards'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'
import { convertCodeToErasType } from '@/data/erasReferences'
import { replaceReportVariables } from '@/data/detailedReports'
import { EmotionSurveyAnswers } from '@/data/emotionSurvey'

interface ResultData {
  id: string
  sessionId: string
  erasType: string
  typeName: string
  scores: {
    S: number
    R: number
    K: number
    V: number
  }
  traits: any
  shareUrl: string
  viewCount: number
  shareCount: number
  createdAt: string
  image: {
    id: string
    url: string
    thumbnailUrl?: string
  } | null
}

interface ImageData {
  id: string
  url: string
  selected: boolean
}

// 터치 이벤트를 위한 인터페이스
interface TouchState {
  startY: number
  startTime: number
}

// 유형별 다크 그라데이션 색상 (리포트 페이지와 동일)
const typeGradients: Record<string, string> = {
  'SRKV': 'linear-gradient(113.58deg, #100730 0%, #090517 100.86%)',
  'SRKv': 'linear-gradient(113.58deg, #160B39 0%, #392F5C 100.86%)',
  'SRkV': 'linear-gradient(113.58deg, #271562 0%, #493B7A 100.86%)',
  'SRkv': 'linear-gradient(113.58deg, #271562 0%, #493B7A 50.91%)',
  'SrKV': 'linear-gradient(113.58deg, #3E2982 0%, #5D5087 50.91%, #656DB6 100.86%)',
  'SrKv': 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  'SrkV': 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  'Srkv': 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  'sRKV': 'linear-gradient(113.58deg, #100730 0%, #090517 100.86%)',
  'sRKv': 'linear-gradient(113.58deg, #160B39 0%, #392F5C 100.86%)',
  'sRkV': 'linear-gradient(113.58deg, #271562 0%, #493B7A 100.86%)',
  'sRkv': 'linear-gradient(113.58deg, #271562 0%, #493B7A 50.91%)',
  'srKV': 'linear-gradient(113.58deg, #3E2982 0%, #5D5087 50.91%, #656DB6 100.86%)',
  'srKv': 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  'srkV': 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  'srkv': 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
}

export default function HighlightPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { setStage } = useJourneyTheme()
  const [result, setResult] = useState<ResultData | null>(null)
  const [images, setImages] = useState<ImageData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [direction, setDirection] = useState<'up' | 'down'>('down')
  const [emotionSurvey, setEmotionSurvey] = useState<EmotionSurveyAnswers | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStateRef = useRef<TouchState | null>(null)
  const [visibleParagraphs, setVisibleParagraphs] = useState<number[]>([])

  // HHHH 형식을 SRKV 형식으로 변환
  const normalizedErasType = result ? convertCodeToErasType(result.erasType) : ''

  useEffect(() => {
    setStage('result')
  }, [])

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await fetch(`/api/result/${params.id}`)
        const data = await response.json()

        if (!data.success) {
          throw new Error(data.error || '결과를 불러올 수 없습니다.')
        }

        setResult(data.result)

        // 감정 설문 응답 가져오기 (localStorage에서)
        const storedEmotionSurvey = localStorage.getItem('inscape-test-storage')
        if (storedEmotionSurvey) {
          try {
            const parsed = JSON.parse(storedEmotionSurvey)
            if (parsed.state?.emotionSurvey) {
              setEmotionSurvey(parsed.state.emotionSurvey)
            }
          } catch (e) {
            console.warn('감정 설문 응답 파싱 실패:', e)
          }
        }

        // 세션의 생성된 이미지들을 가져오기
        if (data.result.sessionId) {
          try {
            const imagesResponse = await fetch(`/api/generate-image?sessionId=${data.result.sessionId}`)
            const imagesData = await imagesResponse.json()

            if (imagesData.success && imagesData.images && Array.isArray(imagesData.images)) {
              setImages(imagesData.images)
            }
          } catch (imgError) {
            // 이미지 로드 실패 시 그라데이션 사용
          }
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : '결과를 불러오는 중 오류가 발생했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchResult()
  }, [params.id])

  // 카드 인덱스 변경 시 텍스트 애니메이션 초기화
  useEffect(() => {
    if (!result || !normalizedErasType) return

    const cards = highlightCards[normalizedErasType] || []
    setVisibleParagraphs([])
    // 단락별로 순차적으로 표시
    if (cards && cards[currentCardIndex]) {
      const card = cards[currentCardIndex]
      card.body.forEach((_, index) => {
        setTimeout(() => {
          setVisibleParagraphs(prev => [...prev, index])
        }, index * 300) // 각 단락마다 300ms 간격
      })
    }
  }, [currentCardIndex, result])

  // 터치 이벤트 핸들링 (스냅 스크롤 제거)
  useEffect(() => {
    if (!containerRef.current || !result || !normalizedErasType) return

    const container = containerRef.current
    const cards = highlightCards[normalizedErasType] || []
    const totalCards = cards.length

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0]
      touchStateRef.current = {
        startY: touch.clientY,
        startTime: Date.now()
      }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStateRef.current) return

      const touch = e.changedTouches[0]
      const deltaY = touchStateRef.current.startY - touch.clientY
      const deltaTime = Date.now() - touchStateRef.current.startTime
      const minSwipeDistance = 50
      const maxSwipeTime = 300

      // 위로 스와이프 (다음 카드)
      if (deltaY > minSwipeDistance && deltaTime < maxSwipeTime) {
        handleNext()
      }
      // 아래로 스와이프 (이전 카드)
      else if (deltaY < -minSwipeDistance && deltaTime < maxSwipeTime) {
        handlePrev()
      }

      touchStateRef.current = null
    }

    // 클릭/터치로 다음 카드로 이동
    const handleClick = (e: MouseEvent) => {
      // 버튼이나 인터랙티브 요소 클릭은 무시
      const target = e.target as HTMLElement
      if (target.closest('button') || target.closest('a')) {
        return
      }

      // 화면 중앙 클릭 시 다음 카드로 이동
      const clickY = e.clientY
      const screenHeight = window.innerHeight
      const centerY = screenHeight / 2

      if (clickY > centerY - 100 && clickY < centerY + 100) {
        if (currentCardIndex < totalCards - 1) {
          handleNext()
        } else {
          // 마지막 카드에서 클릭 시 이미지 선택 페이지로 이동
          router.push(`/select?result=${params.id}`)
        }
      }
    }

    container.addEventListener('touchstart', handleTouchStart, { passive: true })
    container.addEventListener('touchend', handleTouchEnd, { passive: true })
    container.addEventListener('click', handleClick)

    return () => {
      container.removeEventListener('touchstart', handleTouchStart)
      container.removeEventListener('touchend', handleTouchEnd)
      container.removeEventListener('click', handleClick)
    }
  }, [currentCardIndex, result, params.id, router])

  // 키보드 네비게이션
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        handlePrev()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentCardIndex])

  const handleNext = () => {
    if (!result || !normalizedErasType) return
    const cards = highlightCards[normalizedErasType] || []
    if (cards.length === 0) return
    
    const nextIndex = Math.min(currentCardIndex + 1, cards.length - 1)
    if (nextIndex !== currentCardIndex) {
      setDirection('down')
      setCurrentCardIndex(nextIndex)
    } else if (nextIndex === cards.length - 1) {
      // 마지막 카드에서 다음으로 가면 이미지 선택 페이지로 이동
      router.push(`/select?result=${params.id}`)
    }
  }

  const handlePrev = () => {
    const prevIndex = Math.max(currentCardIndex - 1, 0)
    if (prevIndex !== currentCardIndex) {
      setDirection('up')
      setCurrentCardIndex(prevIndex)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">하이라이트를 준비하는 중...</p>
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-black">
        <div className="text-center max-w-md glass-panel-local p-8">
          <h1 className="text-2xl font-bold text-white mb-4">결과를 찾을 수 없습니다</h1>
          <p className="text-white/80 mb-6">{error || '유효하지 않은 결과 ID입니다.'}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl font-semibold transition-all"
          >
            홈으로 돌아가기
          </button>
        </div>
        <style jsx>{`
          .glass-panel-local {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%);
            backdrop-filter: saturate(180%) blur(20px);
            -webkit-backdrop-filter: saturate(180%) blur(20px);
            border-radius: 24px;
            border: 1px solid rgba(255, 255, 255, 0.2);
          }
        `}</style>
      </div>
    )
  }

  const cards = highlightCards[normalizedErasType] || []
  const gradient = typeGradients[normalizedErasType] || typeGradients['SRKV']
  const totalCards = cards.length

  // 배경에 1장 이미지 흐린 형태로 표시
  const getBackgroundImage = () => {
    if (images.length === 0) {
      return null
    }
    // 첫 번째 이미지만 사용
    return images[0]
  }

  if (totalCards === 0) {
    return (
      <main className="relative w-screen h-screen overflow-hidden flex items-center justify-center bg-black">
        <div className="absolute inset-0" style={{ background: gradient }} />
        <div className="glass-panel-empty max-w-sm w-full mx-6 relative z-10">
          <div className="text-center space-y-4 p-8">
            <p className="text-white text-lg">이 유형의 하이라이트 데이터를 준비 중입니다.</p>
            <button
              onClick={() => router.push(`/result/${params.id}`)}
              className="mt-4 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white font-semibold hover:bg-white/30 transition-all"
            >
              결과 페이지로 돌아가기
            </button>
          </div>
        </div>
        <style jsx>{`
          .glass-panel-empty {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%);
            backdrop-filter: saturate(180%) blur(20px);
            -webkit-backdrop-filter: saturate(180%) blur(20px);
            border-radius: 24px;
            border: 1px solid rgba(255, 255, 255, 0.2);
          }
        `}</style>
      </main>
    )
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden touch-pan-y bg-black">

      {/* 상단 헤더 */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 pt-8 pb-4">
        <div className="px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
          <p className="text-white/90 text-sm font-medium">
            {result.typeName}
          </p>
        </div>

        {/* 프로그레스 도트 */}
        <div className="flex gap-2">
          {Array.from({ length: totalCards }).map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDirection(i > currentCardIndex ? 'down' : 'up')
                setCurrentCardIndex(i)
              }}
              className={`transition-all duration-300 rounded-full ${
                i === currentCardIndex
                  ? 'w-8 h-2 bg-white'
                  : 'w-2 h-2 bg-white/40 hover:bg-white/60'
              }`}
              aria-label={`카드 ${i + 1}로 이동`}
            />
          ))}
        </div>
      </div>

      {/* 배경: 1장 이미지 흐린 형태로 표시 */}
      <div className="absolute inset-0 overflow-hidden">
        {getBackgroundImage() ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center animate-wave"
              style={{
                backgroundImage: `url(${getBackgroundImage()?.url})`,
                filter: 'blur(20px)',
                transform: 'scale(1.2)',
                opacity: 0.2,
              }}
            />
            {/* 검은색 투명 오버레이 */}
            <div className="absolute inset-0 bg-black/70 z-10" />
            {/* 퍼스널 컬러 그라데이션 오버레이 */}
            <div className="absolute inset-0 opacity-40 z-10" style={{ background: gradient }}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
            </div>
          </>
        ) : (
          <>
            {/* 그라데이션 오버레이 (이미지가 없을 때) */}
            <div className="absolute inset-0 animate-wave opacity-30 z-10" style={{ background: gradient }}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
            </div>
          </>
        )}
      </div>

      {/* 카드 컨테이너 */}
      <div
        ref={containerRef}
        className="h-full overflow-hidden scrollbar-hide relative z-20"
      >
        {cards.map((card, index) => {
          const isActive = index === currentCardIndex

          return (
            <section
              key={card.order}
              className={`absolute inset-0 flex items-center justify-center px-6 transition-opacity duration-700 ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >

              {/* 그레인 텍스처 오버레이 */}
              <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                  backgroundSize: '200px 200px',
                }}
              />

              {/* 카드 내용 */}
              <div className="max-w-md w-full transform transition-all duration-700 relative z-10">
                {/* 제목 */}
                <div className="text-center mb-8">
                  <div className="inline-block px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-4">
                    <span className="text-white/70 text-sm font-medium">
                      {card.order} / {totalCards}
                    </span>
                  </div>
                  <h2 
                    className="text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-2xl"
                    style={{
                      animation: isActive ? 'fadeInUp 0.8s ease-out forwards' : 'none',
                      opacity: isActive ? 1 : 0
                    }}
                  >
                    {card.title}
                  </h2>
                </div>

                {/* 본문 - glass-panel 효과 강화, 단락별 순차 애니메이션, 퍼스널 컬러 반영 */}
                <div 
                  className="glass-panel p-8 shadow-2xl"
                  style={{
                    background: `linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%), ${gradient}`,
                    backgroundBlendMode: 'overlay',
                  }}
                >
                  <div className="space-y-4">
                    {card.body.map((line, i) => {
                      const isVisible = visibleParagraphs.includes(i) && isActive
                      // 변수 대체
                      const processedLine = replaceReportVariables(
                        line,
                        emotionSurvey?.userSelectedSituation,
                        emotionSurvey?.userEmotionWord
                      )
                      return (
                        <p
                          key={i}
                          className="text-white text-lg md:text-xl leading-relaxed text-center"
                          style={{
                            animation: isVisible ? 'fadeInUpFloat 0.8s ease-out forwards' : 'none',
                            opacity: isVisible ? 1 : 0,
                            transform: isVisible ? 'translateY(0)' : 'translateY(20px)'
                          }}
                        >
                          {processedLine}
                        </p>
                      )
                    })}
                  </div>
                </div>

                {/* 하단 힌트 */}
                {index === 0 && isActive && (
                  <div className="mt-8 text-center animate-fadeInUp" style={{ animationDelay: '1s' }}>
                    <p className="text-white/60 text-sm mb-2">터치하여 다음으로</p>
                    <div className="inline-block animate-bounce">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white/60">
                        <path d="M12 5V19M12 19L19 12M12 19L5 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                )}

                {index === totalCards - 1 && isActive && (
                  <div className="mt-8 text-center animate-fadeInUp" style={{ animationDelay: '1.5s' }}>
                    <button
                      onClick={() => router.push(`/select?result=${params.id}`)}
                      className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white rounded-full font-semibold transition-all shadow-lg backdrop-blur-md border border-white/20"
                    >
                      이미지 선택하기
                    </button>
                  </div>
                )}
              </div>
          </section>
        )
        })}
      </div>

      {/* 네비게이션 버튼 (데스크톱) */}
      {currentCardIndex > 0 && (
        <button
          onClick={handlePrev}
          className="hidden md:block absolute left-8 top-1/2 -translate-y-1/2 z-30 p-4 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-all border border-white/20"
          aria-label="이전 카드"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {currentCardIndex < totalCards - 1 && (
        <button
          onClick={handleNext}
          className="hidden md:block absolute right-8 top-1/2 -translate-y-1/2 z-30 p-4 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-all border border-white/20"
          aria-label="다음 카드"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUpFloat {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes wave {
          0%, 100% {
            transform: scale(1.2) translateY(0px);
          }
          50% {
            transform: scale(1.2) translateY(-10px);
          }
        }

        .animate-wave {
          animation: wave 8s ease-in-out infinite;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
        }

        .glass-panel {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.15) 0%,
            rgba(255, 255, 255, 0.08) 100%
          );
          backdrop-filter: saturate(180%) blur(20px);
          -webkit-backdrop-filter: saturate(180%) blur(20px);
          border-radius: 24px;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </main>
  )
}
