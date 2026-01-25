import OpenAI from 'openai'
import { fal } from '@fal-ai/client'
import { TypeInfo } from '@/types'
import { ErasScores } from '@/lib/ai/eras-image-helpers'
import { getImagePrompt } from '@/data/imagePrompts'
import { EmotionSurveyAnswers, buildEmotionContext } from '@/data/emotionSurvey'

// OpenAI API 키 설정
const OPENAI_API_KEY = process.env.OPENAI_API_KEY

if (!OPENAI_API_KEY) {
  console.warn('Warning: OPENAI_API_KEY is not set. GPT Image generation will fail.')
}

// OpenAI 클라이언트 생성
const getOpenAI = () => {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    console.warn('Warning: OPENAI_API_KEY is not set. GPT Image generation will fail.')
  }

  return new OpenAI({
    apiKey: apiKey || 'dummy-key-for-build',
  })
}

// fal-ai 클라이언트 설정
const FAL_KEY = process.env.FAL_KEY

if (!FAL_KEY) {
  console.warn('Warning: FAL_KEY is not set. fal-ai image generation will fail.')
}

fal.config({
  credentials: FAL_KEY,
})

/**
 * GPT Image 1.5 이미지 생성 결과
 */
export interface GPTImageResult {
  url: string
  revised_prompt?: string
}

/**
 * 유형별 미리 정의된 이미지 프롬프트 가져오기
 * 1개 이미지 생성용 프롬프트 반환 (배열 형태로 반환하여 기존 코드와 호환성 유지)
 */
export function getTypeImagePrompts(
  erasType: string,
  demographics: { gender?: string; age?: string; occupation?: string }
): string[] {
  // 미리 정의된 프롬프트 가져오기
  const prompt = getImagePrompt(erasType, demographics.gender)

  // 배열 형태로 반환 (첫 번째 요소만 사용)
  return [prompt]
}

/**
 * GPT를 사용하여 개인화된 이미지 프롬프트 1개 생성
 * 인구통계학 + 감정설문 + ERAS 유형을 반영하여 프롬프트를 개인화
 */
export async function generatePersonalizedPrompts(
  erasType: string,
  demographics: { gender?: string; ageGroup?: string; occupation?: string },
  emotionSurvey: EmotionSurveyAnswers
): Promise<string[]> {
  // 기본 프롬프트 가져오기
  const basePrompt = getImagePrompt(erasType, demographics.gender)

  // 감정 컨텍스트 구축
  const emotionContext = buildEmotionContext(emotionSurvey)

  // GPT에게 프롬프트 개인화 요청 (한글 프롬프트)
  const systemPrompt = `당신은 아르누보 타로 카드 일러스트레이션 전문 아트 디렉터입니다. 사용자의 감정 상태와 인구통계학적 정보를 바탕으로 이미지 생성 프롬프트를 개인화하는 것이 당신의 임무입니다. 핵심 예술적 스타일은 유지해야 합니다.

중요 규칙:
1. 기본 아르누보 타로 카드 스타일을 그대로 유지하세요
2. 모든 프롬프트에서 "Flat 2D"와 "vertical composition"을 유지하세요
3. 사용자의 현재 감정 상태에 따라 감정 표현, 색상 온도, 분위기 요소를 조정하세요
4. 프롬프트는 완전하고 독립적이어야 합니다
5. 출력은 프롬프트 1개만 제공하세요 (번호 없이)
6. 프롬프트는 영어로 작성하되, 사용자의 감정과 상황을 반영하세요
7. 기본 프롬프트에 1-2문장의 수정사항을 추가하는 형태로 작성하세요`

  const userPrompt = `기본 프롬프트:
${basePrompt}

사용자 컨텍스트:
- 연령대: ${demographics.ageGroup || '지정되지 않음'}
- 성별: ${demographics.gender || '지정되지 않음'}
- 직업: ${demographics.occupation || '지정되지 않음'}
- ${emotionContext}

이 프롬프트를 개인화하여 1개의 고유한 변형을 만들어주세요. 사용자의 감정 상태를 미묘하게 반영하면서도 핵심 예술적 비전을 유지해야 합니다. 다음 요소에 집중하세요:
1. 표정과 시선의 변화
2. 분위기 변화 (조명, 날씨, 시간대)
3. 색상 온도 조정
4. 상징적 요소 추가
5. 자세와 에너지 레벨 변화
6. 배경 분위기 변화

출력 형식 (설명 없이 프롬프트만):
[개인화된 전체 프롬프트]`

  try {
    const response = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 2000,
    })

    const content = response.choices[0]?.message?.content || ''

    // 응답 파싱: 첫 번째 프롬프트 추출
    const lines = content.split('\n').filter(line => line.trim())
    let personalizedPrompt = ''

    // 번호로 시작하는 줄 찾기 (1. 또는 1) 등)
    for (const line of lines) {
      const match = line.match(/^\d+[\.\)]\s*(.+)/)
      if (match && match[1]) {
        personalizedPrompt = match[1].trim()
        break
      }
    }

    // 번호가 없으면 첫 번째 비어있지 않은 줄 사용
    if (!personalizedPrompt && lines.length > 0) {
      personalizedPrompt = lines[0].trim()
    }

    // 파싱 실패 시 기본 프롬프트 사용
    if (!personalizedPrompt) {
      return [basePrompt]
    }

    return [personalizedPrompt]

  } catch (error) {
    // 에러 시 기본 프롬프트 반환
    return [basePrompt]
  }
}

