/**
 * ERAS 16유형별 레퍼런스 이미지 경로
 * nano-banana/edit 모델 사용 시 스타일 레퍼런스로 활용
 * 
 * 각 유형별로 남성/여성 레퍼런스 이미지 4개씩 준비
 * 이미지는 Supabase Storage의 /references 버킷에 업로드 필요
 */

export interface ErasReferenceConfig {
  typeCode: string
  typeName: string
  description: string
  reference_images: string[]  // 남성용 레퍼런스 이미지 경로 (4개)
  reference_images_female: string[]  // 여성용 레퍼런스 이미지 경로 (4개)
  styleKeywords: string[]  // 스타일 키워드
}

export const ERAS_REFERENCES: Record<string, ErasReferenceConfig> = {
  // ==========================================
  // 안정형 (S+) 그룹
  // ==========================================
  'SrKv': {
    typeCode: 'SrKv',
    typeName: '고요한 바위',
    description: '안정적이고 차분한 기질, 꾸준한 회복력',
    reference_images: [
      '/storage/references/SrKv_m1.png',
      '/storage/references/SrKv_m2.png',
      '/storage/references/SrKv_m3.png',
      '/storage/references/SrKv_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SrKv_f1.png',
      '/storage/references/SrKv_f2.png',
      '/storage/references/SrKv_f3.png',
      '/storage/references/SrKv_f4.png'
    ],
    styleKeywords: ['calm', 'steady', 'grounded', 'peaceful', 'earth-tones']
  },
  
  'SrKV': {
    typeCode: 'SrKV',
    typeName: '느긋한 탐험가',
    description: '안정된 기반 위의 점진적 확장',
    reference_images: [
      '/storage/references/SrKV_m1.png',
      '/storage/references/SrKV_m2.png',
      '/storage/references/SrKV_m3.png',
      '/storage/references/SrKV_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SrKV_f1.png',
      '/storage/references/SrKV_f2.png',
      '/storage/references/SrKV_f3.png',
      '/storage/references/SrKV_f4.png'
    ],
    styleKeywords: ['balanced', 'curious', 'warm', 'expanding', 'natural']
  },
  
  'SrKx': {
    typeCode: 'SrKx',
    typeName: '균형 잡힌 정원사',
    description: '지속적 균형과 안정된 성장',
    reference_images: [
      '/storage/references/SrKx_m1.png',
      '/storage/references/SrKx_m2.png',
      '/storage/references/SrKx_m3.png',
      '/storage/references/SrKx_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SrKx_f1.png',
      '/storage/references/SrKx_f2.png',
      '/storage/references/SrKx_f3.png',
      '/storage/references/SrKx_f4.png'
    ],
    styleKeywords: ['harmonious', 'gentle', 'nurturing', 'green', 'serene']
  },
  
  'SRkv': {
    typeCode: 'SRkv',
    typeName: '민감한 수호자',
    description: '안정성 위에 반응성이 활성화',
    reference_images: [
      '/storage/references/SRkv_m1.png',
      '/storage/references/SRkv_m2.png',
      '/storage/references/SRkv_m3.png',
      '/storage/references/SRkv_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SRkv_f1.png',
      '/storage/references/SRkv_f2.png',
      '/storage/references/SRkv_f3.png',
      '/storage/references/SRkv_f4.png'
    ],
    styleKeywords: ['attentive', 'protective', 'soft', 'watchful', 'pastel']
  },
  
  'SRKV': {
    typeCode: 'SRKV',
    typeName: '강인한 예술가',
    description: '안정성, 반응성, 회복력, 탐험성 모두 활성화',
    reference_images: [
      '/storage/references/SRKV_m1.png',
      '/storage/references/SRKV_m2.png',
      '/storage/references/SRKV_m3.png',
      '/storage/references/SRKV_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SRKV_f1.png',
      '/storage/references/SRKV_f2.png',
      '/storage/references/SRKV_f3.png',
      '/storage/references/SRKV_f4.png'
    ],
    styleKeywords: ['expressive', 'bold', 'creative', 'intense', 'vivid']
  },
  
  'SRKx': {
    typeCode: 'SRKx',
    typeName: '침착한 리더',
    description: '안정성, 반응성, 회복력이 활성화',
    reference_images: [
      '/storage/references/SRKx_m1.png',
      '/storage/references/SRKx_m2.png',
      '/storage/references/SRKx_m3.png',
      '/storage/references/SRKx_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SRKx_f1.png',
      '/storage/references/SRKx_f2.png',
      '/storage/references/SRKx_f3.png',
      '/storage/references/SRKx_f4.png'
    ],
    styleKeywords: ['composed', 'authoritative', 'steady', 'powerful', 'structured']
  },
  
  'SRkV': {
    typeCode: 'SRkV',
    typeName: '열정적 탐험가',
    description: '안정성, 반응성, 탐험성이 활성화',
    reference_images: [
      '/storage/references/SRkV_m1.png',
      '/storage/references/SRkV_m2.png',
      '/storage/references/SRkV_m3.png',
      '/storage/references/SRkV_m4.png'
    ],
    reference_images_female: [
      '/storage/references/SRkV_f1.png',
      '/storage/references/SRkV_f2.png',
      '/storage/references/SRkV_f3.png',
      '/storage/references/SRkV_f4.png'
    ],
    styleKeywords: ['energetic', 'curious', 'bright', 'lively', 'warm-colors']
  },

  // ==========================================
  // 반응형 (S-) 그룹
  // ==========================================
  'srKv': {
    typeCode: 'srKv',
    typeName: '조용한 관찰자',
    description: '반응성이 낮고 회복력 중심',
    reference_images: [
      '/storage/references/srKv_m1.png',
      '/storage/references/srKv_m2.png',
      '/storage/references/srKv_m3.png',
      '/storage/references/srKv_m4.png'
    ],
    reference_images_female: [
      '/storage/references/srKv_f1.png',
      '/storage/references/srKv_f2.png',
      '/storage/references/srKv_f3.png',
      '/storage/references/srKv_f4.png'
    ],
    styleKeywords: ['contemplative', 'quiet', 'subtle', 'introspective', 'muted']
  },
  
  'srKV': {
    typeCode: 'srKV',
    typeName: '내면의 탐험가',
    description: '내면 회복력과 탐험성 활성화',
    reference_images: [
      '/storage/references/srKV_m1.png',
      '/storage/references/srKV_m2.png',
      '/storage/references/srKV_m3.png',
      '/storage/references/srKV_m4.png'
    ],
    reference_images_female: [
      '/storage/references/srKV_f1.png',
      '/storage/references/srKV_f2.png',
      '/storage/references/srKV_f3.png',
      '/storage/references/srKV_f4.png'
    ],
    styleKeywords: ['thoughtful', 'deep', 'mysterious', 'layered', 'cool-tones']
  },
  
  'srKx': {
    typeCode: 'srKx',
    typeName: '균형 잡힌 은둔자',
    description: '내면 균형과 회복 중심',
    reference_images: [
      '/storage/references/srKx_m1.png',
      '/storage/references/srKx_m2.png',
      '/storage/references/srKx_m3.png',
      '/storage/references/srKx_m4.png'
    ],
    reference_images_female: [
      '/storage/references/srKx_f1.png',
      '/storage/references/srKx_f2.png',
      '/storage/references/srKx_f3.png',
      '/storage/references/srKx_f4.png'
    ],
    styleKeywords: ['peaceful', 'withdrawn', 'meditative', 'soft-focus', 'neutral']
  },
  
  'sRKv': {
    typeCode: 'sRKv',
    typeName: '민감한 회복자',
    description: '반응성과 회복력이 활성화',
    reference_images: [
      '/storage/references/sRKv_m1.png',
      '/storage/references/sRKv_m2.png',
      '/storage/references/sRKv_m3.png',
      '/storage/references/sRKv_m4.png'
    ],
    reference_images_female: [
      '/storage/references/sRKv_f1.png',
      '/storage/references/sRKv_f2.png',
      '/storage/references/sRKv_f3.png',
      '/storage/references/sRKv_f4.png'
    ],
    styleKeywords: ['sensitive', 'resilient', 'healing', 'gentle-light', 'warm']
  },
  
  'sRKV': {
    typeCode: 'sRKV',
    typeName: '역동적 창조자',
    description: '반응성, 회복력, 탐험성 모두 활성화',
    reference_images: [
      '/storage/references/sRKV_m1.png',
      '/storage/references/sRKV_m2.png',
      '/storage/references/sRKV_m3.png',
      '/storage/references/sRKV_m4.png'
    ],
    reference_images_female: [
      '/storage/references/sRKV_f1.png',
      '/storage/references/sRKV_f2.png',
      '/storage/references/sRKV_f3.png',
      '/storage/references/sRKV_f4.png'
    ],
    styleKeywords: ['dynamic', 'creative', 'expressive', 'colorful', 'flowing']
  },
  
  'sRKx': {
    typeCode: 'sRKx',
    typeName: '강인한 공감자',
    description: '반응성과 회복력 중심',
    reference_images: [
      '/storage/references/sRKx_m1.png',
      '/storage/references/sRKx_m2.png',
      '/storage/references/sRKx_m3.png',
      '/storage/references/sRKx_m4.png'
    ],
    reference_images_female: [
      '/storage/references/sRKx_f1.png',
      '/storage/references/sRKx_f2.png',
      '/storage/references/sRKx_f3.png',
      '/storage/references/sRKx_f4.png'
    ],
    styleKeywords: ['empathetic', 'strong', 'connected', 'radiant', 'golden']
  },
  
  'sRkV': {
    typeCode: 'sRkV',
    typeName: '불안정한 탐험가',
    description: '반응성과 탐험성 활성화',
    reference_images: [
      '/storage/references/sRkV_m1.png',
      '/storage/references/sRkV_m2.png',
      '/storage/references/sRkV_m3.png',
      '/storage/references/sRkV_m4.png'
    ],
    reference_images_female: [
      '/storage/references/sRkV_f1.png',
      '/storage/references/sRkV_f2.png',
      '/storage/references/sRkV_f3.png',
      '/storage/references/sRkV_f4.png'
    ],
    styleKeywords: ['volatile', 'adventurous', 'unpredictable', 'vibrant', 'contrasting']
  },
  
  'sRkv': {
    typeCode: 'sRkv',
    typeName: '민감한 파도',
    description: '높은 반응성, 낮은 회복력',
    reference_images: [
      '/storage/references/sRkv_m1.png',
      '/storage/references/sRkv_m2.png',
      '/storage/references/sRkv_m3.png',
      '/storage/references/sRkv_m4.png'
    ],
    reference_images_female: [
      '/storage/references/sRkv_f1.png',
      '/storage/references/sRkv_f2.png',
      '/storage/references/sRkv_f3.png',
      '/storage/references/sRkv_f4.png'
    ],
    styleKeywords: ['turbulent', 'emotional', 'intense', 'dramatic', 'deep-colors']
  }
}

