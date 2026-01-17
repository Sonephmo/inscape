/**
 * ERAS 16유형 계산 엔진
 * docs/ERAS 16유형 산출 과정.md 기반
 */

// 문항 매핑 (questions.ts 배열 순서와 일치하는 인덱스)
// questions 배열의 실제 순서를 기준으로 0부터 시작
const QUESTION_MAPPING = {
  // 외향성 (E) - 6문항 (인덱스 0-5: A1, A4, A3, A6, A2, A5)
  E: [0, 1, 2, 3, 4, 5],
  // 정서 반응성 (ER) - 10문항 (인덱스 6-15: B1, B2, B10, B5, B4, B7, B8, B9, B3, B6)
  ER: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  // 정서적 불안정성 (N) - 6문항 (인덱스 16-21: A19, A20, A21, A22, A23, A24)
  N: [16, 17, 18, 19, 20, 21],
  // 정서 회복력 (REC) - 10문항 (인덱스 22-31: C1, C2, C10, C6, C3, C4, C5, C7, C8, C9)
  REC: [22, 23, 24, 25, 26, 27, 28, 29, 30, 31],
  // 성실성 (C) - 6문항 (인덱스 32-37: A13, A14, A16, A15, A17, A18)
  C: [32, 33, 34, 35, 36, 37],
  // 우호성 (A) - 6문항 (인덱스 38-43: A7, A10, A8, A11, A12, A9)
  A: [38, 39, 40, 41, 42, 43],
  // 개방성 (O) - 6문항 (인덱스 44-49: A25, A28, A29, A27, A26, A30)
  O: [44, 45, 46, 47, 48, 49],
}

// 역문항 (필요시 조정)
const REVERSE_ITEMS: number[] = [] // TODO: 역문항 정의 필요시 추가

/**
 * 답변 데이터 타입
 * 키는 문항 인덱스(0-49) 또는 문자열 인덱스, 값은 1-5 사이의 점수
 */
export interface ErasAnswers {
  [questionId: string | number]: number
}

/**
 * 1차 요인 점수
 */
interface FirstOrderFactors {
  N: number // 정서적 불안정성
  O: number // 개방성
  ER: number // 정서 반응성
  REC: number // 정서 회복력
  E?: number // 외향성 (보조)
  A?: number // 우호성 (보조)
  C?: number // 성실성 (보조)
}

/**
 * 정서 시스템 축
 */
interface EmotionalSystemAxes {
  S: number // Stability (안정성)
  R: number // Reactivity (반응성)
  K: number // Recovery (회복력)
  V: number // Variability (변화성)
}

/**
 * ERAS 유형 결과
 */
export interface ErasResult {
  type: string // ERAS 유형 코드 (e.g., "SrKv")
  scores: EmotionalSystemAxes
  traits: FirstOrderFactors
  confidence: number // 신뢰도 (0-1)
}

/**
 * ERAS 유형 계산 메인 함수
 */
export function calculateErasType(answers: ErasAnswers): ErasResult {
  // 1. 역문항 처리
  const processedAnswers = processReverseItems(answers)

  // 2. 1차 요인 점수 계산
  const firstOrderFactors = calculateFirstOrderFactors(processedAnswers)

  // 3. 정서 시스템 축 계산
  const axes = calculateEmotionalAxes(firstOrderFactors)

  // 4. ERAS 유형 코드 생성
  const erasType = determineErasType(axes)

  // 5. 신뢰도 계산
  const confidence = calculateConfidence(axes, Object.keys(answers).length)

  return {
    type: erasType,
    scores: axes,
    traits: firstOrderFactors,
    confidence,
  }
}

/**
 * 역문항 처리
 */
function processReverseItems(answers: ErasAnswers): ErasAnswers {
  // 현재는 역문항이 없으므로 그대로 반환
  if (REVERSE_ITEMS.length === 0) {
    return answers
  }

  const processed: ErasAnswers = {}

  for (const [questionId, value] of Object.entries(answers)) {
    const qId = typeof questionId === 'string' ? parseInt(questionId) : questionId

    if (REVERSE_ITEMS.includes(qId)) {
      // 역문항: 6 - 원래 값 (1-5 척도 반전)
      processed[qId] = 6 - value
      console.log(`  ↩️ Reversed item ${qId}: ${value} → ${6 - value}`)
    } else {
      processed[qId] = value
    }
  }

  return processed
}

/**
 * 1차 요인 점수 계산 (평균값)
 */