/**
 * 최종 프롬프트 조합
 * 레퍼런스 이미지 설명 + 이미지 프롬프트
 */
export function buildSimplePrompt(imagePrompt: string): string {
  return `첫 번째 사진: 캐릭터 레퍼런스
이 이미지의 얼굴 구조, 눈 모양, 코, 입, 턱선, 표정, 헤어스타일, 피부톤 등의 인물 특징을 정확히 반영하여 생성합니다.

두 번째 사진: 스타일 레퍼런스
이 이미지의 패턴, 액세서리, 전체적인 패션 스타일과 분위기를 반영하여 생성합니다.

이미지 프롬프트:
해당 프롬프트의 색감과 톤 앤 매너, 액션을 반영하여 이미지를 생성해주세요
${imagePrompt}`
}

/**
 * fal-ai/gpt-image-1.5/edit로 이미지 편집/생성
 * @param prompt - 이미지 생성/편집 프롬프트
 * @param options - 생성 옵션
 * @param options.imageUrls - 이미지 URL 배열 [사용자 이미지, 레퍼런스 이미지]
 */
export async function generateImageWithGPT(
  prompt: string,
  options?: {
    size?: '1024x1024' | '1536x1024' | '1024x1536' | 'auto'
    quality?: 'low' | 'medium' | 'high' | 'auto'
    n?: number
    imageUrls?: string[] // [사용자 이미지 URL, 레퍼런스 이미지 URL]
  }
): Promise<GPTImageResult[]> {
  const startTime = Date.now()

  try {
    console.log('🎨 [fal-ai/gpt-image-1.5/edit] 이미지 생성 시작...')
    console.log('  - Prompt:', prompt.substring(0, 150) + '...')
    if (options?.imageUrls && options.imageUrls.length > 0) {
      console.log('  - 사용자 이미지 (첫 번째):', options.imageUrls[0].substring(0, 80) + '...')
      if (options.imageUrls.length > 1) {
        console.log('  - 레퍼런스 이미지 (두 번째):', options.imageUrls[1].substring(0, 80) + '...')
      }
    }

    const n = options?.n || 1
    const images: GPTImageResult[] = []

    // fal-ai edit 모델은 한 번에 1개씩 생성, n개 요청시 병렬 처리
    const generateSingle = async (): Promise<GPTImageResult> => {
      const input: any = {
        prompt: prompt,
        image_size: options?.size || '1024x1536',
        quality: options?.quality || 'high',
      }

      // image_urls 배열로 전달 (첫 번째: 사용자 이미지, 두 번째: 레퍼런스 이미지)
      if (options?.imageUrls && options.imageUrls.length > 0) {
        input.image_urls = options.imageUrls
      }

      const result = await fal.subscribe('fal-ai/gpt-image-1.5/edit', {
        input: input,
        logs: true,
      })

      // fal-ai 응답에서 이미지 URL 추출
      const data = result.data as { images?: Array<{ url: string }> }
      if (data.images && data.images.length > 0) {
        return {
          url: data.images[0].url,
          revised_prompt: prompt,
        }
      }
      throw new Error('fal-ai 응답에 이미지가 없습니다.')
    }

    // n개 이미지 병렬 생성
    const promises = Array(n).fill(null).map(() => generateSingle())
    const results = await Promise.all(promises)
    images.push(...results)

    const generationTime = Date.now() - startTime
    console.log(`  - 생성 완료: ${generationTime}ms`)

    console.log(`✅ [fal-ai/gpt-image-1.5/edit] ${images.length}개 이미지 생성 완료`)
    return images
  } catch (error) {
    console.error('❌ [fal-ai/gpt-image-1.5/edit] 이미지 생성 오류:', error)
    throw error
  }
}

/**
 * OpenAI 연결 테스트
 */
export async function testOpenAIConnection(): Promise<boolean> {
  try {
    const response = await getOpenAI().models.list()
    console.log('✅ OpenAI 연결 성공')
    return true
  } catch (error) {
    console.error('❌ OpenAI 연결 실패:', error)
    return false
  }
}

