// 섹션별 배경 이미지 변수 (UI_0119 디자인 기반)
// Transform 기반 자연스러운 전환을 위한 CSS 변수 값

export interface SectionBackgroundVars {
  w: number  // width (px)
  h: number  // height (px)
  x: number  // translateX (px) - left 값 그대로 사용
  y: number  // translateY (px) - top 값 그대로 사용
  r: number  // rotate (deg)
  s: number  // scale
  blur?: number  // filter blur (px)
}

export const sectionBackgroundVars: SectionBackgroundVars[] = [
  // Section 1 (UI_1)
  {
    w: 486,
    h: 867,
    x: -44,
    y: -8,
    r: 0,
    s: 1,
  },
  // Section 2 (UI_2)
  {
    w: 606,
    h: 1080,
    x: -110.83,
    y: -116.7,
    r: 0.51,
    s: 1,
  },
  // Section 3 (UI_3)
  {
    w: 773.51,
    h: 1378.72,
    x: -188.97,
    y: -322.76,
    r: -0.85,
    s: 1,
  },
  // Section 4 (UI_4)
  {
    w: 998.31,
    h: 1779.41,
    x: -334.14,
    y: -630.4,
    r: 2.1,
    s: 1,
  },
  // Section 5 (UI_5)
  {
    w: 1194.93,
    h: 2129.87,
    x: -445.62,
    y: -820.25,
    r: -1.92,
    s: 1,
    blur: 0.5,
  },
  // Section 6 (UI_6)
  {
    w: 1194.93,
    h: 2129.87,
    x: -448,
    y: -361,
    r: -1.92,
    s: 1,
    blur: 0.5,
  },
  // Section 7 (UI_7)
  {
    w: 841.06,
    h: 1499.13,
    x: -157,
    y: -76,
    r: -1.92,
    s: 1,
    blur: 0.5,
  },
]
