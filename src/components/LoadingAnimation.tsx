'use client'

import { useState, useEffect } from 'react'

const loadingMessages = [
  '지금까지, 내 감정시스템 구석구석을 잘 탐색하셨습니다.',
  '당신의 정서 시스템이 작동해 온 고유한 패턴을 정리하고 있습니다.',
  '잠시 후 정서 유형, 시각화 그래프, AI 감정 초상화가 함께 제공됩니다.',
  '이 결과는 비교나 평가가 아닌, 당신을 이해하기 위한 하나의 지도입니다.',
]

interface LoadingAnimationProps {
  duration?: number // Duration for each message in ms
}

export default function LoadingAnimation({ duration = 3000 }: LoadingAnimationProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0)
  const [fadeState, setFadeState] = useState<'in' | 'out'>('in')

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeState('out')
      
      setTimeout(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % loadingMessages.length)
        setFadeState('in')
      }, 500) // Half second for fade out
    }, duration)

    return () => clearInterval(interval)
  }, [duration])

  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      {/* Spinner */}
      <div className="relative">
        <div className="w-20 h-20 border-4 border-stone-300 border-t-stone-900 rounded-full animate-spin" />
        <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-b-stone-700 rounded-full animate-spin-slow" />
      </div>

      {/* Message */}
      <p
        className={`text-xl md:text-2xl font-medium text-stone-800 text-center max-w-md transition-opacity duration-500 ${
          fadeState === 'in' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {loadingMessages[currentMessageIndex]}
      </p>

      {/* Progress dots */}
      <div className="flex gap-2">
        {loadingMessages.map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              idx === currentMessageIndex ? 'bg-stone-900 w-6' : 'bg-stone-300'
            }`}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </div>
  )
}