function calculateFirstOrderFactors(answers: ErasAnswers): FirstOrderFactors {
  const calculateFactorScore = (questionIndices: number[]): number => {
    const values = questionIndices
      .map((index) => {
        // answers 객체의 키는 숫자 또는 문자열일 수 있음
        return answers[index] || answers[index.toString()]
      })
      .filter((v) => v !== undefined && v !== null)

    if (values.length === 0) {
      console.warn('⚠️ No values found for factor, using default value 3')
      return 3 // 기본값
    }

    const sum = values.reduce((acc, val) => acc + val, 0)
    const average = sum / values.length

    console.log(`  Factor score calculated: ${values.length} questions, average: ${average.toFixed(2)}`)

    return average
  }

  console.log('📊 Calculating first-order factors:')

  return {
    N: calculateFactorScore(QUESTION_MAPPING.N),
    O: calculateFactorScore(QUESTION_MAPPING.O),
    ER: calculateFactorScore(QUESTION_MAPPING.ER),
    REC: calculateFactorScore(QUESTION_MAPPING.REC),
    E: calculateFactorScore(QUESTION_MAPPING.E),
    A: calculateFactorScore(QUESTION_MAPPING.A),
    C: calculateFactorScore(QUESTION_MAPPING.C),
  }
}

/**
 * 정서 시스템 축 계산
 * S = 6 - N (안정성 = 불안정성의 역전, 1-5 척도에서 반전)
 * R = ER (반응성)
 * K = REC (회복력)
 * V = O (변화성 = 개방성)
 */
function calculateEmotionalAxes(factors: FirstOrderFactors): EmotionalSystemAxes {
  console.log('🔄 Calculating emotional axes from factors:', factors)

  const axes = {
    S: 6 - factors.N, // 불안정성을 안정성으로 역전 (N이 높으면 S가 낮음)
    R: factors.ER,
    K: factors.REC,
    V: factors.O,
  }

  console.log('✅ Emotional axes calculated:', axes)

  return axes
}

/**
 * ERAS 유형 코드 결정
 * 개인 내부 상대 비교를 통해 각 축이 활성화되었는지 판단
 * 
 * 채점 방식:
 * - 네 축(S, R, K, V)의 중간값(median)을 기준으로 판단
 * - 각 축이 중간값보다 높거나 같으면 H(High), 낮으면 L(Low)
 * - 이 방식은 개인 내부에서 상대적인 활성화 상태를 반영
 * 
 * 주의사항:
 * - 중간값 기준이므로 항상 2개는 H, 2개는 L이 됨 (4개 축 중)
 * - 이는 개인의 정서 패턴을 상대적으로 분류하는 방식
 * - 절대적인 높고 낮음이 아닌, 개인 내부에서의 상대적 활성화를 의미
 * 
 * H/L 코드 형식으로 생성 (예: HLHL → SRKV 형식으로 변환됨)
 */
function determineErasType(axes: EmotionalSystemAxes): string {
  console.log('🎯 Determining ERAS type from axes:', axes)

  // 네 축의 중간값 계산
  const values = [axes.S, axes.R, axes.K, axes.V]
  const median = calculateMedian(values)

  console.log(`  Median value: ${median.toFixed(2)}`)

  // 각 축이 중간값보다 높거나 같으면 H(High), 낮으면 L(Low)
  // >= 연산자를 사용하여 중간값과 같을 때는 H로 분류
  const sLevel = axes.S >= median ? 'H' : 'L'
  const rLevel = axes.R >= median ? 'H' : 'L'
  const kLevel = axes.K >= median ? 'H' : 'L'
  const vLevel = axes.V >= median ? 'H' : 'L'

  console.log('  Activation states:', { S: sLevel, R: rLevel, K: kLevel, V: vLevel })

  // H/L 코드 생성 (예: HLHL)
  const code = `${sLevel}${rLevel}${kLevel}${vLevel}`

  console.log(`  ✅ ERAS type determined: ${code}`)

  return code
}

/**
 * 중간값 계산
 */
function calculateMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)

  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2
  } else {
    return sorted[mid]
  }
}

/**
 * 신뢰도 계산
 * 완료한 문항 수와 축 간 분산을 기반으로 계산
 */
function calculateConfidence(axes: EmotionalSystemAxes, answeredCount: number): number {
  // 기본 신뢰도: 답변 완료율
  const completionRate = answeredCount / 50
  const baseConfidence = completionRate * 0.7

  // 축 간 분산이 클수록 신뢰도 증가 (명확한 패턴)
  const values = [axes.S, axes.R, axes.K, axes.V]
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length
  const varianceBonus = Math.min(variance / 2, 0.3)

  return Math.min(baseConfidence + varianceBonus, 1.0)
}

