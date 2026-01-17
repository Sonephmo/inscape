import { supabaseAdmin, TestResponse } from '@/lib/supabase/client'
import { ErasAnswers } from '@/lib/eras/calculator'

/**
 * 답변 저장 (중복 시 업데이트)
 */
export async function saveResponse(data: {
  session_id: string
  question_id: string  // Changed from number to string (e.g., 'A1', 'B2', 'C6')
  answer_value: number
  response_time_ms?: number
}): Promise<TestResponse | null> {
  try {
    // Upsert: 같은 session_id + question_id가 있으면 업데이트
    const { data: response, error } = await supabaseAdmin
      .from('test_responses')
      .upsert(
        {
          session_id: data.session_id,
          question_id: data.question_id,
          answer_value: data.answer_value,
          response_time_ms: data.response_time_ms || null,
        },
        {
          onConflict: 'session_id,question_id',
        }
      )
      .select()
      .single()

    if (error) {
      console.error('Error saving response:', error)
      return null
    }

    return response
  } catch (error) {
    console.error('Exception saving response:', error)
    return null
  }
}

/**
 * 세션의 모든 응답 조회
 */
export async function getSessionResponses(sessionId: string): Promise<TestResponse[]> {
  try {
    const { data: responses, error } = await supabaseAdmin
      .from('test_responses')
      .select('*')
      .eq('session_id', sessionId)
      .order('question_id', { ascending: true })

    if (error) {
      console.error('Error fetching responses:', error)
      return []
    }

    return responses || []
  } catch (error) {
    console.error('Exception fetching responses:', error)
    return []
  }
}

/**
 * 특정 질문의 응답 조회
 */
export async function getResponse(
  sessionId: string,
  questionId: string  // Changed from number to string
): Promise<TestResponse | null> {
  try {
    const { data: response, error } = await supabaseAdmin
      .from('test_responses')
      .select('*')
      .eq('session_id', sessionId)
      .eq('question_id', questionId)
      .single()

    if (error) {
      console.error('Error fetching response:', error)
      return null
    }

    return response
  } catch (error) {
    console.error('Exception fetching response:', error)
    return null
  }
}

/**
 * 세션의 응답 개수 확인
 */
export async function getResponseCount(sessionId: string): Promise<number> {
  try {
    const { count, error } = await supabaseAdmin
      .from('test_responses')
      .select('*', { count: 'exact', head: true })
      .eq('session_id', sessionId)

    if (error) {
      console.error('Error counting responses:', error)
      return 0
    }

    return count || 0
  } catch (error) {
    console.error('Exception counting responses:', error)
    return 0
  }
}

/**
 * 세션의 응답 진행률 계산
 */
export async function getResponseProgress(
  sessionId: string,
  totalQuestions: number
): Promise<number> {
  const count = await getResponseCount(sessionId)
  return Math.round((count / totalQuestions) * 100)
}

/**
 * 모든 질문에 답변했는지 확인
 */
export async function isTestComplete(
  sessionId: string,
  totalQuestions: number
): Promise<boolean> {
  const count = await getResponseCount(sessionId)
  return count >= totalQuestions
}

/**
 * 세션의 평균 응답 시간 계산
 */
export async function getAverageResponseTime(sessionId: string): Promise<number> {
  try {
    const responses = await getSessionResponses(sessionId)

    const validTimes = responses
      .filter((r) => r.response_time_ms !== null && r.response_time_ms > 0)
      .map((r) => r.response_time_ms!)

    if (validTimes.length === 0) return 0

    const sum = validTimes.reduce((acc, time) => acc + time, 0)
    return Math.round(sum / validTimes.length)
  } catch (error) {
    console.error('Exception calculating average response time:', error)
    return 0
  }
}

/**
 * 세션의 모든 응답 삭제 (개발/테스트용)
 */
export async function deleteSessionResponses(sessionId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('test_responses')
      .delete()
      .eq('session_id', sessionId)

    if (error) {
      console.error('Error deleting responses:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception deleting responses:', error)
    return false
  }
}

/**
 * 문항 ID를 배열 인덱스로 매핑
 * questions.ts의 배열 순서와 일치
 */
const QUESTION_ID_TO_INDEX: { [key: string]: number } = {
  // Section 1: E (0-5)
  'A1': 0, 'A4': 1, 'A3': 2, 'A6': 3, 'A2': 4, 'A5': 5,
  // Section 2: ER (6-15)
  'B1': 6, 'B2': 7, 'B10': 8, 'B5': 9, 'B4': 10, 'B7': 11, 'B8': 12, 'B9': 13, 'B3': 14, 'B6': 15,
  // Section 3: N (16-21)
  'A19': 16, 'A20': 17, 'A21': 18, 'A22': 19, 'A23': 20, 'A24': 21,
  // Section 4: REC (22-31)
  'C1': 22, 'C2': 23, 'C10': 24, 'C6': 25, 'C3': 26, 'C4': 27, 'C5': 28, 'C7': 29, 'C8': 30, 'C9': 31,
  // Section 5: C (32-37)
  'A13': 32, 'A14': 33, 'A16': 34, 'A15': 35, 'A17': 36, 'A18': 37,
  // Section 6: A (38-43)
  'A7': 38, 'A10': 39, 'A8': 40, 'A11': 41, 'A12': 42, 'A9': 43,
  // Section 7: O (44-49)
  'A25': 44, 'A28': 45, 'A29': 46, 'A27': 47, 'A26': 48, 'A30': 49,
}

/**
 * 답변 데이터를 ERAS 계산용 형식으로 변환
 */
export async function getResponsesForCalculation(
  sessionId: string
): Promise<ErasAnswers> {
  const responses = await getSessionResponses(sessionId)

  console.log(`📥 Converting ${responses.length} responses for calculation`)

  const answers: ErasAnswers = {}

  responses.forEach((response) => {
    const questionId = response.question_id
    const index = QUESTION_ID_TO_INDEX[questionId]

    if (index !== undefined) {
      answers[index] = response.answer_value
      console.log(`  ${questionId} (index ${index}) → ${response.answer_value}`)
    } else {
      console.warn(`  ⚠️ Unknown question ID: ${questionId}`)
    }
  })

  console.log(`✅ Converted ${Object.keys(answers).length} answers`)

  return answers
}

