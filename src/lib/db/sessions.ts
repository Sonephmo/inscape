import { supabaseAdmin, Session } from '@/lib/supabase/client'

/**
 * 새로운 세션 생성
 */
export async function createSession(data: {
  user_nickname?: string
  age_group?: string
  gender?: string
  interests?: string[]
  ip_address?: string
  user_agent?: string
  device_type?: string
}): Promise<Session | null> {
  try {
    const { data: session, error } = await supabaseAdmin
      .from('sessions')
      .insert([
        {
          user_nickname: data.user_nickname || null,
          age_group: data.age_group || null,
          gender: data.gender || null,
          interests: data.interests || null,
          ip_address: data.ip_address || null,
          user_agent: data.user_agent || null,
          device_type: data.device_type || null,
          status: 'active',
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Error creating session:', error)
      return null
    }

    return session
  } catch (error) {
    console.error('Exception creating session:', error)
    return null
  }
}

/**
 * 세션 ID로 조회
 */
export async function getSessionById(sessionId: string): Promise<Session | null> {
  try {
    const { data: session, error } = await supabaseAdmin
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (error) {
      console.error('Error fetching session:', error)
      return null
    }

    return session
  } catch (error) {
    console.error('Exception fetching session:', error)
    return null
  }
}

/**
 * 세션 상태 업데이트
 */
export async function updateSessionStatus(
  sessionId: string,
  status: 'active' | 'completed' | 'expired'
): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('sessions')
      .update({ status })
      .eq('id', sessionId)

    if (error) {
      console.error('Error updating session status:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception updating session status:', error)
    return false
  }
}

/**
 * 세션 정보 업데이트
 */
export async function updateSession(
  sessionId: string,
  data: Partial<{
    user_nickname: string
    age_group: string
    gender: string
    interests: string[]
  }>
): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('sessions')
      .update(data)
      .eq('id', sessionId)

    if (error) {
      console.error('Error updating session:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception updating session:', error)
    return false
  }
}

/**
 * 만료된 세션 정리
 */
export async function expireOldSessions(): Promise<number> {
  try {
    const { data, error } = await supabaseAdmin
      .from('sessions')
      .update({ status: 'expired' })
      .lt('expires_at', new Date().toISOString())
      .eq('status', 'active')
      .select()

    if (error) {
      console.error('Error expiring sessions:', error)
      return 0
    }

    return data?.length || 0
  } catch (error) {
    console.error('Exception expiring sessions:', error)
    return 0
  }
}

/**
 * 세션이 유효한지 확인
 */
export async function isSessionValid(sessionId: string): Promise<boolean> {
  const session = await getSessionById(sessionId)

  if (!session) return false
  if (session.status !== 'active') return false

  const expiresAt = new Date(session.expires_at)
  const now = new Date()

  return expiresAt > now
}

/**
 * 세션 삭제 (개발/테스트용)
 */
export async function deleteSession(sessionId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('sessions')
      .delete()
      .eq('id', sessionId)

    if (error) {
      console.error('Error deleting session:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception deleting session:', error)
    return false
  }
}

