/**
 * ERAS 유형 코드 변환 유틸리티
 *
 * 기존 대소문자 코드 (SrKv) ↔ H/L 코드 (HLHL) 변환
 *
 * 규칙:
 * - 대문자 (S, R, K, V) → H (High)
 * - 소문자 (s, r, k, v) → L (Low)
 * - x → M (Medium)
 */

// 기존 코드 → H/L 코드 매핑
export const TYPE_CODE_MAP: Record<string, string> = {
  // 안정형 (S+)
  'SrKv': 'HLHL',
  'SrKV': 'HLHH',
  'SrKx': 'HLHM',
  'Srkv': 'HLLL',
  'SRKV': 'HHHH',
  'SRkv': 'HHLL',
  'SRKv': 'HHHL',
  'SRKx': 'HHHM',
  'SRkV': 'HHLH',
  // 반응형 (s-)
  'srKv': 'LLHL',
  'srKV': 'LLHH',
  'srKx': 'LLHM',
  'srkv': 'LLLL',
  'srkV': 'LLLH',
  'sRKv': 'LHHL',
  'sRKV': 'LHHH',
  'sRkv': 'LHLL',
  'sRkV': 'LHLH',
}

// H/L 코드 → 기존 코드 매핑 (역방향)
export const REVERSE_TYPE_CODE_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(TYPE_CODE_MAP).map(([old, newCode]) => [newCode, old])
)

// H/L 코드 → 유형명 매핑
export const TYPE_NAMES: Record<string, string> = {
  'HLHL': '고요한 바위',
  'HLHH': '느긋한 탐험가',
  'HLHM': '균형 잡힌 정원사',
  'HLLL': '버티는 들판',
  'HHHH': '활력의 불꽃',
  'HHLL': '과부하된 조타수',
  'HHHL': '즉각 반응형 조율자',
  'HHHM': '침착한 리더',
  'HHLH': '타오르다 남는 별',
  'LLHL': '숨 고르는 밤',
  'LLHH': '다시 걷는 사람',
  'LLHM': '다시 떠오르는 아침',
  'LLLL': '가라앉은 달',
  'LLLH': '흔들리는 촛불',
  'LHHL': '민감한 회복자',
  'LHHH': '번개 같은 회복자',
  'LHLL': '소용돌이 중심',
  'LHLH': '폭풍 속 항해자',
}

/**
 * 기존 대소문자 코드를 H/L 코드로 변환
 * @param oldCode 기존 코드 (예: 'SrKv')
 * @returns H/L 코드 (예: 'HLHL')
 */
export function toHLCode(oldCode: string): string {
  // 매핑에 있으면 반환
  if (TYPE_CODE_MAP[oldCode]) {
    return TYPE_CODE_MAP[oldCode]
  }

  // 없으면 직접 변환 시도
  let result = ''
  for (const char of oldCode) {
    if (char === 'S' || char === 'R' || char === 'K' || char === 'V') {
      result += 'H'
    } else if (char === 's' || char === 'r' || char === 'k' || char === 'v') {
      result += 'L'
    } else if (char === 'x') {
      result += 'M'
    }
  }
  return result || oldCode
}

/**
 * H/L 코드를 기존 대소문자 코드로 변환
 * @param hlCode H/L 코드 (예: 'HLHL')
 * @returns 기존 코드 (예: 'SrKv')
 */
export function fromHLCode(hlCode: string): string {
  return REVERSE_TYPE_CODE_MAP[hlCode] || hlCode
}

/**
 * H/L 코드로 유형명 가져오기
 * @param hlCode H/L 코드 (예: 'HLHL')
 * @returns 유형명 (예: '고요한 바위')
 */
export function getTypeName(hlCode: string): string {
  return TYPE_NAMES[hlCode] || hlCode
}

/**
 * 코드가 H/L 형식인지 확인
 */
export function isHLCode(code: string): boolean {
  return /^[HLM]{4}$/.test(code)
}

/**
 * 코드가 기존 대소문자 형식인지 확인
 */
export function isOldCode(code: string): boolean {
  return /^[SsRrKkVvx]{4}$/.test(code)
}

/**
 * 어떤 형식이든 H/L 코드로 정규화
 */
export function normalizeToHLCode(code: string): string {
  if (isHLCode(code)) {
    return code
  }
  return toHLCode(code)
}
