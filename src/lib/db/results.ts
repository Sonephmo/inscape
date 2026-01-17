import { supabaseAdmin, TestResult } from '@/lib/supabase/client'
import { nanoid } from 'nanoid'

/**
 * 검사 결과 저장
 */
export async function saveResult(data: {
  session_id: string
  eras_type: string
  type_scores: any
  primary_traits?: any
}): Promise<TestResult | null> {
  try {
    console.log('💾 [saveResult] Creating result for session:', data.session_id)
    
    // 이미 결과가 있는지 확인 (중복 방지 - 방어적 체크)
    const existingResult = await getResultBySessionId(data.session_id)
    if (existingResult) {
      console.log('  ℹ️  Result already exists (race condition), returning it:', existingResult.id)
      return existingResult
    }

    // 고유한 공유 URL 생성
    const shareUrl = generateShareUrl()

    const { data: result, error } = await supabaseAdmin
      .from('test_results')
      .insert([
        {
          session_id: data.session_id,
          eras_type: data.eras_type,
          type_scores: data.type_scores,
          primary_traits: data.primary_traits || null,
          share_url: shareUrl,
        },
      ])
      .select()
      .single()

    if (error) {
      // 중복 키 오류인 경우 기존 결과 반환
      if (error.code === '23505') {
        console.log('  ℹ️  Duplicate key, fetching existing result...')
        const existing = await getResultBySessionId(data.session_id)
        if (existing) {
          return existing
        }
      }
      
      console.error('❌ [saveResult] Error saving result:', error)
      return null
    }

    console.log('✅ [saveResult] New result created:', result.id)
    return result
  } catch (error) {
    console.error('❌ [saveResult] Exception saving result:', error)
    return null
  }
}

/**
 * 결과 ID로 조회
 */
export async function getResultById(resultId: string): Promise<TestResult | null> {
  try {
    const { data: result, error } = await supabaseAdmin
      .from('test_results')
      .select('*')
      .eq('id', resultId)
      .single()

    if (error) {
      console.error('Error fetching result:', error)
      return null
    }

    return result
  } catch (error) {
    console.error('Exception fetching result:', error)
    return null
  }
}

/**
 * 세션 ID로 결과 조회
 */
export async function getResultBySessionId(sessionId: string): Promise<TestResult | null> {
  try {
    console.log('  🔍 [getResultBySessionId] Querying database for session:', sessionId)
    const { data: results, error } = await supabaseAdmin
      .from('test_results')
      .select('*')
      .eq('session_id', sessionId)
      .limit(1)

    if (error) {
      console.error('  ❌ [getResultBySessionId] Error fetching result by session:', error)
      return null
    }

    // 결과가 없으면 null 반환 (에러가 아님)
    if (!results || results.length === 0) {
      console.log('  ℹ️  [getResultBySessionId] No result found for session')
      return null
    }

    console.log('  ✅ [getResultBySessionId] Found result:', results[0].id)
    return results[0]
  } catch (error) {
    console.error('  ❌ [getResultBySessionId] Exception fetching result by session:', error)
    return null
  }
}

/**
 * 공유 URL로 결과 조회
 */
export async function getResultByShareUrl(shareUrl: string): Promise<TestResult | null> {
  try {
    const { data: result, error } = await supabaseAdmin
      .from('test_results')
      .select('*')
      .eq('share_url', shareUrl)
      .single()

    if (error) {
      console.error('Error fetching result by share URL:', error)
      return null
    }

    return result
  } catch (error) {
    console.error('Exception fetching result by share URL:', error)
    return null
  }
}

/**
 * 조회수 증가
 */
export async function incrementViewCount(resultId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin.rpc('increment_view_count', {
      result_id: resultId,
    })

    // RPC 함수가 없으면 직접 업데이트 (PGRST202 또는 42883 에러)
    if (error && (error.code === '42883' || error.code === 'PGRST202')) {
      console.log('RPC function not found, using direct UPDATE...')
      const result = await getResultById(resultId)
      if (!result) return false

      const { error: updateError } = await supabaseAdmin
        .from('test_results')
        .update({ view_count: result.view_count + 1 })
        .eq('id', resultId)

      if (updateError) {
        console.error('Error updating view count:', updateError)
        return false
      }

      return true
    }

    if (error) {
      console.error('Error incrementing view count:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception incrementing view count:', error)
    return false
  }
}

/**
 * 공유 횟수 증가
 */
export async function incrementShareCount(resultId: string): Promise<boolean> {
  try {
    const result = await getResultById(resultId)
    if (!result) return false

    const { error } = await supabaseAdmin
      .from('test_results')
      .update({ share_count: result.share_count + 1 })
      .eq('id', resultId)

    if (error) {
      console.error('Error incrementing share count:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception incrementing share count:', error)
    return false
  }
}

/**
 * ERAS 유형별 통계
 */
export async function getTypeStatistics(): Promise<{
  type: string
  count: number
}[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('test_results')
      .select('eras_type')

    if (error) {
      console.error('Error fetching type statistics:', error)
      return []
    }

    // 유형별로 카운트
    const typeCounts: { [key: string]: number } = {}
    data.forEach((result) => {
      typeCounts[result.eras_type] = (typeCounts[result.eras_type] || 0) + 1
    })

    return Object.entries(typeCounts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
  } catch (error) {
    console.error('Exception fetching type statistics:', error)
    return []
  }
}

/**
 * 최근 결과 조회
 */
export async function getRecentResults(limit: number = 10): Promise<TestResult[]> {
  try {
    const { data: results, error } = await supabaseAdmin
      .from('test_results')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching recent results:', error)
      return []
    }

    return results || []
  } catch (error) {
    console.error('Exception fetching recent results:', error)
    return []
  }
}

/**
 * 고유한 공유 URL 생성
 */
function generateShareUrl(): string {
  // 짧고 읽기 쉬운 ID 생성 (10자)
  return nanoid(10)
}

/**
 * 결과 삭제 (개발/테스트용)
 */
export async function deleteResult(resultId: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('test_results')
      .delete()
      .eq('id', resultId)

    if (error) {
      console.error('Error deleting result:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception deleting result:', error)
    return false
  }
}

