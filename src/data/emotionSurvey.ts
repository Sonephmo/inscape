/**
 * 감정 설문 (Emotion Survey)
 * ERAS 결과와 함께 GPT 프롬프트 개인화에 사용
 * 4문항 객관식 + 1문항 주관식
 */

export interface EmotionQuestion {
  id: string
  type: 'multiple_choice' | 'open_ended'
  question: string
  options?: {
    value: string
    label: string
    emotionKeyword: string // GPT 프롬프트에 반영될 키워드
  }[]
}

export interface EmotionSurveyAnswers {
  currentMood: string          // 현재 감정 상태
  desiredFeeling: string       // 원하는 감정
  stressLevel: string          // 스트레스 수준
  energyState: string          // 에너지 상태
  personalMessage: string      // 주관식 메시지
  userEmotionWord?: string     // 최근 1~2주 안에, 내 감정이 가장 또렷하게 느껴졌던 순간이나 장면 (주관식)
  userSelectedSituation?: string // 요즘 마음의 에너지를 가장 많이 쓰고 있는 주제나 상황 (객관식 1-6번 선택)
}

export const emotionQuestions: EmotionQuestion[] = [
  {
    id: 'currentMood',
    type: 'multiple_choice',
    question: '지금 이 순간, 당신의 마음은 어떤가요?',
    options: [
      { value: 'calm', label: '고요하고 평화로워요', emotionKeyword: 'serene and peaceful expression' },
      { value: 'anxious', label: '조금 불안하고 긴장돼요', emotionKeyword: 'slightly tense but hopeful expression' },
      { value: 'excited', label: '설레고 기대돼요', emotionKeyword: 'excited and anticipating expression' },
      { value: 'tired', label: '지치고 피곤해요', emotionKeyword: 'weary but resilient expression' },
    ]
  },
  {
    id: 'desiredFeeling',
    type: 'multiple_choice',
    question: '오늘 하루가 끝날 때, 어떤 감정을 느끼고 싶나요?',
    options: [
      { value: 'peaceful', label: '평온함과 안정감', emotionKeyword: 'radiating inner peace and stability' },
      { value: 'confident', label: '자신감과 성취감', emotionKeyword: 'confident and accomplished aura' },
      { value: 'connected', label: '따뜻한 연결감', emotionKeyword: 'warm and connected presence' },
      { value: 'free', label: '자유롭고 가벼운 마음', emotionKeyword: 'free-spirited and light-hearted energy' },
    ]
  },
  {
    id: 'stressLevel',
    type: 'multiple_choice',
    question: '요즘 마음의 무게는 어느 정도인가요?',
    options: [
      { value: 'light', label: '가볍고 여유로워요', emotionKeyword: 'relaxed and unburdened demeanor' },
      { value: 'moderate', label: '적당히 바쁘지만 괜찮아요', emotionKeyword: 'balanced and grounded stance' },
      { value: 'heavy', label: '조금 무겁고 부담스러워요', emotionKeyword: 'carrying weight with quiet strength' },
      { value: 'overwhelming', label: '많이 지쳐있어요', emotionKeyword: 'showing gentle vulnerability seeking rest' },
    ]
  },
  {
    id: 'energyState',
    type: 'multiple_choice',
    question: '당신의 에너지는 지금 어떤 상태인가요?',
    options: [
      { value: 'vibrant', label: '활기차고 넘쳐요', emotionKeyword: 'vibrant and dynamic energy flowing' },
      { value: 'steady', label: '차분하고 안정적이에요', emotionKeyword: 'steady and centered energy' },
      { value: 'fluctuating', label: '오르락내리락해요', emotionKeyword: 'transitional energy seeking balance' },
      { value: 'low', label: '조용히 가라앉아 있어요', emotionKeyword: 'quiet contemplative energy conserving' },
    ]
  },
  {
    id: 'personalMessage',
    type: 'open_ended',
    question: '지금 마음속에 떠오르는 생각이나 바람이 있다면 자유롭게 적어주세요.',
  }
]

/**
 * 감정 설문 응답을 GPT 프롬프트 힌트로 변환
 */
export function getEmotionKeywords(answers: EmotionSurveyAnswers): string[] {
  const keywords: string[] = []

  // 각 객관식 답변에서 키워드 추출
  for (const question of emotionQuestions) {
    if (question.type === 'multiple_choice' && question.options) {
      const answerId = question.id as keyof EmotionSurveyAnswers
      const answerValue = answers[answerId]
      const selectedOption = question.options.find(opt => opt.value === answerValue)
      if (selectedOption) {
        keywords.push(selectedOption.emotionKeyword)
      }
    }
  }

  return keywords
}

/**
 * 감정 설문 응답을 자연어 문장으로 변환 (GPT 프롬프트용)
 */
export function buildEmotionContext(answers: EmotionSurveyAnswers): string {
  const keywords = getEmotionKeywords(answers)

  let context = `The subject's current emotional state: ${keywords.join(', ')}.`

  if (answers.personalMessage && answers.personalMessage.trim()) {
    context += ` Personal note: "${answers.personalMessage.trim()}"`
  }

  if (answers.userEmotionWord && answers.userEmotionWord.trim()) {
    context += ` Recent emotional moment: "${answers.userEmotionWord.trim()}"`
  }

  if (answers.userSelectedSituation) {
    const situationLabels: Record<string, string> = {
      '1': 'contemplating future direction and choices',
      '2': 'thoughts about relationships, distance, roles, expectations, misunderstandings',
      '3': 'self-reflection and self-evaluation',
      '4': 'emotions before changes or new situations',
      '5': 'a state where the mind often lingers without special reason',
      '6': 'multiple overlapping feelings rather than one specific'
    }
    const label = situationLabels[answers.userSelectedSituation] || answers.userSelectedSituation
    context += ` Current energy focus: ${label}`
  }

  return context
}
