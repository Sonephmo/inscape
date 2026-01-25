import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Answer, TestResult } from '@/types'
import { EmotionSurveyAnswers } from '@/data/emotionSurvey'

interface UserInfo {
  nickname?: string
  ageGroup?: string
  gender?: string
  interests?: string[]
  email?: string
  occupation?: string  // 직업
}

// 감정 설문 응답 기본값
const defaultEmotionSurvey: EmotionSurveyAnswers = {
  currentMood: '',
  desiredFeeling: '',
  stressLevel: '',
  energyState: '',
  personalMessage: '',
  userEmotionWord: '',
  userSelectedSituation: '',
}

interface TestState {
  // User info
  userInfo: UserInfo
  setUserInfo: (info: Partial<UserInfo>) => void

  // Survey progress
  answers: Answer[]
  currentQuestion: number
  addAnswer: (answer: Answer) => void
  setCurrentQuestion: (index: number) => void
  goToNextQuestion: () => void
  goToPreviousQuestion: () => void

  // Emotion survey (감정 설문)
  emotionSurvey: EmotionSurveyAnswers
  setEmotionSurvey: (answers: Partial<EmotionSurveyAnswers>) => void

  // Results
  result: TestResult | null
  setResult: (result: TestResult) => void

  // Session
  sessionId: string | null
  setSessionId: (id: string) => void

  // Reset
  reset: () => void
}

const initialState = {
  userInfo: {},
  answers: [],
  currentQuestion: 0,
  emotionSurvey: defaultEmotionSurvey,
  result: null,
  sessionId: null,
}

export const useTestStore = create<TestState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setUserInfo: (info) =>
        set((state) => ({
          userInfo: { ...state.userInfo, ...info },
        })),

      addAnswer: (answer) =>
        set((state) => {
          const existing = state.answers.findIndex(
            (a) => a.questionId === answer.questionId
          )
          const newAnswers = [...state.answers]
          if (existing >= 0) {
            newAnswers[existing] = answer
          } else {
            newAnswers.push(answer)
          }
          return { answers: newAnswers }
        }),

      setCurrentQuestion: (index) => set({ currentQuestion: index }),

      goToNextQuestion: () =>
        set((state) => ({
          currentQuestion: state.currentQuestion + 1,
        })),

      goToPreviousQuestion: () =>
        set((state) => ({
          currentQuestion: Math.max(0, state.currentQuestion - 1),
        })),

      setResult: (result) => set({ result }),

      setSessionId: (id) => set({ sessionId: id }),

      setEmotionSurvey: (answers) =>
        set((state) => ({
          emotionSurvey: { ...state.emotionSurvey, ...answers },
        })),

      reset: () => set(initialState),
    }),
    {
      name: 'inscape-test-storage',
      partialize: (state) => ({
        userInfo: state.userInfo,
        answers: state.answers,
        currentQuestion: state.currentQuestion,
        emotionSurvey: state.emotionSurvey,
        sessionId: state.sessionId,
      }),
    }
  )
)
