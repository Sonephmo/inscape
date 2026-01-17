import { NextRequest, NextResponse } from 'next/server'
import { getResultBySessionId } from '@/lib/db/results'

/**
 * 세션 ID로 결과 조회 API
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const sessionId = params.sessionId

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId가 필요합니다.' },
        { status: 400 }
      )
    }

    console.log('🔍 [API by-session] Looking for result with sessionId:', sessionId)

    const result = await getResultBySessionId(sessionId)

    if (!result) {
      console.log('  ❌ No result found for session')
      return NextResponse.json(
        { success: false, error: '결과를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    console.log('  ✅ Found result:', result.id)

    return NextResponse.json({
      success: true,
      result: {
        id: result.id,
        sessionId: result.session_id,
        erasType: result.eras_type,
        scores: result.type_scores,
        traits: result.primary_traits,
        shareUrl: result.share_url,
        viewCount: result.view_count,
        shareCount: result.share_count,
        createdAt: result.created_at,
      },
    })
  } catch (error) {
    console.error('❌ [API by-session] Error fetching result:', error)

    return NextResponse.json(
      { success: false, error: '결과 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