/**
 * ERAS 타입 코드를 HHHH/LLLL 형식으로 변환
 * 대문자 = High (H), 소문자 = Low (L)
 * 예: SRKV → HHHH, srkv → LLLL, SRkv → HHLL
 */
export function convertErasTypeToCode(erasType: string): string {
  if (!erasType || erasType.length !== 4) {
    console.warn(`⚠️  Invalid erasType format: ${erasType}`)
    return erasType
  }

  return erasType
    .split('')
    .map(char => {
      // 대문자는 H, 소문자는 L
      return char === char.toUpperCase() ? 'H' : 'L'
    })
    .join('')
}

/**
 * 레퍼런스 경로를 전체 URL로 변환
 * Supabase Storage Public URL 형태로 변환
 * 경로에서 타입 코드를 HHHH/LLLL 형식으로 변환하여 사용
 */
function convertToFullUrl(path: string, typeCode?: string): string {
  // 이미 전체 URL인 경우 그대로 반환
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  // Supabase URL 가져오기
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  
  if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    console.warn('⚠️  Supabase URL not configured, using placeholder')
    return `https://placeholder.com${path}`
  }

  // 타입 코드를 HHHH/LLLL 형식으로 변환
  // typeCode 파라미터가 있으면 사용, 없으면 경로에서 추출
  let codeFormat: string
  
  if (typeCode) {
    // typeCode 파라미터가 제공된 경우 직접 변환
    codeFormat = convertErasTypeToCode(typeCode)
  } else {
    // 경로에서 타입 코드 추출 (예: /storage/references/SRkv_m1.png → SRkv)
    const pathMatch = path.match(/([A-Za-z]{4})_[mf]\d+\.png/)
    const extractedTypeCode = pathMatch ? pathMatch[1] : null
    
    if (!extractedTypeCode) {
      console.warn(`⚠️  Could not extract type code from path: ${path}`)
      const cleanPath = path.replace('/storage/references/', '')
      return `${supabaseUrl}/storage/v1/object/public/references/${cleanPath}`
    }
    
    codeFormat = convertErasTypeToCode(extractedTypeCode)
  }
  
  // 경로에서 타입 코드 부분을 변환된 코드로 교체
  // 예: /storage/references/SRkv_m1.png → /storage/references/HHLL_m1.png
  const fileName = path.split('/').pop() || ''
  const fileNameParts = fileName.split('_')
  if (fileNameParts.length >= 2) {
    const newFileName = `${codeFormat}_${fileNameParts.slice(1).join('_')}`
    return `${supabaseUrl}/storage/v1/object/public/references/${newFileName}`
  }

  // 폴백: 기존 방식
  const cleanPath = path.replace('/storage/references/', '')
  return `${supabaseUrl}/storage/v1/object/public/references/${cleanPath}`
}

