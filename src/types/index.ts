// ERAS Types
export type ErasType =
  | 'SrKv' | 'SrKV' | 'SRKV' | 'sRkV'
  | 'srkv' | 'Srkv' | 'SRKv' | 'sRkv'
  | 'srKV' | 'SRkV' | 'srKv' | 'SrKx'
  | 'sRKV' | 'srkV' | 'SRkv' | 'srKx'

export interface DimensionScores {
  S: number  // Stability - 안정력
  R: number  // Reactivity - 반응력
  K: number  // Recovery - 회복력
  V: number  // Variability - 탐험력
}

export interface FirstOrderFactors {
  N: number   // Neuroticism - 정서적 불안정성
  O: number   // Openness - 개방성
  ER: number  // Emotional Reactivity - 정서 반응성
  REC: number // Recovery - 정서 회복력
  E?: number  // Extraversion (보조)
  A?: number  // Agreeableness (보조)
  C?: number  // Conscientiousness (보조)
}

export interface Question {
  id: string
  text: string
  category: 'E' | 'A' | 'C' | 'N' | 'O' | 'ER' | 'REC'
  isReverse: boolean
}

export interface Answer {
  questionId: string
  value: number // 1-5
}

export interface TestSession {
  id: string
  nickname?: string
  ageGroup?: string
  gender?: string
  interests?: string[]
  answers: Answer[]
  createdAt: Date
}

export interface TestResult {
  sessionId: string
  erasType: ErasType
  typeName: string
  description: string
  dimensions: DimensionScores
  factors: FirstOrderFactors
  traits: string[]
  imageUrl?: string
  createdAt: Date
}

export interface TypeInfo {
  code: ErasType
  name: string
  emoji: string
  description: string
  traits: string[]
}
