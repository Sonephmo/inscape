import { NextRequest, NextResponse } from 'next/server'
import { getSessionImages } from '@/lib/db/images'

/**
 * 이미지 생성 상태 확인 API (호환성 유지)
 *
 * GPT Image 1.5는 동기 방식으로 작동하므로,
 * 이 API는 단순히 세션의 이미지를 조회하여 반환합니다.
 *
 * 기존 클라이언트 코드와의 호환성을 위해 유지됩니다.
 *
 * GET /api/generate-image/status?sessionId=xxx
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const sessionId = searchParams.get('sessionId')

    // 기존 jobIds 파라미터도 지원 (무시됨)
    const jobIdsParam = searchParams.get('jobIds')
    if (jobIdsParam) {
      console.log('⚠️ jobIds 파라미터는 GPT Image 1.5에서 사용되지 않습니다.')
    }

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId가 필요합니다.' },
        { status: 400 }
      )
    }

    console.log('📊 [GPT Image 1.5] 이미지 상태 확인:', sessionId)

    // 세션의 이미지 조회
    const images = await getSessionImages(sessionId)

    if (images.length === 0) {
      // 아직 이미지가 없으면 처리 중으로 간주
      return NextResponse.json({
        success: true,
        status: 'processing',
        progress: {
          completed: 0,
          total: 1, // 1개 이미지 생성
          percentage: 0
        },
        message: '이미지 생성 중입니다...'
      })
    }

    // 이미지가 있으면 완료 상태 반환
    console.log(`✅ ${images.length}개 이미지 발견`)

    return NextResponse.json({
      success: true,
      status: 'completed',
      images: images.map((img) => ({
        id: img.id,
        url: img.image_url,
        selected: img.selected
      })),
      count: images.length
    })

  } catch (error: any) {
    console.error('❌ 상태 확인 오류:', error)
    return NextResponse.json(
      {
        success: false,
        status: 'error',
        error: '상태 확인 중 오류가 발생했습니다.'
      },
      { status: 500 }
    )
  }
}
