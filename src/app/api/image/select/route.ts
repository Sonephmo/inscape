import { NextRequest, NextResponse } from 'next/server'
import { selectImage, getImageById, updateImage } from '@/lib/db/images'
import { saveSelectedImageToStorage } from '@/lib/storage/images'

/**
 * 이미지 선택 API
 * 여러 생성된 이미지 중 하나를 선택하고 Supabase Storage에 저장
 */
export async function POST(req: NextRequest) {
  try {
    const { sessionId, imageId } = await req.json()

    if (!sessionId || !imageId) {
      return NextResponse.json(
        { success: false, error: 'sessionId와 imageId는 필수입니다.' },
        { status: 400 }
      )
    }

    console.log('🎯 [POST /api/image/select] Starting selection process...')
    console.log('  - Session ID:', sessionId)
    console.log('  - Image ID:', imageId)

    // 1. 이미지 정보 조회
    const image = await getImageById(imageId)
    if (!image) {
      return NextResponse.json(
        { success: false, error: '이미지를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    console.log('  ✓ Image found:', {
      id: image.id,
      session_id: image.session_id,
      image_url: image.image_url?.substring(0, 50) + '...',
      selected: image.selected
    })

    // 세션 ID 일치 확인
    if (image.session_id !== sessionId) {
      console.warn('  ⚠️  Session ID mismatch!')
      console.warn('    - Image session_id:', image.session_id)
      console.warn('    - Request sessionId:', sessionId)
      // 경고만 하고 계속 진행 (이미지 ID로 선택하므로)
    }

    // 2. 이미지를 Supabase Storage에 저장
    const storedUrl = await saveSelectedImageToStorage(
      image.image_url,
      sessionId,
      imageId
    )

    if (!storedUrl) {
      console.warn('⚠️  Failed to save image to storage, but continuing with original URL')
    }

    // 3. 이미지 선택 (DB 업데이트)
    const success = await selectImage(imageId, sessionId)

    if (!success) {
      return NextResponse.json(
        { success: false, error: '이미지 선택에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 4. storage_path 업데이트 (Supabase Storage URL 저장)
    if (storedUrl) {
      const storagePath = `${sessionId}/${imageId}.${image.image_url.split('.').pop()}`
      await updateImage(imageId, {
        storage_path: storagePath,
        thumbnail_url: storedUrl, // thumbnail_url에 Supabase URL 저장
      })
      console.log('  ✓ Storage path updated in DB')
    }

    console.log('✅ [POST /api/image/select] Selection complete!')

    return NextResponse.json({
      success: true,
      message: '이미지가 선택되어 저장되었습니다.',
      imageId,
      storedUrl: storedUrl || image.image_url,
    })
  } catch (error) {
    console.error('❌ [POST /api/image/select] Error:', error)

    return NextResponse.json(
      { success: false, error: '이미지 선택 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

