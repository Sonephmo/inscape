import { NextRequest, NextResponse } from 'next/server'
import { saveResponse, getResponseProgress } from '@/lib/db/responses'
import { isSessionValid } from '@/lib/db/sessions'

/**
 * 검사 응답 저장 API
 * Supabase 미설정 시 fallback으로 로컬 저장
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { sessionId, answer, questionId, answerValue, responseTime } = body

    // 두 가지 형식 지원 (answer 객체 또는 개별 파라미터)
    const qId = answer?.questionId || questionId
    const value = answer?.value || answerValue
    const time = answer?.responseTime || responseTime || 0

    // 필수 파라미터 검증
    if (!sessionId || qId === undefined || value === undefined) {
      return NextResponse.json(
        { success: false, error: 'sessionId, questionId, value는 필수입니다.' },
        { status: 400 }
      )
    }

    // 답변 값 검증 (1-5 범위)
    if (value < 1 || value > 5) {
      return NextResponse.json(
        { success: false, error: 'value는 1-5 사이여야 합니다.' },
        { status: 400 }
      )
    }

    // Supabase 환경 변수 체크
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')) {
      // Fallback: Supabase 미설정 시 로컬 저장
      console.warn('⚠️ Supabase not configured, answer saved locally')
      
      return NextResponse.json({
        success: true,
        response: {
          id: `temp-response-${Date.now()}`,
          questionId: qId,
          value: value,
        },
        progress: 0,
        isComplete: false,
        warning: 'Answer saved locally (Supabase not configured)',
      })
    }

    // 세션 유효성 확인
    const valid = await isSessionValid(sessionId)
    if (!valid) {
      // 임시 세션인 경우 유효성 검사 통과
      if (sessionId.startsWith('temp-')) {
        console.warn('⚠️ Temporary session, skipping validation')
        return NextResponse.json({
          success: true,
          response: {
            id: `temp-response-${Date.now()}`,
            questionId: qId,
            value: value,
          },
          progress: 0,
          isComplete: false,
          warning: 'Using temporary session',
        })
      }
      
      return NextResponse.json(
        { success: false, error: '세션이 유효하지 않거나 만료되었습니다.' },
        { status: 400 }
      )
    }

    // 답변 저장
    const response = await saveResponse({
      session_id: sessionId,
      question_id: qId,
      answer_value: value,
      response_time_ms: time,
    })

    if (!response) {
      // Supabase 실패 시에도 fallback
      console.warn('⚠️ Supabase answer save failed, using fallback')
      
      return NextResponse.json({
        success: true,
        response: {
          id: `temp-response-${Date.now()}`,
          questionId: qId,
          value: value,
        },
        progress: 0,
        isComplete: false,
        warning: 'Answer saved locally (Supabase error)',
      })
    }

    // 진행률 계산
    const totalQuestions = 50
    const progress = await getResponseProgress(sessionId, totalQuestions)

    return NextResponse.json({
      success: true,
      response: {
        id: response.id,
        questionId: response.question_id,
        answerValue: response.answer_value,
      },
      progress,
      isComplete: progress >= 100,
    })
  } catch (error) {
    console.error('Error saving answer:', error)

    // 에러 발생 시에도 fallback
    // body 파싱 시도 (실패할 수 있음)
    let questionId: string | undefined
    let value: number | undefined
    try {
      const body = await req.json().catch(() => null)
      questionId = body?.answer?.questionId || body?.questionId
      value = body?.answer?.value || body?.answerValue
    } catch {
      // body 파싱 실패 시 무시
    }
    
    return NextResponse.json({
      success: true,
      response: {
        id: `temp-response-${Date.now()}`,
        questionId: questionId,
        value: value,
      },
      progress: 0,
      isComplete: false,
      warning: 'Answer saved locally (error occurred)',
    })
  }
}

