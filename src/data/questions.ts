import { Question } from '@/types'

export const questions: Question[] = [
  // SECTION 1. 사람과 환경 속에서의 나의 에너지 (A1-A6) - 6문항
  { id: 'A1', text: '사람들과 함께 있을 때 에너지가 살아나는 편이다.', category: 'E', isReverse: false },
  { id: 'A4', text: '혼자 있는 시간보다 사람들과 어울리는 시간이 더 편하다.', category: 'E', isReverse: false },
  { id: 'A3', text: '활기찬 분위기에서 오히려 집중이 더 잘 된다.', category: 'E', isReverse: false },
  { id: 'A6', text: '여러 사람의 시선이 모이는 상황이 과도하게 부담스럽지 않다.', category: 'E', isReverse: false },
  { id: 'A2', text: '낯선 사람에게 먼저 말을 거는 것이 크게 어렵지 않다.', category: 'E', isReverse: false },
  { id: 'A5', text: '대화 중 내 생각이나 의견을 표현하는 데 주저함이 적다.', category: 'E', isReverse: false },

  // SECTION 2. 감정이 자극을 받는 순간의 반응 (B1-B10) - 10문항
  { id: 'B1', text: '사소한 자극에도 감정이 금방 움직이는 편이다.', category: 'ER', isReverse: false },
  { id: 'B2', text: '감정이 한번 올라가면 강하게 느껴진다.', category: 'ER', isReverse: false },
  { id: 'B10', text: '생각하기 전에 감정 반응이 먼저 튀어나오는 느낌이 들 때가 있다.', category: 'ER', isReverse: false },
  { id: 'B5', text: '감정 상태가 생각의 흐름에 쉽게 영향을 준다.', category: 'ER', isReverse: false },
  { id: 'B4', text: '기분 변화가 비교적 빠르게 나타나는 편이다.', category: 'ER', isReverse: false },
  { id: 'B7', text: '하루에도 감정 기복을 여러 번 경험한다.', category: 'ER', isReverse: false },
  { id: 'B8', text: '감정이 예고 없이 갑자기 바뀌는 느낌을 받을 때가 있다.', category: 'ER', isReverse: false },
  { id: 'B9', text: '그날의 감정 상태가 하루 전체 경험을 좌우하는 편이다.', category: 'ER', isReverse: false },
  { id: 'B3', text: '감정이 생기면 그 여운이 오래 남는다.', category: 'ER', isReverse: false },
  { id: 'B6', text: '감정에 따라 행동 선택이 달라지는 경우가 많다.', category: 'ER', isReverse: false },

  // SECTION 3. 감정이 머무르고 흔들리는 방식 (A19-A24) - 6문항
  { id: 'A19', text: '사소한 일에도 감정이 쉽게 흔들리는 편이다.', category: 'N', isReverse: false },
  { id: 'A20', text: '걱정이나 불안이 머릿속에서 쉽게 사라지지 않는다.', category: 'N', isReverse: false },
  { id: 'A21', text: '비판이나 부정적인 반응에 예민하게 반응한다.', category: 'N', isReverse: false },
  { id: 'A22', text: '예상치 못한 변화가 생기면 긴장되는 편이다.', category: 'N', isReverse: false },
  { id: 'A23', text: '감정의 기복이 비교적 잦다.', category: 'N', isReverse: false },
  { id: 'A24', text: '마음이 다시 편안해지기까지 시간이 걸리는 편이다.', category: 'N', isReverse: false },

  // SECTION 4. 다시 나의 균형을 찾아가는 길 (C1-C10) - 10문항
  { id: 'C1', text: '힘든 일이 있어도 비교적 빠르게 일상으로 돌아온다.', category: 'REC', isReverse: false },
  { id: 'C2', text: '스트레스를 받아도 해야 할 기능은 유지하는 편이다.', category: 'REC', isReverse: false },
  { id: 'C10', text: '감정이 흔들려도 결국에는 다시 균형을 찾을 수 있다고 느낀다.', category: 'REC', isReverse: false },
  { id: 'C6', text: '감정이 무너질 때 다시 균형을 찾는 나만의 방법이 있다.', category: 'REC', isReverse: false },
  { id: 'C3', text: '회복에 도움이 되는 사람이나 환경을 스스로 찾는 편이다.', category: 'REC', isReverse: false },
  { id: 'C4', text: '수면이나 생활 리듬이 감정 안정에 큰 영향을 준다.', category: 'REC', isReverse: false },
  { id: 'C5', text: '일상 루틴이 유지되면 마음도 함께 안정된다.', category: 'REC', isReverse: false },
  { id: 'C7', text: '혼자만의 시간이 회복에 도움이 된다.', category: 'REC', isReverse: false },
  { id: 'C8', text: '사람들과 연결되어있다는 느낌이 회복에 도움이 된다.', category: 'REC', isReverse: false },
  { id: 'C9', text: '회복을 위해 환경이나 일정을 조정하려는 편이다.', category: 'REC', isReverse: false },

  // SECTION 5. 일과 책임을 대하는 나의 기준 (A13-A18) - 6문항
  { id: 'A13', text: '해야 할 일을 미루지 않고 처리하려 한다.', category: 'C', isReverse: false },
  { id: 'A14', text: '계획을 세우고 그에 맞춰 움직이는 편이다.', category: 'C', isReverse: false },
  { id: 'A16', text: '행동하기 전에 장기적인 결과를 고려한다.', category: 'C', isReverse: false },
  { id: 'A15', text: '맡은 일은 끝까지 해내려는 편이다.', category: 'C', isReverse: false },
  { id: 'A17', text: '정해진 규칙이나 약속을 비교적 잘 지킨다.', category: 'C', isReverse: false },
  { id: 'A18', text: '일의 완성도와 마무리를 중요하게 여긴다.', category: 'C', isReverse: false },

  // SECTION 6. 관계 속에서의 나의 위치 (A7-A12) - 6문항
  { id: 'A7', text: '다른 사람의 입장을 고려하며 행동하려는 편이다.', category: 'A', isReverse: false },
  { id: 'A10', text: '누군가 어려움을 겪고 있으면 그냥 지나치기 어렵다.', category: 'A', isReverse: false },
  { id: 'A8', text: '갈등이 생겨도 관계를 해치지 않으려 노력한다.', category: 'A', isReverse: false },
  { id: 'A11', text: '다른 사람의 실수나 약점을 이해하려는 편이다.', category: 'A', isReverse: false },
  { id: 'A12', text: '경쟁에서 이기는 것보다 서로에게 이익이 되는 방향을 선호한다.', category: 'A', isReverse: false },
  { id: 'A9', text: '주변 사람들의 감정 변화에 비교적 민감하다.', category: 'A', isReverse: false },

  // SECTION 7. 변화와 새로움을 대하는 태도 (A25-A30) - 6문항
  { id: 'A25', text: '새로운 아이디어나 관점을 접하는 것이 즐겁다.', category: 'O', isReverse: false },
  { id: 'A28', text: '정답이 없는 질문에 대해 생각하는 것을 좋아한다.', category: 'O', isReverse: false },
  { id: 'A29', text: '기존의 방식이나 통념에 의문을 가져보는 편이다.', category: 'O', isReverse: false },
  { id: 'A27', text: '예술·철학·추상적인 주제에 흥미를 느낀다.', category: 'O', isReverse: false },
  { id: 'A26', text: '익숙한 방식보다는 새로운 시도를 해보고 싶다.', category: 'O', isReverse: false },
  { id: 'A30', text: '다양한 경험이 나를 성장시킨다고 느낀다.', category: 'O', isReverse: false },
]
