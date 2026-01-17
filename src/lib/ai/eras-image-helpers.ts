/**
 * ERAS 기반 AI 이미지 생성 헬퍼 함수들
 * GPT Image 1.5 (gpt-image-1) 모델 사용
 *
 * Character Reference: 사용자 업로드 이미지 (얼굴/신체 특성 유지)
 * Style Reference: Supabase reference 버킷 이미지 (화풍만 참조)
 */

/**
 * ERAS 점수 인터페이스
 */
export interface ErasScores {
  S?: number  // Stability (안정성)
  R?: number  // Reactivity (반응성)
  K?: number  // Recovery (회복력)
  V?: number  // Variability (변화성/탐험성)
  // 보조 점수들
  N?: number  // 신경성
  E?: number  // 외향성
  O?: number  // 개방성
  A?: number  // 친화성
  C?: number  // 성실성
}

/**
 * 동적 변형 강도 계산 (ERAS 점수 기반)
 * 
 * @param erasScores ERAS 점수 객체
 * @returns 0.25 ~ 0.45 사이의 변형 강도 (얼굴 보존 최우선)
 */
export function calculateDynamicStrength(erasScores: ErasScores): number {
  let strength = 0.3 // 기본값 (얼굴 보존 최우선)

  // ===============================================
  // 1️⃣ 정서 반응성 (R) - 반응이 강할수록 약간 더 역동적
  // ===============================================
  if (erasScores.R !== undefined) {
    if (erasScores.R >= 3.5) {
      strength += 0.05 // 높은 반응성 → 더 표현적
    } else if (erasScores.R <= 2.0) {
      strength -= 0.03 // 낮은 반응성 → 차분함
    }
  }

  // ===============================================
  // 2️⃣ 정서 안정성 (S) - 안정적일수록 일관된 표현
  // ===============================================
  if (erasScores.S !== undefined) {
    if (erasScores.S >= 3.5) {
      strength -= 0.02 // 높은 안정성 → 원본에 가깝게
    } else if (erasScores.S <= 2.0) {
      strength += 0.03 // 낮은 안정성 → 약간 더 변화
    }
  }

  // ===============================================
  // 3️⃣ 탐험성 (V) - 개방적일수록 다양한 표현
  // ===============================================
  if (erasScores.V !== undefined) {
    if (erasScores.V >= 3.5) {
      strength += 0.04 // 높은 탐험성 → 창의적
    } else if (erasScores.V <= 2.0) {
      strength -= 0.02 // 낮은 탐험성 → 보수적
    }
  }

  // ===============================================
  // 4️⃣ 회복력 (K) - 회복력이 높을수록 밝은 에너지
  // ===============================================
  if (erasScores.K !== undefined) {
    if (erasScores.K >= 3.5) {
      strength += 0.02 // 높은 회복력 → 활기
    }
  }

  // ===============================================
  // 보조 점수: 신경성 (N)
  // ===============================================
  if (erasScores.N !== undefined) {
    if (erasScores.N >= 3.5) {
      strength += 0.03 // 높은 신경성 → 약간 더 긴장감
    }
  }

  // ===============================================
  // 보조 점수: 외향성 (E)
  // ===============================================
  if (erasScores.E !== undefined) {
    if (erasScores.E >= 3.5) {
      strength += 0.02 // 외향적 → 더 역동적
    } else if (erasScores.E <= 2.5) {
      strength -= 0.02 // 내향적 → 차분
    }
  }

  // 범위 제한: 0.25 ~ 0.45 (얼굴 보존 최우선)
  const finalStrength = Math.min(0.45, Math.max(0.25, strength))

  console.log(`💪 변형 강도 계산:`, {
    base: 0.3,
    R: erasScores.R,
    S: erasScores.S,
    V: erasScores.V,
    K: erasScores.K,
    final: finalStrength
  })

  return finalStrength
}

/**
 * ERAS 기반 감정 분위기 프롬프트 생성
 * 
 * @param erasScores ERAS 점수 객체
 * @param typeCode ERAS 유형 코드 (예: 'SrKv')
 * @returns 영어 감정 분위기 설명 문장
 */
