'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useJourneyTheme } from '@/lib/contexts/JourneyThemeContext'

export default function PhotoPage() {
  const router = useRouter()
  const { setStage } = useJourneyTheme()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStage('intro')
  }, [setStage])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // 이미지 파일인지 확인
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드 가능합니다.')
      return
    }

    // 파일 크기 확인 (10MB 제한)
    if (file.size > 10 * 1024 * 1024) {
      setError('파일 크기는 10MB 이하여야 합니다.')
      return
    }

    setError(null)
    setSelectedFile(file)

    // 미리보기 생성
    const reader = new FileReader()
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const retakePhoto = () => {
    setSelectedImage(null)
    setSelectedFile(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const uploadAndContinue = async () => {
    if (!selectedFile) {
      setError('사진을 선택해주세요.')
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      // Get session ID
      const sessionId = localStorage.getItem('erasSessionId')
      
      // Upload to Supabase
      const formData = new FormData()
      formData.append('image', selectedFile)
      formData.append('sessionId', sessionId || '')
      
      const uploadResponse = await fetch('/api/upload-photo', {
        method: 'POST',
        body: formData
      })

      const data = await uploadResponse.json()

      if (!data.success) {
        throw new Error(data.error || '사진 업로드에 실패했습니다.')
      }

      // Save photo URL to localStorage
      localStorage.setItem('userPhotoUrl', data.photoUrl)

      // Navigate to consent page
      router.push('/consent')
    } catch (err) {
      console.error('Upload error:', err)
      setError(err instanceof Error ? err.message : '사진 업로드 중 오류가 발생했습니다.')
      setIsUploading(false)
    }
  }

  return (
    <main 
      className="min-h-screen flex items-center justify-center p-4 safe-y safe-x transition-colors duration-1000"
      style={{ backgroundColor: 'var(--journey-bg)', color: 'var(--journey-text)' }}
    >
      <div className="max-w-2xl w-full space-y-4 md:space-y-8">
        <div className="text-center space-y-2 md:space-y-4">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">사진 업로드</h1>
          <p className="text-base md:text-lg opacity-80">
            AI가 당신의 감정을 시각화할 때 참고할 사진을 업로드해주세요
          </p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 text-center">
            <p className="text-red-200">{error}</p>
          </div>
        )}

        <div className="relative aspect-[4/3] bg-white/5 rounded-2xl overflow-hidden border-2 border-white/20">
          {!selectedImage ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-white/10">
                  <svg className="w-10 h-10 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-white/70 text-sm md:text-base">
                  사진을 선택해주세요
                </p>
                <p className="text-white/50 text-xs md:text-sm">
                  최대 10MB까지 업로드 가능합니다
                </p>
              </div>
            </div>
          ) : (
            <img
              src={selectedImage}
              alt="Selected"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {!selectedImage ? (
          <div className="flex flex-col gap-2 md:gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[48px] px-6 md:px-8 py-3 md:py-4 rounded-xl font-semibold transition-all touch-manipulation bg-white text-stone-900 active:scale-95 active:shadow-md"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              사진 선택하기
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
            <button
              onClick={retakePhoto}
              disabled={isUploading}
              className="flex-1 min-h-[48px] px-6 md:px-8 py-3 md:py-4 border-2 border-white/30 rounded-xl font-medium active:bg-white/10 active:scale-95 transition-all disabled:opacity-50 touch-manipulation"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              다시 선택
            </button>
            
            <button
              onClick={uploadAndContinue}
              disabled={isUploading || !selectedFile}
              className="flex-1 min-h-[48px] px-6 md:px-8 py-3 md:py-4 bg-white text-stone-900 rounded-xl font-semibold active:scale-95 active:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {isUploading ? '업로드 중...' : '다음'}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

