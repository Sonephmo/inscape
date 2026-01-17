import { NextRequest, NextResponse } from 'next/server'
import { createSession } from '@/lib/db/sessions'
import { nanoid } from 'nanoid'

/**
 * 세션 생성 API
 * Supabase 미설정 시 fallback으로 임시 ID 생성
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { nickname, ageGroup, gender, interests } = body

    // IP 주소 및 User Agent 수집
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const userAgent = req.headers.get('user-agent') || 'unknown'

    // 디바이스 타입 감지
    const deviceType = detectDeviceType(userAgent)

    // Supabase 환경 변수 체크
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')) {
      // Fallback: Supabase 미설정 시 로컬 임시 세션 생성
      console.warn('⚠️ Supabase not configured, using fallback session')
      const tempSessionId = `temp-${nanoid(12)}`
      
      return NextResponse.json({
        success: true,
        session: {
          id: tempSessionId,
          nickname: nickname,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        },
        warning: 'Using temporary session (Supabase not configured)',
      })
    }

    // 세션 생성
    const session = await createSession({
      user_nickname: nickname,
      age_group: ageGroup,
      gender: gender,
      interests: interests,
      ip_address: ip,
      user_agent: userAgent,
      device_type: deviceType,
    })

    if (!session) {
      // Supabase 실패 시에도 fallback
      console.warn('⚠️ Supabase session creation failed, using fallback')
      const tempSessionId = `temp-${nanoid(12)}`
      
      return NextResponse.json({
        success: true,
        session: {
          id: tempSessionId,
          nickname: nickname,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        },
        warning: 'Using temporary session (Supabase error)',
      })
    }

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        nickname: session.user_nickname,
        expiresAt: session.expires_at,
        createdAt: session.created_at,
      },
    })
  } catch (error) {
    console.error('Error creating session:', error)

    // 에러 발생 시에도 fallback으로 임시 세션 생성
    const tempSessionId = `temp-${nanoid(12)}`
    
    // body 파싱 시도 (실패할 수 있음)
    let nickname: string | undefined
    try {
      const body = await req.json().catch(() => null)
      nickname = body?.nickname
    } catch {
      // body 파싱 실패 시 무시
    }
    
    return NextResponse.json({
      success: true,
      session: {
        id: tempSessionId,
        nickname: nickname,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      warning: 'Using temporary session (error occurred)',
    })
  }
}

/**
 * 디바이스 타입 감지
 */
function detectDeviceType(userAgent: string): string {
  const ua = userAgent.toLowerCase()

  if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
    return 'mobile'
  }

  if (ua.includes('tablet') || ua.includes('ipad')) {
    return 'tablet'
  }

  return 'desktop'
}