export function generateEmotionalAtmosphere(
  erasScores: ErasScores,
  typeCode: string
): string {
  const atmosphereParts: string[] = []

  // ===============================================
  // 1️⃣ 정서 반응성 (R) → 색상 톤과 조명
  // ===============================================
  if (erasScores.R !== undefined) {
    if (erasScores.R >= 3.5) {
      // 높은 반응성 → 강렬한 색감
      atmosphereParts.push('bathed in vibrant saturated colors with dramatic dynamic lighting')
    } else if (erasScores.R >= 2.5) {
      // 중간 반응성 → 균형잡힌 색감
      atmosphereParts.push('surrounded by balanced warm hues and natural lighting')
    } else {
      // 낮은 반응성 → 차분한 색감
      atmosphereParts.push('enveloped in soft muted tones with gentle ambient light')
    }
  }

  // ===============================================
  // 2️⃣ 정서 안정성 (S) → 배경 구도와 공간감
  // ===============================================
  if (erasScores.S !== undefined) {
    if (erasScores.S >= 3.5) {
      // 높은 안정성 → 정돈된 구도
      atmosphereParts.push('with balanced symmetrical composition and organized stable background')
    } else if (erasScores.S >= 2.5) {
      // 중간 안정성 → 자연스러운 구도
      atmosphereParts.push('with naturally flowing composition and organic background elements')
    } else {
      // 낮은 안정성 → 역동적 구도
      atmosphereParts.push('with dynamic asymmetrical composition and flowing energetic background')
    }
  }

  // ===============================================
  // 3️⃣ 회복력 (K) → 표정과 분위기
  // ===============================================
  if (erasScores.K !== undefined) {
    if (erasScores.K >= 3.5) {
      // 높은 회복력 → 밝고 긍정적
      atmosphereParts.push('displaying bright uplifting expression with radiant hopeful aura')
    } else if (erasScores.K >= 2.5) {
      // 중간 회복력 → 차분한 표정
      atmosphereParts.push('showing calm composed expression with steady peaceful presence')
    } else {
      // 낮은 회복력 → 내면적 표정
      atmosphereParts.push('revealing introspective contemplative expression with subtle emotional depth')
    }
  }

  // ===============================================
  // 4️⃣ 탐험성 (V) → 에너지와 빛의 질감
  // ===============================================
  if (erasScores.V !== undefined) {
    if (erasScores.V >= 3.5) {
      // 높은 탐험성 → 창의적 에너지
      atmosphereParts.push('radiating with creative adventurous energy and exploratory luminous glow')
    } else if (erasScores.V >= 2.5) {
      // 중간 탐험성 → 균형잡힌 에너지
      atmosphereParts.push('emanating balanced curious energy with gentle exploratory light')
    } else {
      // 낮은 탐험성 → 안정적 에너지
      atmosphereParts.push('grounded in familiar stable energy with consistent calm illumination')
    }
  }

  // ===============================================
  // 보조: 외향성 (E) → 추가 분위기
  // ===============================================
  if (erasScores.E !== undefined) {
    if (erasScores.E >= 3.5) {
      atmosphereParts.push('with outward-facing expressive presence')
    } else if (erasScores.E <= 2.5) {
      atmosphereParts.push('with inward-focused reflective presence')
    }
  }

  const atmosphereDesc = atmosphereParts.join(', ')

  console.log(`🎨 감정 분위기:`, {
    typeCode,
    R: erasScores.R,
    S: erasScores.S,
    K: erasScores.K,
    V: erasScores.V,
    atmosphere: atmosphereDesc.substring(0, 100) + '...'
  })

  return atmosphereDesc
}

/**
 * ERAS 유형별 심볼과 객체 추천
 */
export function getTypeSymbols(typeCode: string): {
  objects: string
  symbolism: string
  pose: string
} {
  // 기본값
  const defaultSymbols = {
    objects: 'book, notebook, pen',
    symbolism: 'reflection and self-discovery',
    pose: 'standing in natural light with calm presence'
  }

  // 유형별 맞춤 심볼 (추후 확장 가능)
  const typeSymbols: Record<string, typeof defaultSymbols> = {
    'SrKv': {
      objects: 'stone, tree, mountain',
      symbolism: 'stability and grounded strength',
      pose: 'standing steady like a calm rock in flowing water'
    },
    'SRKV': {
      objects: 'compass, map, lantern',
      symbolism: 'confident exploration and leadership',
      pose: 'looking forward with adventurous yet composed stance'
    },
    'sRKV': {
      objects: 'palette, canvas, musical instrument',
      symbolism: 'creative expression and dynamic energy',
      pose: 'engaged in creative action with expressive movement'
    },
    'sRkv': {
      objects: 'wave, water, cloud',
      symbolism: 'emotional sensitivity and fluidity',
      pose: 'flowing like water with graceful emotional presence'
    }
  }

  return typeSymbols[typeCode] || defaultSymbols
}

