import { NextRequest, NextResponse } from 'next/server'
import { isTestComplete, getResponsesForCalculation } from '@/lib/db/responses'
import { updateSessionStatus } from '@/lib/db/sessions'
import { saveResult, getResultBySessionId } from '@/lib/db/results'
import { calculateErasType } from '@/lib/eras/calculator'

/**
 * 검사 완료 처리 API
 * ERAS 유형 계산 및 결과 저장
 */
export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json()

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId는 필수입니다.' },
        { status: 400 }
      )
    }

    console.log('🔄 [API complete] Processing session:', sessionId)

    // 먼저 이미 결과가 있는지 확인 (중복 요청 방지)
    const existingResult = await getResultBySessionId(sessionId)
    if (existingResult) {
      console.log('  ✅ Result already exists, returning it:', existingResult.id)
      return NextResponse.json({
        success: true,
        result: {
          id: existingResult.id,
          erasType: existingResult.eras_type,
          shareUrl: existingResult.share_url,
          createdAt: existingResult.created_at,
        },
        redirectUrl: `/select?result=${existingResult.id}`,
      })
    }

    console.log('  - No existing result, creating new one...')

    // 모든 질문에 답변했는지 확인
    const totalQuestions = 50
    console.log('  📋 Checking if test is complete...')
    const isComplete = await isTestComplete(sessionId, totalQuestions)

    if (!isComplete) {
      console.log('  ❌ Test is not complete')
      return NextResponse.json(
        { success: false, error: '모든 질문에 답변하지 않았습니다.' },
        { status: 400 }
      )
    }

    console.log('  ✅ All questions answered')

    // 답변 데이터 조회
    console.log('  📥 Fetching responses...')
    const answers = await getResponsesForCalculation(sessionId)
    console.log(`  ✅ Fetched ${Object.keys(answers).length} responses`)

    // ERAS 유형 계산
    console.log('  🧮 Calculating ERAS type...')
    const erasResult = calculateErasType(answers)
    console.log(`  ✅ Calculated type: ${erasResult.type}`, erasResult.scores)

    // 결과 저장
    console.log('  💾 Saving result to database...')
    const result = await saveResult({
      session_id: sessionId,
      eras_type: erasResult.type,
      type_scores: erasResult.scores,
      primary_traits: erasResult.traits,
    })

    if (!result) {
      console.log('  ❌ Failed to save result')
      return NextResponse.json(
        { success: false, error: '결과 저장에 실패했습니다.' },
        { status: 500 }
      )
    }

    console.log('  ✅ Result saved:', result.id)

    // 세션 상태를 completed로 업데이트
    console.log('  📝 Updating session status...')
    await updateSessionStatus(sessionId, 'completed')
    console.log('  ✅ Session status updated')

    return NextResponse.json({
      success: true,
      result: {
        id: result.id,
        erasType: result.eras_type,
        shareUrl: result.share_url,
        createdAt: result.created_at,
      },
      redirectUrl: `/select?result=${result.id}`,
    })
  } catch (error) {
    console.error('Error completing test:', error)

    return NextResponse.json(
      { success: false, error: '검사 완료 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

