프로젝트 맥락:
- ERAS(Emotional Regulation & Adaptation System) 검사 결과 리포트 페이지
- 결과는 점수 나열이 아니라 “정서 작동 방식의 시각화”가 목적
- 타로 카드/아르카나 느낌의 UI를 사용하되, 미신·점술 표현은 금지
- 정보는 해석 중심, 비진단적 톤 유지

기술 스택:
- Next.js 14 App Router (동적 라우팅 사용)
- React 18 + TypeScript
- Tailwind CSS + globals.css 커스텀 스타일
- Framer Motion (현재 리포트 페이지에서는 미사용, 필요 시 확장 가능)
- Zustand (JourneyThemeContext와 연동)

디자인 목표:
1. 결과 리포트는 유형별 그라데이션 배경 위에 글래스모피즘 카드 형태로 표현된다.
2. 두 가지 렌더링 모드를 지원한다:
   - 상세 리포트 모드: 긴 스크롤 형태의 텍스트 중심 리포트 (detailedReports 사용)
   - 카드 스택 모드: 화면 단위 카드 스냅 스크롤 (reportCards 사용)
3. 각 카드는 ERAS 결과의 하위 해석 축을 상징한다.
   (예: 감정 처리 과정, 대인관계 패턴, 회복 방식 등)
4. 타로 카드 느낌의 글래스모피즘 스타일 적용 (골드 프레임 대신 반투명 글래스 + 그림자)

구현 규칙:
- 결과 페이지는 동적 라우팅 `/report/[id]`로 구성되며, 결과 ID를 기반으로 데이터를 가져온다.
- 배경은 유형별 그라데이션(typeGradients)을 사용한다 (네이비/딥블루/보라 계열).
- 카드에는 글래스모피즘 스타일(glass-panel 클래스)을 적용한다.
- 스크롤 기반 인터랙션: 카드 스택 모드에서는 snap-scroll을 사용한다.
- 결과 텍스트는 data 파일(reportCards.ts, detailedReports.ts)에서 불러온다.
- 상세 리포트는 사용자 입력 변수({사용자선택상황}, {{사용자 감정 단어}})를 동적으로 치환한다.

금지 사항:
- 점수 그래프 위주의 리포트
- 의료·진단 표현
- 카드 DOM을 무한 생성하는 구조
- left/top 기반 애니메이션 (transform 기반 권장)

구현 특징:
- 반응형 디자인: 모바일 우선, 데스크톱에서 추가 네비게이션 제공
- 접근성: 스크롤 힌트, 진행 표시, 키보드 네비게이션 지원
- 성능 최적화: 스냅 스크롤, 부드러운 전환, 이미지 최적화

✅ 실제 구현 구조
📁 파일 구조 (현재 구현)
src/
├─ app/
│  └─ report/
│     └─ [id]/
│        └─ page.tsx              # 동적 라우팅 리포트 페이지
│
├─ data/
│  ├─ reportCards.ts              # 카드 스택 모드 데이터
│  └─ detailedReports.ts          # 상세 리포트 모드 데이터
│
└─ app/
   └─ globals.css                 # 리포트 스타일 (glass-panel, report-card 등)

📄 app/report/[id]/page.tsx (핵심 구조)
- 동적 라우팅으로 결과 ID를 받아 API에서 데이터를 가져온다
- `detailedReport`가 있으면 상세 리포트 모드로 렌더링
- 없으면 `reportCards` 기반 카드 스택 모드로 렌더링
- 유형별 그라데이션 배경 적용
- 스냅 스크롤 또는 일반 스크롤 지원

📄 데이터 구조

1. reportCards.ts (카드 스택 모드)
```typescript
export interface ReportCard {
  id: string
  type: 'intro' | 'moment' | 'signal' | 'routine' | 'relationship'
  title: string
  content: string
  keywords?: string
  signals?: string[]
  routineSteps?: string[]
  routinePoint?: string
  dialogueExamples?: string[]
  finalMessage?: string
}

export const reportCards: Record<string, ReportCard[]>
```

2. detailedReports.ts (상세 리포트 모드)
```typescript
export interface DetailedReport {
  typeCode: string
  typeName: string
  typeTitle: string
  welcomeMessage: string
  sections: {
    title: string
    paragraphs: string[]
  }[]
  compatibility?: string
  systemMessage?: string
  journeyMessage?: string
  nextStageMessage?: string
}

// 변수 치환 함수: replaceReportVariables()
// {사용자선택상황}, {{사용자 감정 단어}} 동적 치환
```

📄 스타일링 (globals.css)

1. 글래스모피즘 카드
```css
.glass-panel {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px);
  border-radius: 33px;
}
```

2. 리포트 카드 컨테이너
```css
.report-card {
  position: relative;
  width: 393px;
  height: 852px;
  overflow: hidden;
  background: [유형별 그라데이션];
}
```

