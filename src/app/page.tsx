import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center space-y-8 animate-fadeInUp">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Inscape
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300">
            나를 발견하는 시각적 여정
          </p>
        </div>

        <div className="flex flex-col items-center justify-center p-8 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-xl max-w-md mx-auto">
          <div className="text-5xl mb-6">🚧</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            서비스 점검 중입니다
          </h2>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
            더 나은 경험을 제공하기 위해<br />
            현재 시스템을 점검하고 있습니다.<br />
            <br />
            이용에 불편을 드려 죄송합니다.<br />
            잠시 후 다시 방문해 주세요.
          </p>
        </div>

        <div className="pt-8 text-sm text-gray-500">
          <p>Inscape Team</p>
        </div>
      </div>
    </main>
  )
}
