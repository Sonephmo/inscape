'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'

interface ImageData {
  id: string
  url: string
  selected: boolean
}

function SelectPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const resultId = searchParams.get('result')
  const jobIdsParam = searchParams.get('jobIds') // loading-page에서 전달받은 jobIds
  const { setStage } = useJourneyTheme()

  const [images, setImages] = useState<ImageData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [generationProgress, setGenerationProgress] = useState({ completed: 0, total: 2, percentage: 0 })
  const isFetchingRef = useRef(false)

  useEffect(() => {
    setStage('select')
  }, [setStage])

  useEffect(() => {
    const fetchOrGenerateImages = async () => {
      if (!resultId) return

      try {
        setIsGenerating(true)

        // 1️⃣ 결과 정보 조회 (ERAS 유형 + sessionId)
        console.log('🔍 결과 정보 조회:', resultId)
        const resultResponse = await fetch(`/api/result/${resultId}`)
        const resultData = await resultResponse.json()

        if (!resultData.success) {
          throw new Error('결과를 찾을 수 없습니다.')
        }

        const sessionId = resultData.result.sessionId
        const erasType = resultData.result.erasType

        console.log('  - sessionId:', sessionId)
        console.log('  - erasType:', erasType)

        // 2️⃣ 기존 이미지 확인 (이미 완성된 경우)
        const checkResponse = await fetch(`/api/generate-image?sessionId=${sessionId}`)
        const checkData = await checkResponse.json()

        if (checkData.success && checkData.images && Array.isArray(checkData.images) && checkData.images.length > 0) {
          // 이미 이미지가 있으면 사용 (1개 이상이면 사용)
          setImages(checkData.images)
          setIsLoading(false)
          setIsGenerating(false)
          return
        }

        // 3️⃣ 이미지가 없으면 폴링으로 생성 완료 대기
        const pollStatus = async (): Promise<boolean> => {
          const statusResponse = await fetch(
            `/api/generate-image/status?sessionId=${sessionId}`
          )
          const statusData = await statusResponse.json()

          if (statusData.status === 'completed' && statusData.images && Array.isArray(statusData.images) && statusData.images.length > 0) {
            // ✅ 완료!
            setImages(statusData.images)
            return true
          }

          if (statusData.status === 'failed') {
            throw new Error(statusData.error || '이미지 생성 실패')
          }

          if (statusData.status === 'processing') {
            // 진행 중 - 진행률 표시
            if (statusData.progress) {
              const { completed = 0, total = 1, percentage = 0 } = statusData.progress
              setGenerationProgress({ completed, total, percentage })
            }
          }

          // 아직 진행 중
          return false
        }

        // 폴링 루프 (최대 2분 = 2초 × 60회)
        const maxAttempts = 60
        let attempts = 0

        while (attempts < maxAttempts) {
          const isComplete = await pollStatus()
          if (isComplete) break

          // 2초 대기
          await new Promise(resolve => setTimeout(resolve, 2000))
          attempts++
        }

        if (attempts >= maxAttempts) {
          throw new Error('시간 초과: 이미지 생성이 2분을 초과했습니다.')
        }
      } catch (error) {
        console.error('❌ Failed to load images:', error)
        setError(error instanceof Error ? error.message : '이미지를 불러오는 중 오류가 발생했습니다.')
        isFetchingRef.current = false // 에러 시에만 리셋
      } finally {
        setIsLoading(false)
        setIsGenerating(false)
      }
      // 성공 시에는 isFetchingRef를 true로 유지하여 재호출 방지
    }

    if (!resultId) {
      setError('결과 ID가 없습니다.')
      setIsLoading(false)
      return
    }

    // 중복 호출 방지
    if (isFetchingRef.current) {
      console.log('⏭️  [SelectPage] Already fetching, skipping...')
      return
    }

    isFetchingRef.current = true
    fetchOrGenerateImages()
  }, [resultId, jobIdsParam])

  const handleSelectImage = async (imageId: string) => {
    if (!resultId) return

    setSelectedImage(imageId)

    try {
      // 선택된 이미지 찾기
      const selectedImageData = images.find(img => img.id === imageId)

      if (!selectedImageData) {
        throw new Error('선택한 이미지를 찾을 수 없습니다.')
      }

      // 로컬 스토리지에 이미지 정보 저장
      const imageData = {
        id: imageId,
        url: selectedImageData.url,
        resultId: resultId,
        timestamp: Date.now(),
      }

      localStorage.setItem(`selectedImage_${resultId}`, JSON.stringify(imageData))
      console.log('✅ 이미지가 로컬 스토리지에 저장되었습니다:', imageData)

      // 저장 완료 후 바로 결과 페이지로 이동
      router.push(`/result/${resultId}`)
    } catch (error) {
      console.error('Failed to select image:', error)
      setError('이미지 선택에 실패했습니다.')
      setSelectedImage(null) // 선택 상태 초기화
    }
  }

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

  if (isLoading || isGenerating) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#0B0B0F' }}>
        <div className="absolute inset-0 bg-[url('/stars-bg.png')] opacity-20"></div>
        <div className="text-center max-w-2xl relative z-10 glass-panel p-10 rounded-3xl">
          <div className="w-16 h-16 border-4 border-[#FAE4AB] border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">
            {isGenerating ? '당신의 감정 초상화를 완성하고 있습니다...' : '이미지를 불러오는 중...'}
          </h2>
          <p className="text-white/60 mb-6">
            {isGenerating ? 'AI가 당신의 ERAS 유형을 시각화하는 중입니다' : '잠시만 기다려주세요'}
          </p>

          {/* 진행률 표시 */}
          {isGenerating && generationProgress && generationProgress.total > 0 && (
            <div className="mt-8">
              <div className="flex justify-between text-sm text-white/50 mb-2">
                <span>진행 상황</span>
                <span>{generationProgress.completed || 0}/{generationProgress.total || 2} ({generationProgress.percentage || 0}%)</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FAE4AB] transition-all duration-500"
                  style={{ width: `${generationProgress.percentage || 0}%` }}
                />
              </div>
            </div>
          )}
        </div>
        <style jsx>{`
          .glass-panel {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4 relative overflow-hidden" style={{ backgroundColor: '#0B0B0F' }}>
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1a103c] via-[#0B0B0F] to-[#000000]" />
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-[#FAE4AB]/5 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
            <span className="text-[#FAE4AB]">감정 초상화</span> 선택
          </h1>
          <p className="text-lg text-white/60 font-light">
            가장 마음에 드는 모습 하나를 선택해주세요
          </p>
        </div>

        {!images || !Array.isArray(images) || images.length === 0 ? (
          <div className="text-center text-white/40 glass-panel p-10 rounded-3xl max-w-md mx-auto">
            <p>이미지를 불러올 수 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-12 max-w-6xl mx-auto px-4">
            {images.map((image, index) => (
              <div
                key={image.id}
                onClick={() => handleSelectImage(image.id)}
                className={`
                  relative cursor-pointer rounded-2xl overflow-hidden group
                  transition-all duration-500 ease-out
                  ${selectedImage === image.id
                    ? 'ring-2 ring-[#FAE4AB] ring-offset-4 ring-offset-[#0B0B0F] scale-[1.02] shadow-[0_0_30px_rgba(250,228,171,0.3)]'
                    : 'hover:scale-[1.02] hover:shadow-2xl border border-white/10'}
                `}
              >
                {/* Image Container */}
                <div className="aspect-[3/4] relative bg-stone-900">
                  <img
                    src={image.url}
                    alt={`Generated ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Selection Indicator Overlay */}
                {selectedImage === image.id && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center transition-all duration-300">
                    <div className="bg-[#FAE4AB] text-[#0B0B0F] px-6 py-3 rounded-full font-bold flex items-center gap-2 transform scale-110 shadow-lg">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                      선택완료
                    </div>
                  </div>
                )}

                {/* Number Badge */}
                <div className={`
                    absolute top-4 left-4 w-8 h-8 flex items-center justify-center rounded-full 
                    text-sm font-bold backdrop-blur-md transition-colors duration-300
                    ${selectedImage === image.id ? 'bg-[#FAE4AB] text-[#0B0B0F]' : 'bg-white/10 text-white border border-white/20'}
                `}>
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        )}

        {resultId && (
          <div className="flex flex-col items-center gap-4 relative z-20 pb-20">
            <p className="text-white/40 text-sm">선택 후 결과 페이지로 자동 이동합니다</p>
          </div>
        )}
      </div>

      <style jsx>{`
          .glass-panel {
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.05);
          }
      `}</style>
    </div>
  )
}

export default function SelectPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0B0F]" />}>
      <SelectPageContent />
    </Suspense>
  )
}

