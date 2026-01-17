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
      // GPT Image 1.5는 동기 방식이므로 이미지가 없으면 아직 생성 중일 수 있음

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
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
        <div className="text-center max-w-2xl">
          <div className="w-20 h-20 border-4 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-stone-900 mb-4">
            {isGenerating ? '당신의 감정 초상화를 그리고 있습니다...' : '준비 중...'}
          </h2>
          <p className="text-stone-600 mb-6">
            {isGenerating ? 'AI가 당신의 ERAS 유형을 시각화하는 중입니다 (약 1-2분 소요)' : '잠시만 기다려주세요'}
          </p>
          
          {/* 진행률 표시 */}
          {isGenerating && generationProgress && generationProgress.total > 0 && (
            <div className="mt-8">
              <div className="flex justify-between text-sm text-stone-600 mb-2">
                <span>진행 상황</span>
                <span>{generationProgress.completed || 0}/{generationProgress.total || 2} 작업 완료 ({generationProgress.percentage || 0}%)</span>
              </div>
              <div className="h-2 bg-stone-300 rounded-full overflow-hidden">
                <div
                  className="h-full bg-stone-900 transition-all duration-500"
                  style={{ width: `${generationProgress.percentage || 0}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-200 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">
            당신의 감정 초상화
          </h1>
          <p className="text-lg text-stone-600">
            6장 중 가장 마음에 드는 이미지 1장을 선택해주세요
          </p>
          <p className="text-sm text-stone-500 mt-2">
            (인생네컷 스타일)
          </p>
        </div>

        {!images || !Array.isArray(images) || images.length === 0 ? (
          <div className="text-center text-stone-600">
            <p>이미지를 불러올 수 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8 max-w-6xl mx-auto">
            {images.map((image, index) => (
              <div
                key={image.id}
                onClick={() => handleSelectImage(image.id)}
                className={`
                  relative cursor-pointer rounded-xl overflow-hidden
                  transition-all duration-300 hover:scale-105 hover:shadow-2xl group
                  ${selectedImage === image.id ? 'ring-4 ring-stone-900 scale-105 shadow-2xl' : 'shadow-lg'}
                `}
              >
                {/* 선택 표시 */}
                {selectedImage === image.id && (
                  <div className="absolute top-2 right-2 z-10 bg-stone-900 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    선택됨
                  </div>
                )}
                
                {/* 인생네컷 스타일: 세로 비율 */}
                <div className="aspect-[3/4] relative bg-stone-200">
                  <img
                    src={image.url}
                    alt={`AI Generated Image ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {selectedImage === image.id && (
                  <div className="absolute inset-0 bg-stone-900/30 flex items-center justify-center">
                    <div className="bg-white rounded-full w-16 h-16 flex items-center justify-center">
                      <svg className="w-10 h-10 text-stone-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/10 transition-all duration-300 pointer-events-none" />
                
                {/* Image number */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-stone-900 font-semibold text-sm">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center space-y-4">
          <div className="text-sm text-stone-500">
            <p>선택한 이미지는 결과 페이지에서 확인할 수 있습니다</p>
          </div>
          
          {resultId && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
              <button
                onClick={() => router.push(`/result/${resultId}`)}
                className="px-8 py-4 bg-white text-stone-900 rounded-xl
                         font-bold hover:bg-stone-100 transition-all shadow-lg"
              >
                📊 결과 페이지 보기
              </button>
              <button
                onClick={() => router.push(`/report/${resultId}`)}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl
                         font-bold hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg"
              >
                📖 하이라이트 리포트 보기
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SelectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <div className="w-20 h-20 border-4 border-stone-900 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SelectPageContent />
    </Suspense>
  )
}

