import { supabaseAdmin } from '@/lib/supabase/client'

/**
 * 외부 URL에서 이미지를 다운로드하여 Supabase Storage에 저장
 */
export async function copyImageToStorage(
  imageUrl: string,
  bucketName: string,
  filePath: string
): Promise<string | null> {
  try {
    console.log('📥 [copyImageToStorage] Downloading image from:', imageUrl)

    // 1. 외부 URL에서 이미지 다운로드
    const response = await fetch(imageUrl)
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`)
    }

    const imageBuffer = await response.arrayBuffer()
    const contentType = response.headers.get('content-type') || 'image/png'
    
    console.log('  ✓ Image downloaded:', {
      size: `${(imageBuffer.byteLength / 1024).toFixed(2)} KB`,
      contentType
    })

    // 2. Supabase Storage에 업로드
    console.log('📤 [copyImageToStorage] Uploading to bucket:', bucketName, '/', filePath)
    
    const { data, error } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(filePath, imageBuffer, {
        contentType,
        upsert: true, // 동일 경로에 이미 파일이 있으면 덮어쓰기
      })

    if (error) {
      console.error('❌ Upload error:', error)
      throw error
    }

    console.log('  ✓ Uploaded successfully:', data.path)

    // 3. 공개 URL 생성
    const { data: publicUrlData } = supabaseAdmin.storage
      .from(bucketName)
      .getPublicUrl(filePath)

    console.log('  ✓ Public URL:', publicUrlData.publicUrl)

    return publicUrlData.publicUrl
  } catch (error) {
    console.error('❌ [copyImageToStorage] Error:', error)
    return null
  }
}

/**
 * 선택된 이미지를 Supabase Storage의 selected-image 버켓에 저장
 */
export async function saveSelectedImageToStorage(
  imageUrl: string,
  sessionId: string,
  imageId: string
): Promise<string | null> {
  try {
    // 파일 확장자 추출 (URL에서)
    const urlObj = new URL(imageUrl)
    const pathname = urlObj.pathname
    const extension = pathname.split('.').pop() || 'png'
    
    // 파일 경로: selected-images/{sessionId}/{imageId}.{extension}
    const filePath = `${sessionId}/${imageId}.${extension}`
    const bucketName = 'selected-image'

    console.log('💾 [saveSelectedImageToStorage] Starting...')
    console.log('  - Session ID:', sessionId)
    console.log('  - Image ID:', imageId)
    console.log('  - Source URL:', imageUrl)
    console.log('  - Target path:', `${bucketName}/${filePath}`)

    const publicUrl = await copyImageToStorage(imageUrl, bucketName, filePath)

    if (publicUrl) {
      console.log('✅ [saveSelectedImageToStorage] Success!')
      console.log('  - Supabase URL:', publicUrl)
    } else {
      console.error('❌ [saveSelectedImageToStorage] Failed to save image')
    }

    return publicUrl
  } catch (error) {
    console.error('❌ [saveSelectedImageToStorage] Exception:', error)
    return null
  }
}

/**
 * Storage에서 이미지 삭제
 */
export async function deleteImageFromStorage(
  bucketName: string,
  filePath: string
): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin.storage
      .from(bucketName)
      .remove([filePath])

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

