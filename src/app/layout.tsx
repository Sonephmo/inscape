import type { Metadata, Viewport } from 'next'
import './globals.css'
import { JourneyThemeProvider } from '@/lib/contexts/JourneyThemeContext'

export const metadata: Metadata = {
  title: 'Inscape - ERAS 감정 프로필',
  description: '정서가 작동하는 방식을 이해하기 위한 프로파일링 도구',
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Inscape',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FBFAF8' },
    { media: '(prefers-color-scheme: dark)', color: '#1A1A1A' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#0a0a0a] flex justify-center items-stretch touch-manipulation">
        <JourneyThemeProvider>
          <div className="w-full max-w-[480px] min-h-screen relative shadow-2xl overflow-x-hidden bg-background mx-auto">
            {children}
          </div>
        </JourneyThemeProvider>
      </body>
    </html>
  )
}
