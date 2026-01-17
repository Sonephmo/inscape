import { NextRequest, NextResponse } from 'next/server'
import { saveImageToDb, getSessionImages } from '@/lib/db/images'
import { convertCodeToErasType } from '@/data/erasReferences'
import { getTypeInfo } from '@/data/typeInfo'
import { type ErasScores } from '@/lib/ai/eras-image-helpers'
import {
  getTypeImagePrompts,
  buildSimplePrompt,
  generateImageWithGPT,
  generatePersonalizedPrompts,
} from '@/lib/ai/openai-client'
import { EmotionSurveyAnswers } from '@/data/emotionSurvey'

/**
 * AI 감정 초상화 이미지 생성 API
 * fal-ai/gpt-image-1.5/edit 모델 사용
 *
 * 이미지 생성 흐름:
 * 1. 프롬프트 생성
 *    - 감정 설문이 있으면: GPT-4o-mini로 개인화된 프롬프트 생성 (1개)
 *    - 없으면: 유형별 기본 프롬프트 사용 (1개)
 * 2. 1개 랜덤 레퍼런스 이미지 선택 (성별에 따라 남성/여성 레퍼런스 선택)
 * 3. 1개 이미지 생성
 *    - 사용자 이미지 (첫 번째): 캐릭터 레퍼런스 (얼굴, 신체 특성 유지)
 *    - 레퍼런스 이미지 (두 번째): 스타일 레퍼런스 (화풍, 패션 스타일 반영)
 *    - fal-ai/gpt-image-1.5/edit 모델로 image_urls 배열 전달
 * 4. 생성된 이미지 DB 저장
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now()

  try {
    const {
      sessionId,
      erasType,
      userPhotoUrl,  // 사용자 사진 URL (필수) - Character Reference
      demographics,  // { gender, ageGroup, occupation }
      erasScores,    // ERAS 점수 객체
      emotionSurvey  // 감정 설문 응답 (선택)
    } = await req.json() as {
      sessionId: string
      erasType: string
      userPhotoUrl: string
      demographics?: { gender?: string; ageGroup?: string; occupation?: string }
      erasScores?: any
      emotionSurvey?: EmotionSurveyAnswers
    }

    // ===============================================
    // 1️⃣ 필수 파라미터 검증
    // ===============================================
    if (!sessionId || !erasType || !userPhotoUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'sessionId, erasType, userPhotoUrl는 필수입니다.'
        },
        { status: 400 }
      )
    }

    // HHHH/LLLL 형식을 SRKV 형식으로 변환
    const normalizedErasType = convertCodeToErasType(erasType)

    console.log('🎨 [fal-ai/gpt-image-1.5/edit] 이미지 생성 시작:', {
      sessionId,
      erasType,
      normalizedErasType,
      gender: demographics?.gender,
      ageGroup: demographics?.ageGroup
    })

    // ===============================================
    // 2️⃣ 유형 정보 가져오기
    // ===============================================
    const typeInfo = getTypeInfo(normalizedErasType as any)
    if (!typeInfo) {
      return NextResponse.json(
        {
          success: false,
          error: `유효하지 않은 ERAS 유형입니다: ${erasType} (변환: ${normalizedErasType})`
        },
        { status: 400 }
      )
    }
    console.log('📋 유형 정보:', typeInfo.name, '-', typeInfo.traits.join(', '))

    // ===============================================
    // 3️⃣ 유형별 이미지 프롬프트 로드 (개인화 적용)
    // ===============================================
    let imagePrompts: string[]

    // 감정 설문이 있으면 GPT로 개인화된 프롬프트 생성
    if (emotionSurvey && emotionSurvey.currentMood) {
      console.log('🧠 GPT 개인화 프롬프트 생성 중...')
      imagePrompts = await generatePersonalizedPrompts(
        normalizedErasType,
        demographics || {},
        emotionSurvey
      )
      console.log('✅ GPT 개인화 프롬프트 생성 완료')
    } else {
      console.log('🎨 기본 유형별 이미지 프롬프트 로드 중...')
      imagePrompts = getTypeImagePrompts(
        normalizedErasType,
        demographics || {}
      )
      console.log('✅ 기본 이미지 프롬프트 로드 완료')
    }

    // ===============================================
    // 4️⃣ 1개 랜덤 레퍼런스 이미지 선택
    // ===============================================
    const { selectRandomReferences } = await import('@/data/erasReferences')
    const styleRefs = selectRandomReferences(
      normalizedErasType,
      demographics?.gender
    )

    if (styleRefs.length < 1) {
      return NextResponse.json(
        {
          success: false,
          error: `Style Reference 이미지가 부족합니다. Supabase Storage에 레퍼런스 이미지를 업로드해주세요.`
        },
        { status: 500 }
      )
    }

    const selectedStyleRef = styleRefs[0]
    console.log('📸 Style Reference 이미지 선택 완료:', selectedStyleRef.substring(0, 60) + '...')

    // ===============================================
    // 5️⃣ 1개 이미지 생성
    // ===============================================
    console.log('🎨 fal-ai/gpt-image-1.5/edit로 이미지 생성 중...')
    console.log('  - 사용자 이미지:', userPhotoUrl.substring(0, 60) + '...')
    console.log('  - 레퍼런스 이미지:', selectedStyleRef.substring(0, 60) + '...')

    // 첫 번째 프롬프트만 사용하여 1개 이미지 생성
    const fullPrompt = buildSimplePrompt(imagePrompts[0])
    console.log(`  📝 프롬프트: ${imagePrompts[0].substring(0, 80)}...`)

    const imageResults = await generateImageWithGPT(fullPrompt, {
      n: 1,
      size: '1024x1536',
      quality: 'high',
      imageUrls: [userPhotoUrl, selectedStyleRef]
    })

    const allImages = imageResults

    // 이미지 생성 결과 검증
    if (!allImages || allImages.length === 0 || !allImages[0]?.url) {
      return NextResponse.json(
        {
          success: false,
          error: '이미지 생성에 실패했습니다. 생성된 이미지가 없습니다.'
        },
        { status: 500 }
      )
    }

    // ===============================================
    // 6️⃣ DB에 저장
    // ===============================================
    const savedImages = []

    try {
      const savedImage = await saveImageToDb({
        session_id: sessionId,
        eras_type: normalizedErasType,
        image_url: allImages[0].url,
        storage_path: undefined,
        prompt_used: imagePrompts[0]?.substring(0, 500) || '',
        generation_time_ms: Date.now() - startTime,
        ai_service: 'fal-ai-gpt-image-1.5-edit',
        style: 'main',
        selected: true,
      })

      if (savedImage) {
        savedImages.push({
          id: savedImage.id,
          url: savedImage.image_url,
          selected: savedImage.selected,
          style: savedImage.style
        })
      } else {
        return NextResponse.json(
          {
            success: false,
            error: '이미지 저장에 실패했습니다.'
          },
          { status: 500 }
        )
      }
    } catch (saveError) {
      console.error(`❌ 이미지 저장 실패:`, saveError)
      return NextResponse.json(
        {
          success: false,
          error: '이미지 저장 중 오류가 발생했습니다.'
        },
        { status: 500 }
      )
    }

    const totalTime = Date.now() - startTime
    console.log(`🏁 이미지 생성 완료! 총 소요 시간: ${totalTime}ms`)

    // ===============================================
    // 7️⃣ 결과 반환
    // ===============================================
    return NextResponse.json({
      success: true,
      status: 'completed',
      data: {
        sessionId,
        erasType: normalizedErasType,
        images: savedImages,
        generatedAt: new Date().toISOString()
      }
    })

  } catch (error: any) {
    console.error('❌ 이미지 생성 오류:', error)

    return NextResponse.json(
      {
        success: false,
        error: '이미지 생성에 실패했습니다. 잠시 후 다시 시도해주세요.'
      },
      { status: 500 }
    )
  }
}

/**
 * 세션의 이미지 조회 (GET)
 * GET /api/generate-image?sessionId=xxx
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'sessionId가 필요합니다.' }, { status: 400 })
    }

    console.log('🔍 세션 이미지 조회:', sessionId)

    // 세션의 이미지 조회
    const images = await getSessionImages(sessionId)

    console.log(`  - 발견된 이미지: ${images.length}개`)

    return NextResponse.json({
      success: true,
      images: images.map((img) => ({
        id: img.id,
        url: img.image_url,
        selected: img.selected
      }))
    })
  } catch (error) {
    console.error('❌ 이미지 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '이미지 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
