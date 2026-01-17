'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getTypeInfo } from '@/data/typeInfo'
import { getInterpretation } from '@/data/interpretations'
import { convertCodeToErasType } from '@/data/erasReferences'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'
import { useTestStore } from '@/lib/store/testStore'
import ShareModal from '@/components/ShareModal'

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

export default function ResultPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { setStage } = useJourneyTheme()
  const { reset } = useTestStore()
  const [result, setResult] = useState<ResultData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)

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

        // 로컬 스토리지에서 이미지 정보 확인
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
            console.log('✅ 로컬 스토리지에서 이미지 로드:', imageData)
          } catch (e) {
            console.warn('로컬 스토리지 이미지 파싱 실패:', e)
          }
        }

        // 결과 데이터에 이미지 정보 추가 (로컬 스토리지 우선, 없으면 API 결과)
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

  const handleRestart = () => {
    // 1. Zustand 스토어 리셋
    reset()
    console.log('✅ Zustand store reset')

    // 2. localStorage의 모든 관련 데이터 삭제
    const keysToRemove: string[] = []
    
    // 모든 localStorage 키 확인하여 관련 데이터 삭제
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key) {
        // ERAS 세션 관련
        if (key.startsWith('eras') || 
            key.startsWith('selectedImage_') ||
            key === 'inscape-test-storage' ||
            key.includes('session') ||
            key.includes('result')) {
          keysToRemove.push(key)
        }
      }
    }
    
    // 관련 키 모두 삭제
    keysToRemove.forEach(key => {
      localStorage.removeItem(key)
      console.log(`  🗑️  Removed: ${key}`)
    })

    // 3. 홈으로 이동
    router.push('/')
  }

  const handleShare = () => {
    setIsShareModalOpen(true)
  }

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

  // HHHH/LLLL 형식을 SRKV 형식으로 변환
  const normalizedErasType = convertCodeToErasType(result.erasType)
  const typeInfo = getTypeInfo(normalizedErasType as any)
  const interpretation = getInterpretation(normalizedErasType)
  
  // typeInfo가 없으면 기본값 사용
  if (!typeInfo) {
    console.error('TypeInfo not found for:', result.erasType, '->', normalizedErasType)
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-stone-50 to-stone-100">
      {/* Hero Section - 이미지 + 유형 정보 */}
      <section className="relative bg-gradient-to-br from-stone-900 via-stone-800 to-stone-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* 선택된 이미지 */}
            <div className="order-2 md:order-1">
              {result.image && (result.image.url || result.image.thumbnailUrl) ? (
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-rose-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10">
                    <img
                      src={result.image.thumbnailUrl || result.image.url}
                      alt="나의 ERAS 이미지"
                      className="w-full aspect-[4/5] object-cover"
                      onError={(e) => {
                        // thumbnailUrl 로드 실패 시 url로 재시도
                        if (result.image?.url && e.currentTarget.src !== result.image.url) {
                          e.currentTarget.src = result.image.url
                        }
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="aspect-[4/5] bg-stone-800/50 rounded-2xl flex items-center justify-center border-2 border-dashed border-stone-600">
                  <div className="text-center p-6">
                    <div className="text-6xl mb-4">{typeInfo?.emoji || '🎨'}</div>
                    <p className="text-stone-400 mb-2">이미지 없음</p>
                    <p className="text-stone-500 text-sm mb-4">이미지를 선택해주세요</p>
                    <button
                      onClick={() => {
                        // select 페이지로 이동 (resultId를 쿼리 파라미터로 전달)
                        const selectUrl = `/select?result=${params.id}`
                        router.push(selectUrl)
                      }}
                      className="px-4 py-2 bg-stone-700 hover:bg-stone-600 text-white rounded-lg text-sm font-medium transition-all"
                    >
                      이미지 선택하러 가기
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 유형 정보 */}
            <div className="order-1 md:order-2 space-y-6">
              <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                <span className="text-sm font-medium">ERAS 감정 프로필</span>
              </div>
              
              <div>
                <div className="text-7xl mb-4">{typeInfo?.emoji || '🎨'}</div>
                <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
                  {typeInfo?.name || result.typeName || 'ERAS 유형'}
                </h1>
                {interpretation && (
                  <p className="text-xl text-stone-300 mb-6">
                    {interpretation.typeCode}
                  </p>
                )}
              </div>

              <div className="p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                <p className="text-lg leading-relaxed text-stone-200">
                  {interpretation?.summary || typeInfo?.description || 'ERAS 감정 프로필 결과입니다.'}
                </p>
              </div>

              {/* 정서 시스템 축 */}
              <div className="space-y-3">
                {Object.entries(result.scores).map(([key, value]) => {
                  const labels: Record<string, { name: string; emoji: string }> = {
                    S: { name: '안정력', emoji: '⚖️' },
                    R: { name: '반응력', emoji: '⚡' },
                    K: { name: '회복력', emoji: '🔄' },
                    V: { name: '탐험력', emoji: '🌍' },
                  }
                  const percentage = ((value + 5) / 10) * 100
                  const isPositive = value > 0

                  return (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-2xl">{labels[key].emoji}</span>
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium">{labels[key].name}</span>
                          <span className={isPositive ? 'text-green-300' : 'text-amber-300'}>
                            {value > 0 ? '+' : ''}{value.toFixed(1)}
                          </span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              isPositive ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'
                            }`}
                            style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 해석 보고서 */}
      {interpretation && (
        <section className="max-w-4xl mx-auto px-4 py-16 space-y-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">
              정서 시스템 해석 보고서
            </h2>
            <p className="text-stone-600">
              당신의 감정 처리 방식과 정서 패턴에 대한 심층 분석입니다
            </p>
          </div>

          {/* 섹션 1: 기질과 상태 */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="text-3xl">🧬</span>
              <div>
                <h3 className="text-2xl font-bold text-stone-900 mb-2">
                  기질과 상태 요소
                </h3>
                <p className="text-sm text-stone-500">타고난 성향과 현재 상태의 이해</p>
              </div>
            </div>
            <p className="text-stone-700 leading-relaxed whitespace-pre-line">
              {interpretation.sections.trait}
            </p>
          </div>

          {/* 섹션 2: 감정 처리 과정 */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="text-3xl">🔄</span>
              <div>
                <h3 className="text-2xl font-bold text-stone-900 mb-2">
                  감정 처리 과정
                </h3>
                <p className="text-sm text-stone-500">정서 요소들이 주고받는 영향</p>
              </div>
            </div>
            <p className="text-stone-700 leading-relaxed whitespace-pre-line">
              {interpretation.sections.process}
            </p>
          </div>

          {/* 섹션 3: 종합 분석 */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-lg p-8 border border-amber-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="text-3xl">🎯</span>
              <div>
                <h3 className="text-2xl font-bold text-stone-900 mb-2">
                  종합 정서 반응 방식
                </h3>
                <p className="text-sm text-amber-700">전반적인 정서 패턴의 이해</p>
              </div>
            </div>
            <p className="text-stone-800 leading-relaxed whitespace-pre-line">
              {interpretation.sections.comprehensive}
            </p>
          </div>

          {/* 섹션 4: 대인관계 */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="text-3xl">🤝</span>
              <div>
                <h3 className="text-2xl font-bold text-stone-900 mb-2">
                  대인관계 패턴
                </h3>
                <p className="text-sm text-stone-500">관계 속에서 나타나는 강점과 약점</p>
              </div>
            </div>
            <p className="text-stone-700 leading-relaxed whitespace-pre-line">
              {interpretation.sections.relationships}
            </p>
          </div>

          {/* 섹션 5: 개선 방향 */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-lg p-8 border border-green-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="text-3xl">💡</span>
              <div>
                <h3 className="text-2xl font-bold text-stone-900 mb-2">
                  적응적인 정서 관리 방향
                </h3>
                <p className="text-sm text-green-700">더 건강한 정서 시스템을 위한 제안</p>
              </div>
            </div>
            <p className="text-stone-800 leading-relaxed whitespace-pre-line">
              {interpretation.sections.suggestions}
            </p>
          </div>

          {/* 섹션 6: 궁합 */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="text-3xl">💞</span>
              <div>
                <h3 className="text-2xl font-bold text-stone-900 mb-2">
                  유형 간 상호작용
                </h3>
                <p className="text-sm text-stone-500">다른 유형과의 궁합과 조율 방법</p>
              </div>
            </div>
            <p className="text-stone-700 leading-relaxed whitespace-pre-line">
              {interpretation.sections.compatibility}
            </p>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="bg-gradient-to-r from-stone-900 to-stone-800 rounded-2xl shadow-xl p-8 md:p-12 text-white">
          <div className="text-center mb-8">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              나의 결과를 공유하고 다른 사람과 비교해보세요
            </h3>
            <p className="text-stone-300">
              친구, 연인, 가족과 함께 ERAS 검사를 진행하고 서로의 정서 패턴을 이해해보세요
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
            <button
              onClick={() => router.push(`/report/${params.id}`)}
              className="flex-1 px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl
                       font-bold hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg"
            >
              📖 하이라이트 리포트 보기
            </button>
            <button
              onClick={handleShare}
              className="flex-1 px-8 py-4 bg-white text-stone-900 rounded-xl
                       font-bold hover:bg-stone-100 transition-all shadow-lg"
            >
              📤 결과 공유하기
            </button>
            <button
              onClick={handleRestart}
              className="flex-1 px-8 py-4 border-2 border-white text-white rounded-xl
                       font-semibold hover:bg-white hover:text-stone-900 transition-all"
            >
              🔄 다시 검사하기
            </button>
          </div>

          <div className="text-center mt-8 text-sm text-stone-400">
            <p>조회수: {result.viewCount.toLocaleString()} • 공유: {result.shareCount.toLocaleString()}</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="text-center text-sm text-stone-500 space-y-2 p-6 bg-white/50 rounded-xl">
          <p className="font-medium text-stone-700">
            🔬 ERAS는 정서가 작동하는 방식을 이해하기 위한 프로파일링 도구입니다
          </p>
          <p>진단이나 판별 목적이 아닙니다</p>
          <p className="text-xs text-stone-400 pt-2">
            결과는 현재 상태를 반영하며, 시간에 따라 달라질 수 있습니다
          </p>
        </div>
      </section>

      {/* Share Modal */}
      {result && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          resultData={{
            erasType: result.erasType,
            dimensions: result.scores,
            userInfo: {
              nickname: result.typeName,
            },
          }}
          imageUrl={result.image?.url || result.image?.thumbnailUrl}
        />
      )}
    </main>
  )
}