/**
 * ERAS 유형 이름 가져오기
 */
export function getErasTypeName(type: string): string {
  const typeNames: { [key: string]: string } = {
    SrKv: '고요한 바위',
    SrKV: '느긋한 탐험가',
    SRKV: '활력의 불꽃',
    sRkV: '폭풍 속 항해자',
    srkv: '가라앉은 달',
    Srkv: '버티는 들판',
    SRKv: '즉각 반응형 조율자',
    sRkv: '소용돌이 중심',
    srKV: '다시 걷는 사람',
    SRkV: '타오르다 남는 별',
    srKv: '숨 고르는 밤',
    SrKx: '균형 잡힌 정원사',
    sRKV: '번개 같은 회복자',
    srkV: '흔들리는 촛불',
    SRkv: '과부하된 조타수',
    srKx: '다시 떠오르는 아침',
  }

  return typeNames[type] || type
}

/**
 * 유형 설명 생성
 */
export function getErasTypeDescription(type: string): string {
  const descriptions: { [key: string]: string } = {
    SrKv: '정서적으로 안정적이고 자극에 과도하게 반응하지 않으며, 스트레스 회복력은 좋지만 새로운 시도에는 소극적인 유형입니다.',
    SrKV: '안정적이고 차분한 기질을 바탕으로 회복력과 탐험성이 모두 활성화된 상태를 보입니다.',
    SRKV: '정서적으로 안정적이면서도 자극에 민감하게 반응하며, 회복과 탐험이 모두 높게 작동합니다.',
    sRkV: '정서적 안정성은 낮고 자극에 강하게 반응하며, 회복은 어렵지만 탐험성은 높은 상태입니다.',
    srkv: '정서적으로 불안정하고 반응성도 낮으며, 회복과 탐험 모두 활성화되지 않은 상태입니다.',
    Srkv: '안정적이고 차분한 기질을 가지고 있으나, 회복 자원과 변화 탐험이 제한적인 상태입니다.',
    SRKv: '안정성과 반응성이 모두 높으며, 회복은 잘 되지만 탐험은 제한적인 상태입니다.',
    sRkv: '정서적으로 불안정하고 반응성은 높으며, 회복과 탐험 모두 낮은 상태입니다.',
    srKV: '불안정하고 반응성은 낮지만, 회복과 탐험 상태가 높게 작동합니다.',
    SRkV: '안정적이면서 반응성이 높으나, 회복 자원이 부족하고 탐험은 높은 상태입니다.',
    srKv: '불안정하고 반응성은 낮지만, 회복은 비교적 잘 이루어지며 탐험은 제한적입니다.',
    SrKx: '안정적이고 차분한 기질 위에서 회복 상태가 유지되며, 탐험은 중간 수준입니다.',
    sRKV: '정서적 안정성은 낮지만 반응성은 높으며, 회복과 탐험 상태가 모두 높게 작동합니다.',
    srkV: '불안정하고 반응성도 낮으며, 회복은 어렵지만 탐험 상태는 활성화되어 있습니다.',
    SRkv: '안정성과 반응성이 모두 높으나, 회복과 탐험 상태가 모두 낮습니다.',
    srKx: '불안정하고 반응성은 낮지만, 회복 상태는 비교적 잘 작동하고 탐험은 중간 수준입니다.',
  }

  return descriptions[type] || '당신만의 독특한 정서 패턴을 가지고 있습니다.'
}

/**
 * 개발/테스트용: 랜덤 ERAS 결과 생성
 */
export function generateRandomErasResult(): ErasResult {
  const types = ['SrKv', 'SrKV', 'SRKV', 'sRkV', 'srkv', 'Srkv', 'SRKv', 'sRkv', 'srKV', 'SRkV', 'srKv', 'SrKx', 'sRKV', 'srkV', 'SRkv', 'srKx']
  
  const randomType = types[Math.floor(Math.random() * types.length)]
  
  return {
    type: randomType,
    scores: {
      S: Math.random() * 4 - 2,
      R: Math.random() * 5,
      K: Math.random() * 5,
      V: Math.random() * 5,
    },
    traits: {
      N: Math.random() * 5,
      O: Math.random() * 5,
      ER: Math.random() * 5,
      REC: Math.random() * 5,
    },
    confidence: 0.7 + Math.random() * 0.3,
  }
}