/**
 * 연령대와 직업에 맞는 복장 설명
 */
export function getClothingDescription(age?: string, occupation?: string): string {
  const ageClothing: string[] = []
  const occupationClothing: string[] = []

  // 연령대별 복장
  if (age) {
    if (age.includes('10대') || age.includes('teen')) {
      ageClothing.push('school uniform or neat casual wear suitable for teenagers')
    } else if (age.includes('20대') || age.includes('20s')) {
      ageClothing.push('modern casual or business casual attire for young adults')
    } else if (age.includes('30대') || age.includes('30s')) {
      ageClothing.push('professional business casual or smart casual clothing')
    } else if (age.includes('40대') || age.includes('40s') || age.includes('50대') || age.includes('이상')) {
      ageClothing.push('refined professional or elegant casual attire')
    }
  }

  // 직업별 복장
  if (occupation) {
    const occLower = occupation.toLowerCase()
    
    if (occLower.includes('학생') || occLower.includes('student')) {
      occupationClothing.push('student-appropriate clothing, school uniform or casual academic wear')
    } else if (occLower.includes('직장인') || occLower.includes('회사원') || occLower.includes('사무') || occLower.includes('office') || occLower.includes('직장')) {
      occupationClothing.push('professional business attire, office-appropriate clothing')
    } else if (occLower.includes('자영업자') || occLower.includes('프리랜서') || occLower.includes('freelance') || occLower.includes('자영업')) {
      occupationClothing.push('versatile professional-casual clothing')
    } else if (occLower.includes('무직') || occLower.includes('unemployed') || occLower.includes('jobless')) {
      occupationClothing.push('casual comfortable everyday clothing')
    } else if (occLower.includes('기타') || occLower.includes('other') || occLower.includes('etc')) {
      occupationClothing.push('casual comfortable clothing')
    } else if (occLower.includes('의사') || occLower.includes('의료') || occLower.includes('doctor') || occLower.includes('medical')) {
      occupationClothing.push('professional medical attire or clean professional clothing')
    } else if (occLower.includes('교사') || occLower.includes('선생') || occLower.includes('teacher') || occLower.includes('educator')) {
      occupationClothing.push('professional yet approachable attire suitable for educators')
    } else if (occLower.includes('예술') || occLower.includes('디자인') || occLower.includes('art') || occLower.includes('design') || occLower.includes('creative')) {
      occupationClothing.push('creative and expressive clothing, artistic style')
    } else if (occLower.includes('엔지니어') || occLower.includes('개발') || occLower.includes('engineer') || occLower.includes('developer') || occLower.includes('프로그래머')) {
      occupationClothing.push('casual tech professional attire, comfortable yet presentable')
    } else if (occLower.includes('요리') || occLower.includes('셰프') || occLower.includes('chef') || occLower.includes('cook')) {
      occupationClothing.push('professional culinary attire or clean kitchen-appropriate clothing')
    } else if (occLower.includes('운동') || occLower.includes('선수') || occLower.includes('athlete') || occLower.includes('coach')) {
      occupationClothing.push('athletic wear or sporty casual clothing')
    } else {
      // 일반적인 직업의 경우
      occupationClothing.push(`professional attire appropriate for ${occupation}`)
    }
  }

  // 연령과 직업 정보 결합
  const clothingParts: string[] = []
  if (occupationClothing.length > 0) {
    clothingParts.push(occupationClothing[0])
  }
  if (ageClothing.length > 0 && !occupationClothing.length) {
    clothingParts.push(ageClothing[0])
  }

  return clothingParts.length > 0 
    ? clothingParts.join(', ')
    : 'casual comfortable clothing'
}

