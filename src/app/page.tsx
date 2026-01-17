import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center space-y-8 animate-fadeInUp">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Inscape
          </h1>
          <p className="text-xl md:text-2xl text-gray-700">
            나를 발견하는 시각적 여정
          </p>
          <p className="text-base md:text-lg text-gray-600">
            AI가 그려내는 당신만의 감정 초상화
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/start"
            className="px-8 py-4 bg-gradient-primary text-white rounded-full font-semibold
                     hover:shadow-primary transition-all duration-200 hover:-translate-y-1"
          >
            시작하기
          </Link>
          <button
            className="px-8 py-4 bg-white text-primary border-2 border-primary rounded-full
                     font-semibold hover:bg-primary hover:text-white transition-all duration-200"
          >
            더 알아보기
          </button>
        </div>

        <div className="pt-8 text-sm text-gray-500">
          <p>평균 소요 시간: 약 5분</p>
        </div>
      </div>
    </main>
  )
}
