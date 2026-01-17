export interface SurveySection {
  id: number
  keyword: string
  message: string
  questionIds: string[]
}

export const surveySections: SurveySection[] = [
  {
    id: 1,
    keyword: '사람과 환경 속에서의 나의 에너지',
    message: `우리는 사람과 환경 속에서
각자 다른 방식으로 에너지를 사용합니다.
여기에선,
사람들과 함께 있을 때의 나의 상태를 떠올려 봅니다.
내가 사교적인지 아닌지를 판단하기보다,
사람과의 접촉이 '나에게 어떤 영향을 주는지' 에 집중해 보세요.`,
    questionIds: ['A1', 'A4', 'A3', 'A6', 'A2', 'A5'],
  },
  {
    id: 2,
    keyword: '감정이 자극을 받는 순간의 반응',
    message: `이제 '감정 자극을 받을 때의 나'를 떠올려 봅니다.
특정 사건을 떠올려도 좋고, 
평소 감정이 올라오는 순간을 생각해도 좋아요.`,
    questionIds: ['B1', 'B2', 'B10', 'B5', 'B4', 'B7', 'B8', 'B9', 'B3', 'B6'],
  },
  {
    id: 3,
    keyword: '감정이 머무르고 흔들리는 방식',
    message: `우리는 같은 자극을 받아도,
감정이 얼마나 오래 머무는지,
얼마나 쉽게 흔들리는지는 모두 다릅니다.
지금부터는,
나의 감정이 움직이는 경향을 생각해볼께요.`,
    questionIds: ['A19', 'A20', 'A21', 'A22', 'A23', 'A24'],
  },
  {
    id: 4,
    keyword: '다시 나의 균형을 찾아가는 길',
    message: `우리는 매순간 흔들립니다.
이렇게 감정의 움직임이 있다는 것은, 우리가 살아있다는 뜻이기도 하죠.
중요한 것은 흔들리지 않는 것이 아니라,
어떤 방식으로 다시 균형을 찾아가는지 입니다.
여기에선,
내 감정이 무너졌을 때 어떻게 되돌아왔는지, 그 길을 떠올려 봅니다.`,
    questionIds: ['C1', 'C2', 'C10', 'C6', 'C3', 'C4', 'C5', 'C7', 'C8', 'C9'],
  },
  {
    id: 5,
    keyword: '일과 책임을 대하는 나의 기준',
    message: `감정의 흐름은
우리가 일과 책임을 다루는 방식에도 영향을 줍니다.
여기에서는,
책임을 갖고 일했던 시간들을 떠올려 봅니다.`,
    questionIds: ['A13', 'A14', 'A16', 'A15', 'A17', 'A18'],
  },
  {
    id: 6,
    keyword: '관계 속에서의 나의 위치',
    message: `우리는 관계 속에서
비슷한 역할과 태도를 반복하려는 경향이 있습니다.
지금부터는,
타인과 함께 있을 때 내 모습을 CCTV영상 처럼 띄워볼게요.`,
    questionIds: ['A7', 'A10', 'A8', 'A11', 'A12', 'A9'],
  },
  {
    id: 7,
    keyword: '변화와 새로움을 대하는 태도',
    message: `감정시스템 탐험의 마지막으로,
나는 변화와 새로움을 어떻게 받아들이는 사람인지를 살펴봅니다.
내가 새로운 것 중 어디에, 어떻게 반응하는지 생각해 주세요.`,
    questionIds: ['A25', 'A28', 'A29', 'A27', 'A26', 'A30'],
  },
]

// 질문 ID를 섹션에 매핑
export function getSectionForQuestion(questionId: string): SurveySection | undefined {
  return surveySections.find(section => section.questionIds.includes(questionId))
}

// 페이지 번호를 섹션에 매핑 (10문항씩)
export function getSectionForPage(pageIndex: number): SurveySection {
  // 50문항을 5페이지로 나눔 (10문항씩)
  // 섹션은 7개이므로 일부 섹션이 여러 페이지에 걸쳐있을 수 있음
  const sectionIndex = Math.floor((pageIndex * 10) / 50 * 7)
  return surveySections[Math.min(sectionIndex, 6)]
}

// 진행률에 따른 섹션 번호 계산
export function getSectionByProgress(progress: number): number {
  // progress는 0-100
  const sectionIndex = Math.floor((progress / 100) * 7)
  return Math.min(sectionIndex, 6)
}

