// 섹션별 배경 데이터 (CSS 기반)
export interface Star {
  size: number // 4 또는 12
  left: number // px (393px 기준)
  top: number // px (852px 기준)
  hasBorder?: boolean // border 있는지 여부
}

export interface Line {
  width: number // px
  left: number // px (393px 기준)
  top: number // px (852px 기준)
  borderWidth: number // 0.7 또는 0.8 또는 1
  transform: string // transform 값
  hasBlur?: boolean // blur 있는지 여부
}

export interface SectionBackgroundData {
  gradient: string
  stars: Star[]
  lines: Line[]
}

// 섹션 1 배경 데이터
export const section1Background: SectionBackgroundData = {
  gradient: 'linear-gradient(113.58deg, #100730 0%, #090517 100.86%)',
  stars: [
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 459 },
  ],
  lines: [
    { width: 93.62, left: 206, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 206, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 110.89, left: 192, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 192, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

// 섹션 2 배경 데이터
export const section2Background: SectionBackgroundData = {
  gradient: 'linear-gradient(113.58deg, #160B39 0%, #392F5C 100.86%)',
  stars: [
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 453 },
    { size: 12, left: 286, top: 490 },
    { size: 12, left: 186, top: 563 },
  ],
  lines: [
    { width: 93.62, left: 206, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 206, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 110.89, left: 192, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 192, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

// 섹션 3 배경 데이터 (Section 2와 동일)
export const section3Background: SectionBackgroundData = {
  gradient: 'linear-gradient(113.58deg, #271562 0%, #493B7A 100.86%)',
  stars: [
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 453 },
    { size: 12, left: 285, top: 490 },
    { size: 12, left: 185, top: 563 },
  ],
  lines: [
    { width: 93.62, left: 205, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

// 섹션 4 배경 데이터 (간단화 - 주요 요소만)
export const section4Background: SectionBackgroundData = {
  gradient: 'linear-gradient(113.58deg, #271562 0%, #493B7A 50.91%)',
  stars: [
    { size: 12, left: 225, top: 145 },
    { size: 12, left: 145, top: 117 },
    { size: 12, left: 317, top: 146, hasBorder: true },
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 453 },
    { size: 12, left: 285, top: 490 },
    { size: 12, left: 185, top: 563 },
  ],
  lines: [
    { width: 63.29, left: 192.36, top: 150.66, borderWidth: 0.7, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)' },
    { width: 67.31, left: 191.01, top: 149, borderWidth: 1, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)', hasBlur: true },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)' },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

// 섹션 5-7 배경 데이터 (간단화 - 주요 요소만)
export const section5Background: SectionBackgroundData = {
  gradient: 'linear-gradient(113.58deg, #3E2982 0%, #5D5087 50.91%, #656DB6 100.86%)',
  stars: [
    { size: 12, left: 225, top: 145 },
    { size: 12, left: 145, top: 117 },
    { size: 12, left: 317, top: 146, hasBorder: true },
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 453 },
    { size: 12, left: 285, top: 490 },
    { size: 12, left: 185, top: 563 },
  ],
  lines: [
    { width: 63.29, left: 192.36, top: 150.66, borderWidth: 0.7, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)' },
    { width: 67.31, left: 191.01, top: 149, borderWidth: 1, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)', hasBlur: true },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)' },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

export const section6Background: SectionBackgroundData = {
  gradient: 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  stars: [
    { size: 12, left: 225, top: 145 },
    { size: 12, left: 145, top: 117 },
    { size: 12, left: 317, top: 146, hasBorder: true },
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 453 },
    { size: 12, left: 285, top: 490 },
    { size: 12, left: 334, top: 592 },
    { size: 12, left: 63, top: 725 },
    { size: 12, left: 185, top: 563 },
    { size: 12, left: 69, top: 478 },
  ],
  lines: [
    { width: 63.29, left: 192.36, top: 150.66, borderWidth: 0.7, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)' },
    { width: 67.31, left: 191.01, top: 149, borderWidth: 1, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)', hasBlur: true },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)' },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 113.16, left: 291, top: 496, borderWidth: 0.8, transform: 'matrix(0.43, 0.9, -0.09, 1, 0, 0)', hasBlur: true },
    { width: 113.16, left: 291, top: 496, borderWidth: 0.7, transform: 'matrix(0.43, 0.9, -0.09, 1, 0, 0)' },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

export const section7Background: SectionBackgroundData = {
  gradient: 'linear-gradient(134.5deg, #3E2982 28.73%, #6C56B3 75.89%, #6367B0 101.4%)',
  stars: [
    { size: 12, left: 225, top: 145 },
    { size: 12, left: 145, top: 117 },
    { size: 12, left: 317, top: 146, hasBorder: true },
    { size: 4, left: 65, top: 42 },
    { size: 4, left: 137, top: 19 },
    { size: 4, left: 114, top: 58 },
    { size: 12, left: 200, top: 453 },
    { size: 12, left: 285, top: 490 },
    { size: 12, left: 334, top: 592 },
    { size: 12, left: 63, top: 725 },
    { size: 12, left: 185, top: 563 },
    { size: 12, left: 69, top: 478 },
  ],
  lines: [
    { width: 63.29, left: 192.36, top: 150.66, borderWidth: 0.7, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)' },
    { width: 67.31, left: 191.01, top: 149, borderWidth: 1, transform: 'matrix(-0.62, 0.78, 0.78, 0.62, 0, 0)', hasBlur: true },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)' },
    { width: 93.62, left: 231, top: 151, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.8, transform: 'rotate(23.28deg)', hasBlur: true },
    { width: 93.62, left: 205, top: 459, borderWidth: 0.7, transform: 'rotate(23.28deg)' },
    { width: 113.16, left: 291, top: 496, borderWidth: 0.8, transform: 'matrix(0.43, 0.9, -0.09, 1, 0, 0)', hasBlur: true },
    { width: 113.16, left: 291, top: 496, borderWidth: 0.7, transform: 'matrix(0.43, 0.9, -0.09, 1, 0, 0)' },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.8, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)', hasBlur: true },
    { width: 110.89, left: 191, top: 459, borderWidth: 0.7, transform: 'matrix(-0.13, 0.99, -0.98, -0.22, 0, 0)' },
  ],
}

export const sectionBackgrounds: SectionBackgroundData[] = [
  section1Background,
  section2Background,
  section3Background,
  section4Background,
  section5Background,
  section6Background,
  section7Background,
]

