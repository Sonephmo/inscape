'use client'

import { useState } from 'react'

interface ImageGeneratorProps {
  resultData: {
    erasType: string
    dimensions: any
    userInfo: any
  }
  onImageGenerated?: (imageUrl: string) => void
}

export default function ImageGenerator({ resultData, onImageGenerated }: ImageGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generateImage = async () => {
    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resultData)
      })

      const data = await response.json()

      if (data.success) {
        setImageUrl(data.imageUrl)
        if (onImageGenerated) {
          onImageGenerated(data.imageUrl)
        }
      } else {
        throw new Error(data.error || '이미지 생성 실패')
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadImage = async () => {
    if (!imageUrl) return

    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `eras-${resultData.erasType}-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  return (
    <div className="space-y-4">
      {/* 이미지 생성 버튼 */}
      {!imageUrl && (
        <button
          onClick={generateImage}
          disabled={isGenerating}
          className="w-full px-8 py-4 bg-gradient-primary text-white rounded-xl
                     font-semibold hover:shadow-primary transition-all hover:-translate-y-0.5
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              AI 이미지 생성 중... (30초 정도 소요됩니다)
            </span>
          ) : (
            '🎨 AI로 결과 이미지 생성하기'
          )}
        </button>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div className="p-4 bg-red-50 text-red-800 rounded-lg">
          {error}
        </div>
      )}

      {/* 생성된 이미지 */}
      {imageUrl && (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden shadow-xl">
            <img
              src={imageUrl}
              alt="Generated ERAS Result"
              className="w-full h-auto"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={downloadImage}
              className="flex-1 px-6 py-3 bg-white border-2 border-primary text-primary
                         rounded-xl font-semibold hover:bg-primary hover:text-white transition-all"
            >
              💾 이미지 저장
            </button>

            <button
              onClick={generateImage}
              disabled={isGenerating}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl
                         font-semibold hover:bg-gray-200 transition-all disabled:opacity-50"
            >
              🔄 다시 생성
            </button>
          </div>
        </div>
      )}

      {/* 안내 메시지 */}
      {!imageUrl && !isGenerating && (
        <p className="text-sm text-gray-500 text-center">
          AI가 당신의 감정 프로필을 시각화한 이미지를 생성합니다
        </p>
      )}
    </div>
  )
}
