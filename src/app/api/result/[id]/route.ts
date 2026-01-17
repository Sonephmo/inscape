import { NextRequest, NextResponse } from 'next/server'
import { getResultById, getResultByShareUrl, incrementViewCount } from '@/lib/db/results'
import { getSelectedImage } from '@/lib/db/images'
import { ERAS_TYPE_NAMES } from '@/lib/ai/prompt-generator'

/**
 * 결과 조회 API
 * ID 또는 Share URL로 조회 가능
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const identifier = params.id

    if (!identifier) {
      return NextResponse.json(
        { success: false, error: 'ID가 필요합니다.' },
        { status: 400 }
      )
    }

    // UUID 형식인지 확인 (결과 ID vs 공유 URL)
    const isUUID = identifier.match(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    )

    let result
    if (isUUID) {
      result = await getResultById(identifier)
    } else {
      result = await getResultByShareUrl(identifier)
    }

    if (!result) {
      return NextResponse.json(
        { success: false, error: '결과를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 조회수 증가
    await incrementViewCount(result.id)

    // 선택된 이미지 조회
    const selectedImage = await getSelectedImage(result.session_id)

    // 유형명 가져오기
    const typeName = ERAS_TYPE_NAMES[result.eras_type] || result.eras_type

    // 이미지 URL 처리: thumbnail_url이 있으면 우선 사용, 없으면 image_url 사용
    let imageUrl = null
    let thumbnailUrl = null
    
    if (selectedImage) {
      imageUrl = selectedImage.image_url
      thumbnailUrl = selectedImage.thumbnail_url || selectedImage.image_url
    }

    return NextResponse.json({
      success: true,
      result: {
        id: result.id,
        sessionId: result.session_id,
        erasType: result.eras_type,
        typeName,
        scores: result.type_scores,
        traits: result.primary_traits,
        shareUrl: result.share_url,
        viewCount: result.view_count + 1, // 현재 조회 포함
        shareCount: result.share_count,
        createdAt: result.created_at,
        image: selectedImage
          ? {
              id: selectedImage.id,
              url: imageUrl,
              thumbnailUrl: thumbnailUrl || imageUrl, // thumbnailUrl이 없으면 url 사용
            }
          : null,
      },
    })
  } catch (error) {
    console.error('Error fetching result:', error)

    return NextResponse.json(
      { success: false, error: '결과 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

