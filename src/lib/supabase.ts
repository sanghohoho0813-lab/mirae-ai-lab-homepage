// 미래 AI 랩 — Supabase 클라이언트.
// 환경변수(VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)가 없으면 client=null 로 두어
// 앱이 깨지지 않게 하고, 화면에서 "환경변수 미설정" 안내를 보여줍니다.
// ⚠️ 용량이 커서(200KB) 모든 화면이 쓰는 파일에서는 import 하지 않는다 — auth.tsx 가 필요할 때 받는다.
//    회원 · 관리자 화면(따로 나뉜 파일)에서는 그대로 import 해도 된다.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './supabaseConfig'

export const supabase: SupabaseClient | null = isSupabaseConfigured && typeof window !== 'undefined' // 빌드 때 미리 그리기에서는 만들지 않는다
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      // PKCE — OAuth(구글·카카오) code 교환 방식. /auth/callback 에서 세션이 확립됩니다.
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
    })
  : null