/**
 * HHHH/LLLL 형식 코드를 원래 ERAS 타입 형식으로 역변환
 * 예: HHHH → SRKV, HHLL → SRkv, LLLL → srkv
 */
export function convertCodeToErasType(codeFormat: string): string {
  if (!codeFormat || codeFormat.length !== 4) {
    return codeFormat
  }

  // S, R, K, V 순서로 변환
  const positions = ['S', 'R', 'K', 'V']
  const result: string[] = []
  
  codeFormat.split('').forEach((char, index) => {
    if (char === 'H') {
      result.push(positions[index]) // 대문자
    } else if (char === 'L') {
      result.push(positions[index].toLowerCase()) // 소문자
    } else {
      result.push(positions[index]) // 기본값
    }
  })
  
  return result.join('')
}

/**
 * 유형 코드로 레퍼런스 설정 가져오기
 * HHHH/LLLL 형식이 들어오면 원래 형식으로 변환 시도
 */
export function getErasReferences(typeCode: string): ErasReferenceConfig | null {
  // 먼저 직접 매칭 시도 (원래 형식인 경우)
  if (ERAS_REFERENCES[typeCode]) {
    return ERAS_REFERENCES[typeCode]
  }
  
  // HHHH/LLLL 형식인지 확인 (모두 H 또는 L로만 구성)
  if (/^[HL]{4}$/.test(typeCode)) {
    console.log(`🔄 HHHH/LLLL 형식 감지: ${typeCode}, 원래 형식으로 변환 시도...`)
    const originalType = convertCodeToErasType(typeCode)
    console.log(`  → 변환된 형식: ${originalType}`)
    
    if (ERAS_REFERENCES[originalType]) {
      console.log(`✅ 변환 성공: ${typeCode} → ${originalType}`)
      return ERAS_REFERENCES[originalType]
    } else {
      console.warn(`⚠️  변환된 형식 ${originalType}도 ERAS_REFERENCES에 없습니다.`)
    }
  }
  
  return null
}

