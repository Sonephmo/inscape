'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { getTypeInfo } from '@/data/typeInfo'
import { getInterpretation } from '@/data/interpretations'
import { reportCards } from '@/data/reportCards'
import { getDetailedReport, replaceReportVariables, DetailedReport } from '@/data/detailedReports'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'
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
  const [selectedCardIndex, setSelectedCardIndex] = useState<number | null>(null)
  const [cardFlipped, setCardFlipped] = useState(false)
  const [fanCenterIndex, setFanCenterIndex] = useState(2) // 중앙 카드 인덱스
  const [isDragging, setIsDragging] = useState(false)
  const [dragStartX, setDragStartX] = useState(0)
  const [emotionSurvey, setEmotionSurvey] = useState<EmotionSurveyAnswers | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fanContainerRef = useRef<HTMLDivElement>(null)

  // Safe access to cards for hooks
  const cards = result ? (reportCards[result.erasType] || []) : []

  useEffect(() => {
    setStage('result')
  }, [setStage])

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

    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll)
      }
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

  // 카드 팬 레이아웃 계산 (Moved from bottom to satisfy hook rules)
  useEffect(() => {
    if (!fanContainerRef.current) return

    const handlePointerDown = (e: PointerEvent) => {
      setDragStartX(e.clientX)
      setIsDragging(true)
    }

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return

      const dx = e.clientX - dragStartX
      if (dx > 60 && fanCenterIndex > 0) {
        setFanCenterIndex(fanCenterIndex - 1)
      }
      if (dx < -60 && fanCenterIndex < cards.length - 1) {
        setFanCenterIndex(fanCenterIndex + 1)
      }

      setIsDragging(false)
    }

    // Note: checking containerRef inside effect is safe, but we need to be careful about cleanup
    const container = fanContainerRef.current
    if (container) {
      container.addEventListener('pointerdown', handlePointerDown)
    }
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      if (container) {
        container.removeEventListener('pointerdown', handlePointerDown)
      }
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [isDragging, dragStartX, fanCenterIndex, cards.length])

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
  const detailedReport = getDetailedReport(result.erasType)
  // cards is defined at top level
  const gradient = typeGradients[result.erasType] || typeGradients['SRKV']
  const totalCards = cards.length

  // detailedReport가 있으면 사용, 없으면 기존 reportCards 사용
  const useDetailedReport = !!detailedReport

  // 카드가 없을 때
  if (!useDetailedReport && totalCards === 0) {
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

  // detailedReport가 있으면 긴 스크롤 형태로 렌더링
  if (useDetailedReport && detailedReport) {
    const userSelectedSituation = emotionSurvey?.userSelectedSituation
    const userEmotionWord = emotionSurvey?.userEmotionWord

    const processedWelcomeMessage = replaceReportVariables(
      detailedReport.welcomeMessage,
      userSelectedSituation,
      userEmotionWord
    )

    return (
      <main className="relative min-h-screen overflow-y-auto bg-black touch-pan-y">
        <div
          ref={containerRef}
          className="flex flex-col min-h-screen"
          style={{ background: gradient }}
        >
          {/* Header */}
          <div className="report-header sticky top-0 z-20 bg-black/50 backdrop-blur-sm">
            <div className="report-pill">
              ERAS 리포트 · {result.erasType}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 px-6 py-8 space-y-8 max-w-2xl mx-auto w-full">
            {/* Welcome Message */}
            <div className="glass-panel p-6 md:p-8">
              <div className="t-body whitespace-pre-line text-center leading-relaxed">
                {processedWelcomeMessage}
              </div>
            </div>

            {/* Type Title */}
            <div className="glass-panel p-6 md:p-8">
              <h1 className="t-title text-3xl md:text-4xl text-center mb-4">
                {detailedReport.typeName}
              </h1>
              <div className="t-body whitespace-pre-line text-center leading-relaxed">
                {detailedReport.typeTitle}
              </div>
            </div>

            {/* User Emotion Word Section */}
            {userEmotionWord && (
              <div className="glass-panel p-6 md:p-8">
                <div className="t-body text-center leading-relaxed">
                  {replaceReportVariables(
                    '00님은 요즘 "{{사용자 감정 단어}}" 이 순간에 가장 감정을 강하게 느끼셨군요.\n아마 그 순간, 00님의 내면에서는 감정을 이렇게 처리하고 있을거에요.',
                    userSelectedSituation,
                    userEmotionWord
                  )}
                </div>
              </div>
            )}

            {/* Sections */}
            {detailedReport.sections.map((section, index) => (
              <div key={index} className="glass-panel p-6 md:p-8">
                {section.title && (
                  <h2 className="t-title text-2xl md:text-3xl mb-4">
                    {section.title}
                  </h2>
                )}
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex} className="t-body whitespace-pre-line leading-relaxed">
                      {replaceReportVariables(paragraph, userSelectedSituation, userEmotionWord)}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {/* Compatibility */}
            {detailedReport.compatibility && (
              <div className="glass-panel p-6 md:p-8">
                <h2 className="t-title text-2xl md:text-3xl mb-4">
                  나와 상호 보완적인 유형은?
                </h2>
                <div className="t-body whitespace-pre-line leading-relaxed">
                  {replaceReportVariables(detailedReport.compatibility, userSelectedSituation, userEmotionWord)}
                </div>
              </div>
            )}

            {/* System Message */}
            {detailedReport.systemMessage && (
              <div className="glass-panel p-6 md:p-8">
                <h2 className="t-title text-2xl md:text-3xl mb-4">
                  내 감정시스템({detailedReport.typeName})이 내게 해주고 싶은 말
                </h2>
                <div className="t-body whitespace-pre-line text-center leading-relaxed italic">
                  {detailedReport.systemMessage}
                </div>
              </div>
            )}

            {/* Journey Message */}
            {detailedReport.journeyMessage && (
              <div className="glass-panel p-6 md:p-8">
                <div className="t-body whitespace-pre-line text-center leading-relaxed">
                  {replaceReportVariables(detailedReport.journeyMessage, userSelectedSituation, userEmotionWord)}
                </div>
              </div>
            )}

            {/* Next Stage Message */}
            {detailedReport.nextStageMessage && (
              <div className="glass-panel p-6 md:p-8">
                <div className="t-body whitespace-pre-line text-center leading-relaxed opacity-70">
                  {detailedReport.nextStageMessage}
                </div>
              </div>
            )}

            {/* Navigation Button */}
            <div className="pb-8 flex justify-center">
              <button
                onClick={() => router.push(`/result/${params.id}`)}
                className="px-8 py-3 bg-white text-purple-600 rounded-full font-semibold hover:bg-white/90 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
              >
                결과 페이지로 돌아가기
              </button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  // 카드 팬 레이아웃 렌더링 (예시 디자인 기반)
  const cardTitles = [
    '기질과\n상태 요인',
    '감정 처리\n과정',
    '종합 정서\n반응 방식',
    '대인관계\n패턴',
    '정서 관리\n방향'
  ]

  const cardDescriptions = [
    '정서 반응의 기본 바탕이 되는 기질과 상태입니다.',
    '감정을 인식·해석·조절하는 내부 과정입니다.',
    '자극부터 회복까지 통합된 정서 작동 패턴입니다.',
    '관계 속 감정 교환과 경계 설정 방식입니다.',
    '정서를 유지하고 회복하기 위한 전략입니다.'
  ]



  // 배경 패럴랙스 효과 제거

  return (
    <main className="relative w-screen min-h-screen overflow-x-hidden bg-black">
      {/* 배경 (Section_BG.png 꽉 채우기) */}
      <div
        ref={containerRef}
        className="absolute inset-0 z-[-70]"
        style={{
          backgroundImage: 'url(/images/BG_upscaled.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          width: '100%',
          height: '100%',
        }}
      >
        {/* 어두운 오버레이 (텍스트 가독성을 위해) */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* 카드 뒤집기 스테이지 */}
      {!cardFlipped && (
        <section className="h-screen flex items-center justify-center">
          <div className="perspective-1200">
            <div
              className={`card-3d w-[260px] h-[380px] relative cursor-pointer ${cardFlipped ? 'card-flipped' : ''}`}
              onClick={() => {
                setCardFlipped(true)
                setTimeout(() => {
                  window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
                }, 100)
              }}
            >
              {/* 카드 뒷면 */}
              <div className="absolute inset-0 rounded-[18px] shadow-[0_20px_50px_rgba(0,0,0,0.7)] backface-hidden bg-gradient-to-br from-[rgba(26,42,85,0.9)] to-[rgba(12,20,45,0.95)] border-2 border-[rgba(255,215,120,0.6)]" />
              {/* 카드 앞면 */}
              <div className="absolute inset-0 rounded-[18px] shadow-[0_20px_50px_rgba(0,0,0,0.7)] backface-hidden transform-rotate-y-180 p-[14px] bg-gradient-to-br from-[rgba(26,42,85,0.9)] to-[rgba(12,20,45,0.95)] border-2 border-[rgba(255,215,120,0.6)]">
                {result?.image?.url ? (
                  <img src={result.image.url} alt="portrait" className="w-full h-full object-cover rounded-[14px]" />
                ) : (
                  <div className="w-full h-full rounded-[14px] bg-gradient-to-br from-purple-900 to-indigo-900 flex items-center justify-center">
                    <span className="text-white/50 text-sm">포트레이트 이미지</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 리포트 섹션 */}
      <section id="report" className="relative z-10 mt-[80px] mb-[40px]">
        {/* 상단 설명 카드 */}
        <div className="max-w-[720px] mx-auto px-6">
          <div className="glass-panel p-10 rounded-[22px] border-2 border-[rgba(255,215,120,0.6)] shadow-[0_0_0_2px_rgba(255,215,120,0.6),0_0_40px_rgba(255,215,120,0.25)]">
            <h3 className="text-[22px] font-bold mb-3 text-white">
              {cards[fanCenterIndex]?.title || cardTitles[fanCenterIndex]}
            </h3>
            <p className="text-[15px] leading-[1.75] text-white/90">
              {cards[fanCenterIndex]?.content || cardDescriptions[fanCenterIndex]}
            </p>
          </div>
        </div>

        {/* 카드 팬 */}
        <div
          ref={fanContainerRef}
          className="relative h-[360px] mt-10 touch-action-pan-y"
        >
          {cards.map((card, index) => {
            const offset = index - fanCenterIndex
            const x = offset * 140
            const y = Math.abs(offset) * -20
            const rotation = offset * 10
            const isCenter = offset === 0

            return (
              <div
                key={card.id}
                className={`fan-card absolute left-1/2 bottom-0 w-[150px] h-[220px] rounded-[18px] flex items-end justify-center p-4 font-semibold cursor-grab ${isCenter ? 'z-10' : 'z-0'
                  }`}
                style={{
                  transform: isCenter
                    ? 'translate(-50%, -50px) scale(1.08)'
                    : `translate(calc(-50% + ${x}px), ${y}px) rotate(${rotation}deg)`,
                  background: 'linear-gradient(180deg, rgba(26,42,85,0.95), rgba(12,20,45,0.95))',
                  boxShadow: '0 0 0 2px rgba(255,215,120,0.6), 0 12px 30px rgba(0,0,0,0.6)',
                }}
              >
                <h4 className="text-white text-center whitespace-pre-line leading-tight text-sm font-semibold">
                  {card.title}
                </h4>
              </div>
            )
          })}
        </div>
      </section>

      {/* 카드 상세 모달 */}
      {selectedCardIndex !== null && cards[selectedCardIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm w-full max-w-[480px] mx-auto left-0 right-0"
          onClick={() => setSelectedCardIndex(null)}
        >
          <div
            className="glass-panel max-w-md w-full max-h-[80vh] overflow-y-auto border-2 border-[rgba(255,215,120,0.6)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-6">
              {/* 닫기 버튼 */}
              <button
                onClick={() => setSelectedCardIndex(null)}
                className="absolute top-4 right-4 text-white/70 hover:text-white"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>

              {/* 카드 내용 */}
              <div className="space-y-4">
                <h2 className="t-title text-3xl">{cards[selectedCardIndex].title}</h2>
                <div className="t-body whitespace-pre-line text-left leading-relaxed">
                  {cards[selectedCardIndex].content}
                </div>

                {cards[selectedCardIndex].keywords && (
                  <div className="flex justify-center pt-2">
                    <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10">
                      <p className="text-sm font-medium text-white/70">
                        {cards[selectedCardIndex].keywords}
                      </p>
                    </div>
                  </div>
                )}

                {cards[selectedCardIndex].signals && cards[selectedCardIndex].signals!.length > 0 && (
                  <div className="pt-4 space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10">
                    <p className="t-body font-bold text-center">신호</p>
                    <ul className="text-sm space-y-2 text-white/90">
                      {cards[selectedCardIndex].signals!.map((signal, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-white/50 mt-1">•</span>
                          <span>{signal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {cards[selectedCardIndex].routineSteps && cards[selectedCardIndex].routineSteps!.length > 0 && (
                  <div className="pt-4 space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10">
                    <p className="t-body font-bold text-center">추천 루틴</p>
                    <ol className="text-sm space-y-2 text-white/90">
                      {cards[selectedCardIndex].routineSteps!.map((step, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
                            {i + 1}
                          </span>
                          <span className="flex-1 pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                    {cards[selectedCardIndex].routinePoint && (
                      <p className="t-body font-bold text-center pt-2 border-t border-white/10">
                        {cards[selectedCardIndex].routinePoint.replace(/\*\*(.*?)\*\*/g, '$1')}
                      </p>
                    )}
                  </div>
                )}

                {cards[selectedCardIndex].dialogueExamples && cards[selectedCardIndex].dialogueExamples!.length > 0 && (
                  <div className="pt-4 space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10">
                    <p className="t-body font-bold text-center">대화 예시</p>
                    <div className="space-y-2">
                      {cards[selectedCardIndex].dialogueExamples!.map((example, i) => (
                        <div key={i} className="text-sm italic text-white/90 bg-white/5 rounded-xl p-3 border border-white/10">
                          <span className="text-white/50">&ldquo;</span>
                          {example}
                          <span className="text-white/50">&rdquo;</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {cards[selectedCardIndex].finalMessage && (
                  <div className="pt-6 border-t border-white/20">
                    <p className="t-body font-bold text-center text-lg">
                      {cards[selectedCardIndex].finalMessage}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .perspective-1200 {
          perspective: 1200px;
        }
        .card-3d {
          transform-style: preserve-3d;
        }
        .card-flipped {
          transform: rotateY(180deg) scale(1.15);
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .transform-rotate-y-180 {
          transform: rotateY(180deg);
        }
        .bg-gradient-radial {
          background: radial-gradient(circle at top, rgba(10,20,50,.35), rgba(0,0,0,.9));
        }
        .touch-action-pan-y {
          touch-action: pan-y;
        }
      `}</style>
    </main>
  )
}
