'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

interface ThemeColors {
  bg: string
  text: string
  accent?: string
  gradient?: string // 배경 그라데이션 추가
}

interface JourneyThemes {
  intro: ThemeColors
  surveySections: ThemeColors[]
  transition: ThemeColors
  select: ThemeColors
  result: ThemeColors
  loading: ThemeColors
}

const journeyThemes: JourneyThemes = {
  intro: {
    bg: '#1A1A1A',
    text: '#FFFFFF',
    accent: '#44403c',
  },
  surveySections: [
    {
      bg: '#292524',
      text: '#f5f5f4',
      gradient: 'linear-gradient(113.58deg, #100730 0%, #090517 100.86%)'
    }, // Section 1
    {
      bg: '#44403c',
      text: '#f5f5f4',
      gradient: 'linear-gradient(113.58deg, #160B39 0%, #392F5C 100.86%)'
    }, // Section 2
    {
      bg: '#57534e',
      text: '#fafaf9',
      gradient: 'linear-gradient(113.58deg, #271562 0%, #493B7A 100.86%)'
    }, // Section 3
    {
      bg: '#78716c',
      text: '#fafaf9',
      gradient: 'linear-gradient(113.58deg, #271562 0%, #493B7A 50.91%)'
    }, // Section 4
    {
      bg: '#a8a29e',
      text: '#1c1917',
      gradient: 'linear-gradient(113.58deg, #3E2982 0%, #5D5087 50.91%, #656DB6 100.86%)'
    }, // Section 5
    {
      bg: '#d6d3d1',
      text: '#1c1917',
      gradient: 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)'
    }, // Section 6
    {
      bg: '#e7e5e4',
      text: '#1c1917',
      gradient: 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)'
    }, // Section 7
  ],
  transition: {
    bg: '#f5f5f4',
    text: '#1c1917',
  },
  select: {
    bg: '#f5f5f4',
    text: '#1c1917',
  },
  result: {
    bg: '#FBFAF8',
    text: '#1A1A1A',
    accent: '#EBE9E4',
  },
  loading: {
    bg: '#0B0B0F',
    text: '#FFFFFF',
    accent: '#FAE4AB',
  },
}

type JourneyStage = 'intro' | 'survey' | 'transition' | 'select' | 'result' | 'loading'

interface JourneyThemeContextType {
  currentTheme: ThemeColors
  setStage: (stage: JourneyStage, section?: number) => void
  currentStage: JourneyStage
  currentSection: number
}

const JourneyThemeContext = createContext<JourneyThemeContextType | undefined>(undefined)

export function JourneyThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentStage, setCurrentStage] = useState<JourneyStage>('intro')
  const [currentSection, setCurrentSection] = useState(0)
  const [currentTheme, setCurrentTheme] = useState<ThemeColors>(journeyThemes.intro)

  const setStage = (stage: JourneyStage, section: number = 0) => {
    setCurrentStage(stage)
    setCurrentSection(section)

    let theme: ThemeColors
    switch (stage) {
      case 'intro':
        theme = journeyThemes.intro
        break
      case 'survey':
        theme = journeyThemes.surveySections[Math.min(section, 6)] || journeyThemes.surveySections[0]
        break
      case 'transition':
        theme = journeyThemes.transition
        break
      case 'select':
        theme = journeyThemes.select
        break
      case 'result':
        theme = journeyThemes.result
        break
      case 'loading':
        theme = journeyThemes.loading
        break
      default:
        theme = journeyThemes.intro
    }

    setCurrentTheme(theme)
  }

  useEffect(() => {
    // Only run on client-side to avoid hydration mismatch
    if (typeof window === 'undefined') return

    // Apply theme to CSS variables
    document.documentElement.style.setProperty('--journey-bg', currentTheme.bg)
    document.documentElement.style.setProperty('--journey-text', currentTheme.text)
    if (currentTheme.accent) {
      document.documentElement.style.setProperty('--journey-accent', currentTheme.accent)
    }
    if (currentTheme.gradient) {
      document.documentElement.style.setProperty('--journey-gradient', currentTheme.gradient)
    }
  }, [currentTheme])

  return (
    <JourneyThemeContext.Provider value={{ currentTheme, setStage, currentStage, currentSection }}>
      {children}
    </JourneyThemeContext.Provider>
  )
}

export function useJourneyTheme() {
  const context = useContext(JourneyThemeContext)
  if (context === undefined) {
    throw new Error('useJourneyTheme must be used within a JourneyThemeProvider')
  }
  return context
}

export { journeyThemes }
export type { JourneyStage, ThemeColors }

