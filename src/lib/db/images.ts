import { supabaseAdmin, GeneratedImage } from '@/lib/supabase/client'

/**
 * 생성된 이미지 정보 저장
 */
export async function saveImageToDb(data: {
  session_id: string
  result_id?: string
  eras_type: string
  image_url: string
  thumbnail_url?: string
  storage_path?: string
  prompt_used?: string
  generation_time_ms?: number
  ai_service?: string
  style?: string
  selected?: boolean
}): Promise<GeneratedImage | null> {
  try {
    console.log('💾 [saveImageToDb] Saving image to DB...')
    console.log('  - session_id:', data.session_id)
    console.log('  - eras_type:', data.eras_type)
    console.log('  - selected:', data.selected)
    console.log('  - image_url:', data.image_url?.substring(0, 50) + '...')

    const { data: image, error } = await supabaseAdmin
      .from('generated_images')
      .insert([
        {
          session_id: data.session_id,
          result_id: data.result_id || null,
          eras_type: data.eras_type,
          image_url: data.image_url,
          thumbnail_url: data.thumbnail_url || null,
          storage_path: data.storage_path || null,
          prompt_used: data.prompt_used || null,
          generation_time_ms: data.generation_time_ms || null,
          ai_service: data.ai_service || 'fal-ai',
          style: data.style || 'artistic',
          selected: data.selected || false,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('  ❌ Error saving image:', error)
      return null
    }

    console.log('  ✅ Image saved successfully:', {
      id: image.id,
      session_id: image.session_id,
      selected: image.selected
    })

    return image
  } catch (error) {
    console.error('  ❌ Exception saving image:', error)
    return null
  }
}

/**
 * 이미지 ID로 조회
 */
export async function getImageById(id: string): Promise<GeneratedImage | null> {
  try {
    const { data: image, error } = await supabaseAdmin
      .from('generated_images')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching image:', error)
      return null
    }

    return image
  } catch (error) {
    console.error('Exception fetching image:', error)
    return null
  }
}

/**
 * 세션의 모든 이미지 조회
 */
export async function getSessionImages(sessionId: string): Promise<GeneratedImage[]> {
  try {
    const { data: images, error } = await supabaseAdmin
      .from('generated_images')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching session images:', error)
      return []
    }

    return images || []
  } catch (error) {
    console.error('Exception fetching session images:', error)
    return []
  }
}

/**
 * 결과의 선택된 이미지 조회
 */
export async function getSelectedImage(
  sessionId: string
): Promise<GeneratedImage | null> {
  try {
    // 선택된 이미지 조회 (boolean 값 명시적 비교)
    const { data: images, error } = await supabaseAdmin
      .from('generated_images')
      .select('*')
      .eq('session_id', sessionId)
      .eq('selected', true)  // boolean true로 명시적 비교
      .limit(1)

    if (error) {
      console.error('Error fetching selected image:', error)
      return null
    }

    // 결과가 없으면 null 반환 (에러가 아님)
    if (!images || images.length === 0) {
      return null
    }

    const selectedImg = images[0]

    // 이미지 URL이 없으면 null 반환
    if (!selectedImg.image_url) {
      console.warn('Warning: Selected image has no image_url')
      return null
    }

    return selectedImg
  } catch (error) {
    console.error('Exception fetching selected image:', error)
    return null
  }
}

/**
 * 이미지를 선택된 것으로 표시
 */
export async function selectImage(imageId: string, sessionId: string): Promise<boolean> {
  try {
    // 먼저 해당 세션의 모든 이미지를 선택 해제
    const { error: deselectError } = await supabaseAdmin
      .from('generated_images')
      .update({ selected: false })
      .eq('session_id', sessionId)

    if (deselectError) {
      console.error('Error deselecting all images:', deselectError)
      return false
    }

    // 지정된 이미지만 선택
    const { data, error } = await supabaseAdmin
      .from('generated_images')
      .update({ selected: true })
      .eq('id', imageId)
      .eq('session_id', sessionId)
      .select()

    if (error) {
      console.error('Error selecting image:', error)
      return false
    }

    if (!data || data.length === 0) {
      console.error('No image updated. Image ID might not exist or belong to different session.')
      return false
    }

    // 선택 확인
    const { data: verifyData, error: verifyError } = await supabaseAdmin
      .from('generated_images')
      .select('*')
      .eq('id', imageId)
      .eq('session_id', sessionId)
      .single()

    if (verifyError) {
      console.error('Error verifying selection:', verifyError)
      return false
    }

    // boolean 값 검증
    const isSelected = verifyData.selected === true || verifyData.selected === 'true' || verifyData.selected === 1
    
    if (!isSelected) {
      console.error('Selection verification failed')
      return false
    }

    return true
  } catch (error) {
    console.error('Exception selecting image:', error)
    return false
  }
}

/**
 * 이미지 정보 업데이트
 */
export async function updateImage(
  imageId: string,
  data: Partial<{
    thumbnail_url: string
    storage_path: string
    selected: boolean
  }>
): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('generated_images')
      .update(data)
      .eq('id', imageId)

    if (error) {
      console.error('Error updating image:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception updating image:', error)
    return false
  }
}

/**
 * ERAS 유형별 이미지 조회
 */
export async function getImagesByType(erasType: string): Promise<GeneratedImage[]> {
  try {
    const { data: images, error } = await supabaseAdmin
      .from('generated_images')
      .select('*')
      .eq('eras_type', erasType)
      .eq('selected', true)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      console.error('Error fetching images by type:', error)
      return []
    }

    return images || []
  } catch (error) {
    console.error('Exception fetching images by type:', error)
    return []
  }
}

/**
 * 이미지 삭제 (개발/테스트용)
 */
export async function deleteImage(imageId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('generated_images')
      .delete()
      .eq('id', imageId)

    if (error) {
      console.error('Error deleting image:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception deleting image:', error)
    return false
  }
}

// Legacy type support (backward compatibility)
export interface ImageData {
  erasType: string
  imageUrl: string
  userId: string
  dimensions: any
  createdAt: Date
}

export interface SavedImage {
  id: string
  erasType: string
  imageUrl: string
  userId: string
  dimensions: any
  createdAt: Date
}

/**
 * 사용자의 이미지 조회 (레거시 지원)
 */
export async function getUserImages(userId: string): Promise<SavedImage[]> {
  // userId는 nickname으로 매핑
  try {
    const { data: sessions, error: sessionsError } = await supabaseAdmin
      .from('sessions')
      .select('id')
      .eq('user_nickname', userId)

    if (sessionsError || !sessions || sessions.length === 0) {
      return []
    }

    const sessionIds = sessions.map((s) => s.id)

    const { data: images, error } = await supabaseAdmin
      .from('generated_images')
      .select('*')
      .in('session_id', sessionIds)

    if (error) {
      return []
    }

    // 레거시 형식으로 변환
    return (images || []).map((img) => ({
      id: img.id,
      erasType: img.eras_type,
      imageUrl: img.image_url,
      userId: userId,
      dimensions: {},
      createdAt: new Date(img.created_at),
    }))
  } catch (error) {
    console.error('Exception fetching user images:', error)
    return []
  }
}
