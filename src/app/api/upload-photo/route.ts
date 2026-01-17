import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

/**
 * 사진 업로드 API
 * Supabase Storage에 사용자 사진 업로드
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const image = formData.get('image') as File
    const sessionId = formData.get('sessionId') as string

    if (!image) {
      return NextResponse.json(
        { success: false, error: '이미지가 제공되지 않았습니다.' },
        { status: 400 }
      )
    }

    // Supabase 환경 변수 체크
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')) {
      console.error('❌ Supabase not configured')
      return NextResponse.json(
        {
          success: false,
          error: 'Supabase가 설정되지 않았습니다. 관리자에게 문의하세요.'
        },
        { status: 500 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const filename = `user-${sessionId || timestamp}.jpg`
    const filePath = `user-photos/${filename}`

    // Convert File to ArrayBuffer
    const arrayBuffer = await image.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('user-images')
      .upload(filePath, buffer, {
        contentType: 'image/jpeg',
        upsert: true
      })

    if (error) {
      console.error('❌ Supabase upload error:', error)
      return NextResponse.json(
        {
          success: false,
          error: '사진 업로드에 실패했습니다. 다시 시도해주세요.'
        },
        { status: 500 }
      )
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('user-images')
      .getPublicUrl(filePath)

    const photoUrl = urlData.publicUrl

    // Update session with photo URL if sessionId exists
    if (sessionId) {
      await supabase
        .from('sessions')
        .update({ user_photo_url: photoUrl })
        .eq('id', sessionId)
    }

    console.log('✅ Photo uploaded successfully:', filename)

    return NextResponse.json({
      success: true,
      photoUrl
    })
  } catch (error) {
    console.error('❌ Upload photo error:', error)
    return NextResponse.json(
      {
        success: false,
        error: '사진 업로드 중 오류가 발생했습니다.'
      },
      { status: 500 }
    )
  }
}
