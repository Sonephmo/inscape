'use client'

import { useState } from 'react'
import Image from 'next/image'

interface ShareButtonsProps {
  resultData: {
    erasType: string
    dimensions: any
    userInfo: any
  }
  imageUrl?: string
}

export default function ShareButtons({ resultData, imageUrl }: ShareButtonsProps) {
  const [isSharing, setIsSharing] = useState(false)
  const [shareStatus, setShareStatus] = useState<string>('')

  // Gmail 공유
  const shareViaGmail = async () => {
    const email = prompt('결과를 받을 이메일 주소를 입력하세요:')
    if (!email) return

    setIsSharing(true)
    setShareStatus('이메일 전송 중...')

    try {
      const response = await fetch('/api/share/gmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: email,
          resultData,
          imageUrl
        })
      })

      const data = await response.json()

      if (data.success) {
        setShareStatus('이메일이 성공적으로 전송되었습니다!')
        setTimeout(() => setShareStatus(''), 3000)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      setShareStatus('이메일 전송 실패: ' + (error as Error).message)
      setTimeout(() => setShareStatus(''), 3000)
    } finally {
      setIsSharing(false)
    }
  }

  // 카카오톡 공유 (나에게 보내기)
  const shareViaKakao = async () => {
    setIsSharing(true)
    setShareStatus('카카오톡 전송 중...')

    try {
      const response = await fetch('/api/share/kakao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resultData,
          imageUrl,
          messageType: 'feed'
        })
      })

      const data = await response.json()

      if (data.success) {
        setShareStatus('카카오톡 메시지가 전송되었습니다!')
        setTimeout(() => setShareStatus(''), 3000)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      setShareStatus('카카오톡 전송 실패: ' + (error as Error).message)
      setTimeout(() => setShareStatus(''), 3000)
    } finally {
      setIsSharing(false)
    }
  }

  // 카카오톡 JavaScript SDK 사용 (클라이언트 측)
  const shareViaKakaoSDK = () => {
    if (typeof window === 'undefined') return

    // @ts-ignore
    if (!window.Kakao) {
      alert('카카오톡 SDK가 로드되지 않았습니다.')
      return
    }

    // @ts-ignore
    if (!window.Kakao.isInitialized()) {
      // @ts-ignore
      window.Kakao.init(process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY)
    }

    const typeInfo = require('@/data/typeInfo').getTypeInfo(resultData.erasType)

    // @ts-ignore
    window.Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: `${typeInfo.emoji} ${typeInfo.name}`,
        description: `${resultData.userInfo.nickname}님의 ERAS 감정 프로필 결과`,
        imageUrl: imageUrl || 'https://your-default-image-url.com/default.png',
        link: {
          mobileWebUrl: `${window.location.origin}/result/${resultData.erasType}`,
          webUrl: `${window.location.origin}/result/${resultData.erasType}`
        }
      },
      buttons: [
        {
          title: '결과 보기',
          link: {
            mobileWebUrl: `${window.location.origin}/result/${resultData.erasType}`,
            webUrl: `${window.location.origin}/result/${resultData.erasType}`
          }
        },
        {
          title: '나도 테스트하기',
          link: {
            mobileWebUrl: window.location.origin,
            webUrl: window.location.origin
          }
        }
      ]
    })
  }

  // 인스타그램 공유 (이미지 다운로드 후 인스타그램 앱으로 이동)
  const shareViaInstagram = async () => {
    if (!imageUrl) {
      alert('공유할 이미지가 없습니다.')
      return
    }

    setIsSharing(true)
    setShareStatus('이미지 준비 중...')

    try {
      // 이미지 다운로드
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `inscape-result-${resultData.erasType}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      setShareStatus('이미지가 다운로드되었습니다. 인스타그램 앱에서 공유해주세요!')
      setTimeout(() => setShareStatus(''), 5000)

      // 모바일에서는 인스타그램 앱으로 이동 시도
      if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
        setTimeout(() => {
          window.open('instagram://', '_blank')
        }, 1000)
      }
    } catch (error) {
      setShareStatus('이미지 다운로드 실패: ' + (error as Error).message)
      setTimeout(() => setShareStatus(''), 3000)
    } finally {
      setIsSharing(false)
    }
  }

  // 링크 복사
  const copyLink = () => {
    const link = `${window.location.origin}/result/${resultData.erasType}`
    navigator.clipboard.writeText(link)
    setShareStatus('링크가 복사되었습니다!')
    setTimeout(() => setShareStatus(''), 3000)
  }

  // 네이티브 공유 (모바일)
  const shareNative = async () => {
    if (!navigator.share) {
      alert('이 브라우저는 공유 기능을 지원하지 않습니다.')
      return
    }

    try {
      await navigator.share({
        title: 'ERAS 감정 프로필 결과',
        text: `${resultData.userInfo.nickname}님의 감정 프로필을 확인해보세요!`,
        url: `${window.location.origin}/result/${resultData.erasType}`
      })
    } catch (error) {
      console.error('Share failed:', error)
    }
  }

  return (
    <div className="space-y-4">
      {/* 상태 메시지 */}
      {shareStatus && (
        <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-center">
          {shareStatus}
        </div>
      )}

      {/* 공유 버튼들 */}
      <div className="grid grid-cols-3 gap-4">
        {/* Gmail */}
        <button
          onClick={shareViaGmail}
          disabled={isSharing}
          className="flex flex-col items-center gap-3 p-6 bg-red-50 hover:bg-red-100
                     rounded-xl transition-all disabled:opacity-50 shadow-sm hover:shadow-md"
        >
          <div className="w-12 h-12 flex items-center justify-center bg-white rounded-full">
            <Image
              src="/assets/share/8056414.png"
              alt="Gmail"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <span className="text-sm font-medium text-stone-700">이메일</span>
        </button>

        {/* 카카오톡 */}
        <button
          onClick={shareViaKakaoSDK}
          disabled={isSharing}
          className="flex flex-col items-center gap-3 p-6 bg-yellow-50 hover:bg-yellow-100
                     rounded-xl transition-all disabled:opacity-50 shadow-sm hover:shadow-md"
        >
          <div className="w-12 h-12 flex items-center justify-center bg-white rounded-full">
            <Image
              src="/assets/share/KakaoTalk_logo.svg"
              alt="카카오톡"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <span className="text-sm font-medium text-stone-700">카카오톡</span>
        </button>

        {/* 인스타그램 */}
        <button
          onClick={shareViaInstagram}
          disabled={isSharing}
          className="flex flex-col items-center gap-3 p-6 bg-pink-50 hover:bg-pink-100
                     rounded-xl transition-all disabled:opacity-50 shadow-sm hover:shadow-md"
        >
          <div className="w-12 h-12 flex items-center justify-center bg-white rounded-full">
            <Image
              src="/assets/share/Instagram_icon.png"
              alt="Instagram"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <span className="text-sm font-medium text-stone-700">인스타그램</span>
        </button>

      </div>

      {/* 링크 복사 버튼 */}
      <button
        onClick={copyLink}
        disabled={isSharing}
        className="w-full mt-4 p-4 bg-stone-100 hover:bg-stone-200 text-stone-700
                   rounded-xl transition-all disabled:opacity-50 font-medium flex items-center justify-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
        링크 복사
      </button>

      {/* 네이티브 공유 버튼 (모바일) */}
      {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
        <button
          onClick={shareNative}
          className="w-full mt-3 p-4 bg-gradient-to-r from-stone-900 to-stone-800 text-white rounded-xl
                     font-semibold hover:shadow-lg transition-all"
        >
          📤 더 많은 방법으로 공유하기
        </button>
      )}
    </div>
  )
}