3. 타이포그래피
```css
.t-title {
  font-weight: 700;
  font-size: 26px;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0,0,0,.18);
}

.t-body {
  font-weight: 400;
  font-size: 17px;
  color: rgba(255,255,255,.90);
  line-height: 26px;
}
```

4. 리포트 헤더 & 진행 표시
```css
.report-header {
  position: absolute;
  top: 24px;
  left: 24px;
  right: 24px;
  display: flex;
  justify-content: space-between;
}

.report-pill {
  /* ERAS 리포트 · 타입코드 표시 */
}

.report-dots {
  /* 진행 상태 점 표시 */
}
```

📄 주요 기능

1. 상세 리포트 모드 (detailedReport)
- 긴 스크롤 형태
- 사용자 입력 변수 동적 치환
- 섹션별 구조화된 콘텐츠
- 호환성, 시스템 메시지, 여정 메시지 포함

2. 카드 스택 모드 (reportCards)
- 화면 단위 카드 (snap-scroll)
- 각 카드는 하나의 해석 축
- 스크롤 힌트 및 진행 표시
- 데스크톱 네비게이션 버튼

3. 공통 기능
- 로딩 상태 처리
- 에러 처리
- 결과 ID 검증
- JourneyThemeContext 연동
- localStorage 기반 이미지 및 감정 설문 데이터 연동

📄 구현 예시 코드 (참고)

```typescript
// app/report/[id]/page.tsx의 핵심 로직

// 1. 데이터 가져오기
const response = await fetch(`/api/result/${params.id}`)
const data = await response.json()

// 2. 리포트 모드 결정
const detailedReport = getDetailedReport(result.erasType)
const cards = reportCards[result.erasType] || []

// 3. 유형별 그라데이션
const gradient = typeGradients[result.erasType] || typeGradients['SRKV']

// 4. 상세 리포트 모드 렌더링 (긴 스크롤)
if (detailedReport) {
  return (
    <main className="relative min-h-screen overflow-y-auto">
      <div style={{ background: gradient }}>
        {/* Welcome Message */}
        <div className="glass-panel">
          {replaceReportVariables(
            detailedReport.welcomeMessage,
            userSelectedSituation,
            userEmotionWord
          )}
        </div>
        {/* Sections */}
        {detailedReport.sections.map((section, index) => (
          <div className="glass-panel" key={index}>
            <h2 className="t-title">{section.title}</h2>
            {section.paragraphs.map((p, i) => (
              <p className="t-body" key={i}>{p}</p>
            ))}
          </div>
        ))}
      </div>
    </main>
  )
}

// 5. 카드 스택 모드 렌더링 (스냅 스크롤)
return (
  <main className="relative w-screen h-screen overflow-hidden">
    <div
      className="flex flex-col h-full snap-y snap-mandatory overflow-y-auto"
      style={{ background: gradient }}
    >
      {cards.map((card, index) => (
        <section
          key={card.id}
          className="report-card has-grain flex-shrink-0 w-screen h-screen snap-center"
        >
          <div className="report-header">
            <div className="report-pill">ERAS 리포트 · {result.erasType}</div>
            <div className="report-dots">
              {cards.map((_, i) => (
                <span key={i} className={`report-dot ${i === index ? 'is-active' : ''}`} />
              ))}
            </div>
          </div>
          <div className="glass-panel">
            <h2 className="t-title">{card.title}</h2>
            <div className="t-body">{card.content}</div>
          </div>
        </section>
      ))}
    </div>
  </main>
)
```

📝 참고사항

1. 데이터 우선순위
- `detailedReport`가 있으면 상세 리포트 모드 우선 사용
- 없으면 `reportCards` 기반 카드 스택 모드 사용
- 둘 다 없으면 "데이터 준비 중" 메시지 표시

2. 사용자 입력 변수 치환
- `{사용자선택상황}`: 감정 설문에서 선택한 상황 번호를 텍스트로 치환
- `{{사용자 감정 단어}}`: 사용자가 입력한 감정 단어로 치환
- `replaceReportVariables()` 함수로 일괄 처리

3. 스타일 클래스 사용 가이드
- `glass-panel`: 글래스모피즘 효과가 필요한 모든 컨테이너
- `t-title`: 제목 텍스트 (중앙 정렬, 흰색)
- `t-body`: 본문 텍스트 (중앙 정렬, 반투명 흰색)
- `report-card`: 카드 스택 모드의 각 화면 루트
- `report-header`, `report-pill`, `report-dots`: 헤더 영역

4. 반응형 고려사항
- 모바일: 스와이프/스크롤 기반 네비게이션
- 데스크톱: 좌우 화살표 버튼 추가 제공
- 터치 최적화: `touch-pan-y` 클래스로 세로 스크롤만 허용

5. 확장 가능성
- 향후 Framer Motion을 활용한 카드 전환 애니메이션 추가 가능
- 카드 팬 레이아웃이 필요하면 별도 컴포넌트로 구현 가능
- 섹션별 이미지나 아이콘 추가 가능