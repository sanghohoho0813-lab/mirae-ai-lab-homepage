// 로그인 기능이 켜져 있는지, 로그인 도구를 지금 받아야 하는지만 알려 준다 — 도구(supabase, 200KB) 자체는 여기서 받지 않는다.
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/** supabase 가 로그인 상태를 적어 두는 이름 (sb-<프로젝트>-auth-token) */
export const isSessionKey = (key: string | null) => /^sb-.+-auth-token/.test(key ?? '')

/** 로그인한 적이 있거나(브라우저에 남은 기록), 로그인하고 돌아오는 주소인가 — 아니면 로그인 도구를 받을 필요가 없다 */
export function hasLoginTrace(): boolean {
  if (window.location.pathname.startsWith('/auth/')) return true
  // 구글 · 카카오 로그인, 이메일 확인 링크가 돌아올 때 붙는 값
  if (/[?#&](code|access_token|refresh_token|token_hash|error|error_code|error_description)=/.test(window.location.search + window.location.hash)) return true
  try {
    return Object.keys(window.localStorage).some(isSessionKey)
  } catch {
    return false // 저장소가 막힌 브라우저 — 로그인이 남아 있을 수 없다
  }
}
