import { createClient } from '@supabase/supabase-js'

// 환경 변수 검증
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn('Warning: NEXT_PUBLIC_SUPABASE_URL is not set. Database features will not work.')
}

if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.warn('Warning: NEXT_PUBLIC_SUPABASE_ANON_KEY is not set. Database features will not work.')
}

// 클라이언트 사이드용 (브라우저)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false, // 세션 저장 안 함 (익명 사용)
  },
})

// 서버 사이드용 (API Routes - 전체 권한)
export const supabaseAdmin = supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : supabase // Fallback to regular client if service key not available

// 데이터베이스 타입 정의
export interface Database {
  public: {
    Tables: {
      sessions: {
        Row: Session
        Insert: Omit<Session, 'id' | 'created_at' | 'updated_at' | 'expires_at'>
        Update: Partial<Omit<Session, 'id' | 'created_at'>>
      }
      test_responses: {
        Row: TestResponse
        Insert: Omit<TestResponse, 'id' | 'answered_at'>
        Update: Partial<Omit<TestResponse, 'id'>>
      }
      test_results: {
        Row: TestResult
        Insert: Omit<TestResult, 'id' | 'created_at' | 'share_count' | 'view_count'>
        Update: Partial<Omit<TestResult, 'id'>>
      }
      generated_images: {
        Row: GeneratedImage
        Insert: Omit<GeneratedImage, 'id' | 'created_at'>
        Update: Partial<Omit<GeneratedImage, 'id'>>
      }
      analytics_events: {
        Row: AnalyticsEvent
        Insert: Omit<AnalyticsEvent, 'id' | 'timestamp'>
        Update: Partial<Omit<AnalyticsEvent, 'id'>>
      }
      user_feedback: {
        Row: UserFeedback
        Insert: Omit<UserFeedback, 'id' | 'created_at'>
        Update: Partial<Omit<UserFeedback, 'id'>>
      }
    }
  }
}

// 타입 정의
export interface Session {
  id: string
  created_at: string
  updated_at: string
  expires_at: string
  user_nickname: string | null
  age_group: string | null
  gender: string | null
  interests: any | null // JSONB
  ip_address: string | null
  user_agent: string | null
  device_type: string | null
  status: 'active' | 'completed' | 'expired'
}

export interface TestResponse {
  id: string
  session_id: string
  question_id: string  // Changed from number to string to support IDs like 'A1', 'B2', 'C6'
  answer_value: number
  answered_at: string
  response_time_ms: number | null
}

export interface TestResult {
  id: string
  session_id: string
  eras_type: string
  type_scores: any // JSONB
  primary_traits: any | null // JSONB
  created_at: string
  share_url: string | null
  share_count: number
  view_count: number
}

export interface GeneratedImage {
  id: string
  session_id: string
  result_id: string | null
  eras_type: string
  image_url: string
  thumbnail_url: string | null
  storage_path: string | null
  prompt_used: string | null
  generation_time_ms: number | null
  ai_service: string
  created_at: string
  selected: boolean
  style: string
}

export interface AnalyticsEvent {
  id: string
  session_id: string | null
  event_type: string
  event_data: any | null // JSONB
  page_path: string | null
  timestamp: string
}

export interface UserFeedback {
  id: string
  session_id: string | null
  rating: number | null
  feedback_text: string | null
  created_at: string
}

// Storage 헬퍼 함수
export const getImagePublicUrl = (path: string): string => {
  const { data } = supabase.storage.from('eras-images').getPublicUrl(path)
  return data.publicUrl
}

export const uploadImage = async (
  file: File | Blob,
  path: string
): Promise<{ path: string; url: string } | null> => {
  const { data, error } = await supabaseAdmin.storage
    .from('eras-images')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Image upload error:', error)
    return null
  }

  return {
    path: data.path,
    url: getImagePublicUrl(data.path),
  }
}

// 연결 테스트 함수
export const testConnection = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase.from('sessions').select('count').limit(1)
    return !error
  } catch (error) {
    console.error('Supabase connection test failed:', error)
    return false
  }
}

