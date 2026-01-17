'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { getTypeInfo } from '@/data/typeInfo'
import { getInterpretation } from '@/data/interpretations'
import { reportCards } from '@/data/reportCards'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'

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

interface ReportCard {
  id: string
  type: 'intro' | 'moment' | 'signal' | 'routine' | 'relationship'
  title: string
  content: string
  keywords?: string
  signals?: string[]
  routineSteps?: string[]
  routinePoint?: string
  dialogueExamples?: string[]
  finalMessage?: string
}

// 유형별 그라데이션 색상 (JourneyThemeContext의 그라데이션 양식 차용)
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

export default function ReportPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { setStage } = useJourneyTheme()
  const [result, setResult] = useState<ResultData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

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

        const storedImageKey = `selectedImage_${params.id}`
        const storedImageData = localStorage.getItem(storedImageKey)
        
        let imageData = null
        if (storedImageData) {
          try {
            const parsed = JSON.parse(storedImageData)
            imageData = {
              id: parsed.id,
              url: parsed.url,
              thumbnailUrl: parsed.url,
            }
          } catch (e) {
            console.warn('로컬 스토리지 이미지 파싱 실패:', e)
          }
        }

        const finalResult = {
          ...data.result,
          image: imageData || data.result.image,
        }

        setResult(finalResult)
      } catch (error) {
        console.error('Failed to fetch result:', error)
        setError(error instanceof Error ? error.message : '결과를 불러오는 중 오류가 발생했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchResult()
  }, [params.id])

  // 상하 스크롤 시 현재 카드 인덱스 업데이트
  useEffect(() => {
    if (!containerRef.current) return
    
    const handleScroll = () => {
      if (!containerRef.current) return
      const scrollTop = containerRef.current.scrollTop
      const cardHeight = containerRef.current.offsetHeight
      const newIndex = Math.round(scrollTop / cardHeight)
      setCurrentCardIndex(newIndex)
    }
    
    containerRef.current.addEventListener('scroll', handleScroll)
    return () => {
      containerRef.current?.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // 카드 인덱스 변경 시 스크롤
  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.scrollTo({
      top: currentCardIndex * containerRef.current.offsetHeight,
      behavior: 'smooth'
    })
  }, [currentCardIndex])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-clay-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-stone-600">결과를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-clay-bg flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-stone-900 mb-4">결과를 찾을 수 없습니다</h1>
          <p className="text-stone-600 mb-6">{error || '유효하지 않은 결과 ID입니다.'}</p>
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

  const typeInfo = getTypeInfo(result.erasType as any)
  const cards = reportCards[result.erasType] || []
  const gradient = typeGradients[result.erasType] || typeGradients['SRKV']
  const totalCards = cards.length

  // 카드가 없을 때
  if (totalCards === 0) {
    return (
      <main className="relative w-screen h-screen overflow-hidden bg-black flex items-center justify-center">
        <div className="glass-panel max-w-sm w-full mx-6">
          <div className="text-center space-y-4">
            <p className="t-body">이 유형의 리포트 데이터를 준비 중입니다.</p>
            <button
              onClick={() => router.push(`/result/${params.id}`)}
              className="mt-4 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white font-semibold hover:bg-white/30 transition-all"
              style={{ backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
            >
              결과 페이지로 돌아가기
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black touch-pan-y">
      <div
        ref={containerRef}
        className="flex flex-col h-full snap-y snap-mandatory overflow-y-auto scrollbar-hide"
        style={{ scrollSnapType: 'y mandatory', WebkitOverflowScrolling: 'touch' }}
      >
        {cards.map((card, index) => (
          <section
            key={card.id}
            className="report-card has-grain flex-shrink-0 w-screen h-screen snap-center relative"
            style={{ background: gradient }}
          >
            {/* Header */}
            <div className="report-header">
              <div className="report-pill">
                ERAS 리포트 · {result.erasType}
              </div>
              <div className="report-dots" aria-label="progress">
                {Array.from({ length: totalCards }).map((_, i) => (
                  <span
                    key={i}
                    className={`report-dot ${i === index ? 'is-active' : ''}`}
                  />
                ))}
              </div>
            </div>

            {/* Content Card - Improved Design */}
            <div className="absolute inset-0 flex items-center justify-center px-6 z-10" style={{ paddingTop: '100px', paddingBottom: '100px' }}>
              <div className="glass-panel max-w-sm w-full transform transition-all duration-500 hover:scale-[1.02]">
                <div className="space-y-6">
                  {/* Card Number Badge */}
                  <div className="flex justify-center">
                    <div className="px-3 py-1 rounded-full bg-white/10 border border-white/20">
                      <span className="text-white/70 text-xs font-medium">
                        {index + 1} / {totalCards}
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <h2 className="t-title text-3xl md:text-4xl">{card.title}</h2>

                  {/* Content */}
                  <div className="t-body whitespace-pre-line text-center leading-relaxed">
                    {card.content}
                  </div>

                  {/* Keywords */}
                  {card.keywords && (
                    <div className="flex justify-center pt-2">
                      <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10">
                        <p className="text-sm font-medium text-white/70">
                          {card.keywords}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Signals */}
                  {card.signals && card.signals.length > 0 && (
                    <div className="pt-4 space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10">
                      <p className="t-body font-bold text-center">신호</p>
                      <ul className="text-sm space-y-2 text-white/90">
                        {card.signals.map((signal, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-white/50 mt-1">•</span>
                            <span>{signal}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Routine Steps */}
                  {card.routineSteps && card.routineSteps.length > 0 && (
                    <div className="pt-4 space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10">
                      <p className="t-body font-bold text-center">추천 루틴</p>
                      <ol className="text-sm space-y-2 text-white/90">
                        {card.routineSteps.map((step, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
                              {i + 1}
                            </span>
                            <span className="flex-1 pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ol>
                      {card.routinePoint && (
                        <p className="t-body font-bold text-center pt-2 border-t border-white/10">
                          {card.routinePoint.replace(/\*\*(.*?)\*\*/g, '$1')}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Dialogue Examples */}
                  {card.dialogueExamples && card.dialogueExamples.length > 0 && (
                    <div className="pt-4 space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10">
                      <p className="t-body font-bold text-center">대화 예시</p>
                      <div className="space-y-2">
                        {card.dialogueExamples.map((example, i) => (
                          <div key={i} className="text-sm italic text-white/90 bg-white/5 rounded-xl p-3 border border-white/10">
                            <span className="text-white/50">&ldquo;</span>
                            {example}
                            <span className="text-white/50">&rdquo;</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Final Message */}
                  {card.finalMessage && (
                    <div className="pt-6 border-t border-white/20">
                      <p className="t-body font-bold text-center text-lg">
                        {card.finalMessage}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Scroll hint (bottom) - Improved */}
            {index < totalCards - 1 && (
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
                <div className="flex flex-col items-center space-y-3 animate-pulse">
                  <p className="text-white/70 text-sm font-medium">스와이프하여 계속</p>
                  <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-white animate-bounce">
                      <path d="M12 5V19M12 19L19 12M12 19L5 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* Last card - Show navigation button */}
            {index === totalCards - 1 && (
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
                <button
                  onClick={() => router.push(`/result/${params.id}`)}
                  className="px-8 py-3 bg-white text-purple-600 rounded-full font-semibold hover:bg-white/90 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                >
                  자세한 결과 보기
                </button>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Navigation buttons (desktop) - Improved */}
      {currentCardIndex > 0 && (
        <button
          onClick={() => {
            const newIndex = currentCardIndex - 1
            setCurrentCardIndex(newIndex)
            if (containerRef.current) {
              containerRef.current.scrollTo({
                top: newIndex * containerRef.current.offsetHeight,
                behavior: 'smooth'
              })
            }
          }}
          className="absolute left-8 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-all hidden md:block border border-white/20 shadow-lg hover:shadow-xl transform hover:scale-110"
          aria-label="이전 카드"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {currentCardIndex < totalCards - 1 && (
        <button
          onClick={() => {
            const newIndex = currentCardIndex + 1
            setCurrentCardIndex(newIndex)
            if (containerRef.current) {
              containerRef.current.scrollTo({
                top: newIndex * containerRef.current.offsetHeight,
                behavior: 'smooth'
              })
            }
          }}
          className="absolute right-8 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-all hidden md:block border border-white/20 shadow-lg hover:shadow-xl transform hover:scale-110"
          aria-label="다음 카드"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}
    </main>
  )
}
