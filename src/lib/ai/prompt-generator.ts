/**
 * ERAS 유형별 프롬프트 생성기
 * designref.md의 Jasper-style 아트 효과를 반영한 프롬프트 생성
 */

// ERAS 16유형 정의
export const ERAS_TYPES = [
  'SrKv', // 고요한 바위
  'SrKV', // 느긋한 탐험가
  'SRKV', // 활력의 불꽃
  'sRkV', // 폭풍 속 항해자
  'srkv', // 가라앉은 달
  'Srkv', // 버티는 들판
  'SRKv', // 즉각 반응형 조율자
  'sRkv', // 소용돌이 중심
  'srKV', // 다시 걷는 사람
  'SRkV', // 타오르다 남는 별
  'srKv', // 숨 고르는 밤
  'SrKx', // 균형 잡힌 정원사 (V̄를 Kx로 표현)
  'sRKV', // 번개 같은 회복자
  'srkV', // 흔들리는 촛불
  'SRkv', // 과부하된 조타수
  'srKx', // 다시 떠오르는 아침 (V̄를 Kx로 표현)
] as const

export type ErasType = (typeof ERAS_TYPES)[number]

/**
 * ERAS 유형별 한글 이름
 */
export const ERAS_TYPE_NAMES: Record<string, string> = {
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

/**
 * ERAS 유형별 기본 프롬프트 템플릿
 */
const ERAS_PROMPT_TEMPLATES: Record<string, string> = {
  SrKv: 'A serene and stable landscape, like a quiet rock in still water. Calm, grounded, minimal movement. Muted earth tones, simple composition, peaceful atmosphere. Grayscale with subtle texture.',
  SrKV: 'A calm explorer walking through gentle hills. Stable yet curious, gradual exploration. Soft natural colors, open horizons, tranquil journey. Grayscale with organic patterns.',
  SRKV: 'Dynamic sparks of energy in a balanced space. Vibrant yet centered, quick recovery, expansive movement. Warm tones, flowing lines, energetic but harmonious. Grayscale with strong contrasts.',
  sRkV: 'A stormy sea with a small boat navigating through waves. Turbulent emotions, active exploration despite instability. Dark moody tones, dynamic composition, sense of movement. Grayscale with dramatic shadows.',
  srkv: 'A moonlit night scene with deep stillness. Quiet, withdrawn, low energy. Dark cool tones, minimal detail, contemplative mood. Grayscale with soft gradients.',
  Srkv: 'A wide open field enduring seasons. Stable foundation but limited growth. Natural earth colors, horizontal lines, enduring presence. Grayscale with textured surfaces.',
  SRKv: 'A responsive coordinator adjusting to changes. Quick reactions within stable framework. Balanced composition, interconnected elements, adaptive patterns. Grayscale with layered textures.',
  sRkv: 'A swirling vortex or internal storm. Intense emotions contained within. Circular motion, intense darkness, compressed energy. Grayscale with turbulent patterns.',
  srKV: 'Someone standing up again after falling. Recovery and exploration emerging from low state. Rising movement, hopeful tones, gradual lightening. Grayscale with upward flow.',
  SRkV: 'A bright star burning intensely. Strong reactions and exploration without enough recovery. Brilliant highlights, scattered energy, beautiful but unsustainable. Grayscale with bright focal points.',
  srKv: 'A quiet night scene with slow breathing. Low reactivity but gradual recovery. Peaceful darkness, gentle restoration, internal focus. Grayscale with soft ambient light.',
  SrKx: 'A well-tended garden in perfect balance. Stable, recovered, and harmoniously active. Organized beauty, sustainable growth, peaceful productivity. Grayscale with balanced composition.',
  sRKV: 'Lightning striking with immediate recovery. Quick intense reactions followed by rapid restoration. Sharp contrasts, explosive then calm, cyclical energy. Grayscale with electric highlights.',
  srkV: 'A flickering candle in darkness. Quiet instability seeking change through movement. Small light in vast dark, trembling yet persistent. Grayscale with glowing center.',
  SRkv: 'An overloaded helmsman steering through obligations. Strong but exhausted, maintaining control without rest. Rigid structure, compressed space, duty-bound. Grayscale with heavy shadows.',
  srKx: 'A sunrise beginning to emerge. Slow recovery creating new rhythm. Gradual illumination, gentle awakening, patient transformation. Grayscale with dawning light.',
}

/**
 * Jasper-style 아트 효과 기본 스타일
 */
const JASPER_STYLE_BASE = `
Style: Artistic black and white grayscale photography with fine art film grain texture.
Aesthetic: Minimalist, analog, timeless, emotional depth through contrast and texture.
Technique: Natural grain overlay, subtle halftone pattern, high contrast with soft shadows.
Medium: Reminiscent of classic medium format film, Tri-X aesthetic, contemplative mood.
Composition: Clean, purposeful negative space, focused subject matter, artistic intention.
Quality: Museum-grade fine art print quality, subtle imperfections that add character.
`.trim()

/**
 * 추가 네거티브 프롬프트
 */
const NEGATIVE_PROMPT = `
color, colorful, vibrant colors, saturated, rainbow, bright colors,
text, words, letters, watermark, signature, frame, border,
low quality, blurry, pixelated, jpeg artifacts, distorted,
deformed, unrealistic, cartoon, anime, illustration,
multiple subjects, cluttered, busy, chaotic
`.trim()

/**
 * ERAS 유형에 맞는 프롬프트 생성
 */
export function generatePromptForErasType(
  erasType: string,
  options?: {
    includeJasperStyle?: boolean
    customElements?: string
    userAge?: string
    userGender?: string
  }
): string {
  const basePrompt = ERAS_PROMPT_TEMPLATES[erasType] || ERAS_PROMPT_TEMPLATES['SrKv']

  let prompt = basePrompt

  // 사용자 정보 기반 개인화 (선택적)
  if (options?.userAge || options?.userGender) {
    const personalElements = []
    if (options.userAge) {
      personalElements.push(`Age group: ${options.userAge}`)
    }
    if (options.userGender) {
      personalElements.push(`Gender: ${options.userGender}`)
    }
    if (personalElements.length > 0) {
      prompt += ` [Personal context: ${personalElements.join(', ')}]`
    }
  }

  // 커스텀 요소 추가
  if (options?.customElements) {
    prompt += ` ${options.customElements}`
  }

  // Jasper-style 아트 효과 추가 (기본값: true)
  if (options?.includeJasperStyle !== false) {
    prompt += ` ${JASPER_STYLE_BASE}`
  }

  return prompt.trim()
}

/**
 * 네거티브 프롬프트 생성
 */
export function getNegativePrompt(): string {
  return NEGATIVE_PROMPT
}

/**
 * 여러 프롬프트 배리에이션 생성
 */
export function generatePromptVariations(
  erasType: string,
  count: number = 3
): string[] {
  const variations: string[] = []
  const basePrompt = generatePromptForErasType(erasType)

  // 기본 프롬프트
  variations.push(basePrompt)

  // 배리에이션 생성
  const variationElements = [
    'with enhanced emotional depth',
    'with abstract symbolic elements',
    'with dreamlike atmospheric quality',
    'with raw authentic emotion',
    'with poetic visual metaphor',
  ]

  for (let i = 1; i < count && i < variationElements.length + 1; i++) {
    variations.push(basePrompt + '. ' + variationElements[i - 1])
  }

  return variations.slice(0, count)
}

/**
 * ERAS 차원 점수를 기반으로 프롬프트 조정
 */
export function generatePromptFromDimensions(dimensions: {
  S: number // Stability
  R: number // Reactivity
  K: number // Recovery
  V: number // Variability
}): string {
  const elements: string[] = []

  // Stability
  if (dimensions.S > 0) {
    elements.push('stable and grounded atmosphere')
  } else {
    elements.push('unstable and shifting atmosphere')
  }

  // Reactivity
  if (dimensions.R > 0) {
    elements.push('responsive and dynamic elements')
  } else {
    elements.push('calm and subdued elements')
  }

  // Recovery
  if (dimensions.K > 0) {
    elements.push('resilient and recovering themes')
  } else {
    elements.push('exhausted and depleted themes')
  }

  // Variability
  if (dimensions.V > 0) {
    elements.push('exploratory and varied patterns')
  } else {
    elements.push('consistent and unchanging patterns')
  }

  const prompt = `An abstract emotional landscape conveying: ${elements.join(', ')}. ${JASPER_STYLE_BASE}`

  return prompt
}

/**
 * 프롬프트 검증 및 정제
 */
export function sanitizePrompt(prompt: string): string {
  // 너무 긴 프롬프트 제한 (Fal.ai는 일반적으로 2000자 제한)
  if (prompt.length > 2000) {
    prompt = prompt.substring(0, 1997) + '...'
  }

  // 특수 문자 제거
  prompt = prompt.replace(/[^\w\s\.,;:'"()\-]/g, '')

  // 연속 공백 정리
  prompt = prompt.replace(/\s+/g, ' ').trim()

  return prompt
}

/**
 * ERAS 유형 유효성 검사
 */
export function isValidErasType(type: string): boolean {
  return type in ERAS_PROMPT_TEMPLATES
}

/**
 * ERAS 유형 정규화 (대소문자 수정)
 */
export function normalizeErasType(type: string): string {
  // 일반적인 ERAS 코드 패턴으로 정규화
  const normalized = type.toUpperCase()

  // 각 유형 검색
  for (const validType of Object.keys(ERAS_PROMPT_TEMPLATES)) {
    if (validType.toUpperCase() === normalized) {
      return validType
    }
  }

  // 기본값 반환
  return 'SrKv'
}