/**
 * 성별과 유형에 맞는 레퍼런스 이미지 랜덤 선택 (1개)
 * 전체 URL로 반환
 */
export function selectRandomReferences(
  typeCode: string,
  gender?: string
): string[] {
  const config = getErasReferences(typeCode)
  if (!config) {
    console.warn(`⚠️  No reference config found for type: ${typeCode}`)
    return []
  }

  const isFemale = gender === '여성' || gender === '여' || gender === 'female' || gender?.toLowerCase() === 'female'
  const referenceKey = isFemale ? 'reference_images_female' : 'reference_images'
  const availableRefs = config[referenceKey]

  if (availableRefs.length === 0) {
    console.warn(`⚠️  No references available for ${typeCode} (${isFemale ? '여성' : '남성'})`)
    return []
  }

  // 1개 랜덤 선택 (균등한 확률 보장)
  const randomIndex = Math.floor(Math.random() * availableRefs.length)
  const selectedRef = availableRefs[randomIndex]

  // 전체 URL로 변환하여 반환 (타입 코드를 HHHH/LLLL 형식으로 변환)
  return [convertToFullUrl(selectedRef, typeCode)]
}

/**
 * 6개의 랜덤 레퍼런스 이미지 선택 (각각 다른 이미지)
 * 중복 허용하여 6개 선택 (4개 이미지 풀에서)
 */
export function selectMultipleRandomReferences(
  typeCode: string,
  gender?: string,
  count: number = 6
): string[] {
  const config = getErasReferences(typeCode)
  if (!config) {
    console.warn(`⚠️  No reference config found for type: ${typeCode}`)
    return []
  }

  const isFemale = gender === '여성' || gender === '여' || gender === 'female' || gender?.toLowerCase() === 'female'
  const referenceKey = isFemale ? 'reference_images_female' : 'reference_images'
  const availableRefs = config[referenceKey]

  if (availableRefs.length === 0) {
    console.warn(`⚠️  No references available for ${typeCode}`)
    return []
  }

  // 6개 선택 (4개 풀에서 랜덤 선택, 중복 가능)
  const selectedRefs: string[] = []
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * availableRefs.length)
    selectedRefs.push(convertToFullUrl(availableRefs[randomIndex], typeCode))
  }

  console.log(`📸 ${count}개 레퍼런스 선택 완료 (${typeCode}, ${isFemale ? '여성' : '남성'})`)

  return selectedRefs
}

