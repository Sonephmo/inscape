import { NextRequest, NextResponse } from 'next/server'
import { getSessionById, updateSession, isSessionValid } from '@/lib/db/sessions'
import { getResponseCount } from '@/lib/db/responses'

/**
 * 세션 조회 API
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId가 필요합니다.' },
        { status: 400 }
      )
    }

    // 세션 조회
    const session = await getSessionById(sessionId)

    if (!session) {
      return NextResponse.json(
        { success: false, error: '세션을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 세션 유효성 확인
    const valid = await isSessionValid(sessionId)

    // 진행률 계산
    const responseCount = await getResponseCount(sessionId)
    const totalQuestions = 50 // ERAS 검사 문항 수
    const progress = Math.round((responseCount / totalQuestions) * 100)

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        nickname: session.user_nickname,
        ageGroup: session.age_group,
        gender: session.gender,
        interests: session.interests,
        status: session.status,
        valid,
        progress,
        responseCount,
        totalQuestions,
        createdAt: session.created_at,
        expiresAt: session.expires_at,
      },
    })
  } catch (error) {
    console.error('Error fetching session:', error)

    return NextResponse.json(
      { success: false, error: '세션 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

/**
 * 세션 업데이트 API
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id
    const body = await req.json()
    const { nickname, ageGroup, gender, interests } = body

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId가 필요합니다.' },
        { status: 400 }
      )
    }

    // 세션 업데이트 (occupation은 sessions 테이블에 없으므로 제외)
    const data: any = {}
    if (nickname !== undefined) data.user_nickname = nickname
    if (ageGroup !== undefined) data.age_group = ageGroup
    if (gender !== undefined) data.gender = gender
    if (interests !== undefined) data.interests = interests

    const success = await updateSession(sessionId, data)

    if (!success) {
      return NextResponse.json(
        { success: false, error: '세션 업데이트에 실패했습니다.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: '세션이 업데이트되었습니다.',
    })
  } catch (error) {
    console.error('Error updating session:', error)

    return NextResponse.json(
      { success: false, error: '세션 업데이트 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

