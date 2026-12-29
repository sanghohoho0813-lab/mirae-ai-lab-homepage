// 미래 AI 랩 — Supabase Auth 기반 인증 컨텍스트.
// - 하나의 계정 + 복수 역할(user_roles: ceo/consultant/admin). profiles.role='admin' 기존 호환 유지.
// - OAuth(구글·카카오)는 PKCE + /auth/callback 복귀. 신규 사용자는 /auth/onboarding 에서 가입 완료.
// - 환경변수 미설정(supabase=null) 시 configured=false 로 두고 화면에서 안내합니다.
// - 로그인 도구(supabase, 200KB)는 필요할 때만 받습니다: 로그인한 적이 있는 브라우저 · 로그인하고 돌아온 주소 ·
//   로그인/가입 화면 · 버튼을 누른 때. 처음 온 손님(대부분)은 받지 않아 첫 화면이 빨리 움직입니다.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session, SupabaseClient, User } from '@supabase/supabase-js'
import { hasLoginTrace, isSessionKey, isSupabaseConfigured } from './supabaseConfig'
import type { MemberType, Profile } from './platform'
import { whenTakenOver } from './prerendered'
import { oauthRedirectUrl, resetPasswordRedirectUrl, type AppRole } from './authRouting'

export type OAuthProvider = 'google' | 'kakao'

export type SignupInput = {
  /** 이름·휴대폰은 본인인증(PASS) 결과값 — 사용자가 임의 입력하지 않습니다 */
  name: string
  phone: string
  email: string
  password: string
  memberType: MemberType
  organization?: string
}

export type AuthResult = { ok: boolean; error?: string; needsEmailConfirm?: boolean }

export type OnboardingStatus = 'pending' | 'identity_required' | 'email_verification_required' | 'completed'

type AuthValue = {
  configured: boolean
  loading: boolean
  /** 로그인한 적은 있는데 로그인 도구를 못 받아(인터넷 불안정) 로그인 상태를 모른다 — 손님으로 여기면 안 된다 */
  unreachable: boolean
  user: User | null
  profile: Profile | null
  /** 복수 역할 (user_roles). profiles.role='admin' 은 admin 으로 흡수 */
  roles: AppRole[]
  hasRole: (role: AppRole) => boolean
  isAdmin: boolean
  /** 호환 — 단일 member_type (기존 화면용) */
  memberType: MemberType | null
  phoneVerified: boolean
  identityVerified: boolean
  onboardingStatus: OnboardingStatus | null
  /** 로그인했지만 가입(온보딩) 미완료 — /auth/onboarding 필요 */
  needsOnboarding: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (input: SignupInput) => Promise<AuthResult>
  signInWithOAuth: (provider: OAuthProvider, next?: string | null) => Promise<AuthResult>
  resetPassword: (email: string) => Promise<AuthResult>
  updatePassword: (newPassword: string) => Promise<AuthResult>
  resendConfirmEmail: (email: string) => Promise<AuthResult>
  getAccessToken: () => Promise<string | null>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  /** 로그인 도구를 미리 받아 둔다 — 로그인 · 가입 화면이 열릴 때 부른다 */
  prepare: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

// 카카오 OAuth 추가 scope (공백 구분, 선택).
// ⚠️ 중요: Supabase(GoTrue) 관리형 Kakao provider 는 account_email·profile_image·profile_nickname 을
//    기본으로 '강제' 요청하며, 클라이언트의 options.scopes 로는 이 기본 scope(특히 account_email)를
//    제거할 수 없습니다(추가만 가능). 따라서 KOE205(요청 scope 미설정)의 근본 해결은 코드가 아니라
//    카카오 콘솔에서 '요청되는 동의항목을 유효하게' 만드는 것입니다(docs/AUTH_IDENTITY_SETUP.md 참고).
//    이 값은 기본 3개 외에 '추가' scope 가 필요할 때만 사용합니다(기본값 없음 → 미전송).
const KAKAO_OAUTH_SCOPES = ((import.meta.env.VITE_KAKAO_OAUTH_SCOPES as string | undefined) ?? '').trim()

/** 로그인 도구 받기 — 여러 번 불러도 한 번만 받고, 못 받았으면 다음에 다시 받는다 */
let loadingClient: Promise<SupabaseClient | null> | null = null
function loadSupabase(): Promise<SupabaseClient | null> {
  loadingClient ??= import('./supabase').then(
    // 배포 직후 파일이 바뀌어 새로고침이 시작되면 빈 값이 온다(main.tsx) — 새로고침될 때까지 기다린다
    (m) => (m ? m.supabase : new Promise<never>(() => {})),
    (e) => {
      loadingClient = null
      throw e
    },
  )
  return loadingClient
}
// 로그인한 적이 있으면 화면을 그리는 동안 미리 받기 시작한다
if (typeof window !== 'undefined' && isSupabaseConfigured && hasLoginTrace()) loadSupabase().catch(() => {})

const NOT_CONFIGURED: AuthResult = { ok: false, error: 'Supabase 환경변수가 설정되지 않았습니다.' }
const NOT_LOADED: AuthResult = { ok: false, error: '인터넷 연결이 불안정합니다. 잠시 후 다시 시도해주세요.' }

/** 틀린 정보가 아니라 서버에 닿지 못한 오류인가(도구가 오류를 던지지 않고 값으로 돌려준다) */
const offlineError = (e: { name?: string } | null) => e?.name === 'AuthRetryableFetchError'

async function loadProfile(supabase: SupabaseClient, userId: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  return (data as Profile | null) ?? null
}

async function loadRoles(supabase: SupabaseClient, userId: string): Promise<AppRole[]> {
  try {
    const { data, error } = await supabase.from('user_roles').select('role').eq('user_id', userId)
    if (error) return [] // user_roles 미시드 환경 — member_type 폴백 사용
    return ((data ?? []) as { role: string }[])
      .map((r) => r.role)
      .filter((r): r is AppRole => r === 'ceo' || r === 'consultant' || r === 'admin')
  } catch {
    return []
  }
}

function mapAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) {
    return '이 소셜 로그인은 아직 설정 중입니다. 이메일 로그인을 이용해주세요.'
  }
  if (m.includes('already') || m.includes('registered')) return '이미 가입된 이메일입니다. 로그인해 주세요.'
  if (m.includes('invalid login')) return '이메일 또는 비밀번호가 올바르지 않습니다.'
  if (m.includes('email not confirmed')) return '이메일 인증이 필요합니다. 메일함을 확인해 주세요.'
  if (m.includes('rate limit') || m.includes('too many')) return '요청이 많습니다. 잠시 후 다시 시도해주세요.'
  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.'
}

/** onboarding_status 가 없던(마이그레이션 전) 프로필 호환 판정 */
function resolveOnboarding(profile: Profile | null): OnboardingStatus | null {
  if (!profile) return null
  const raw = (profile as Record<string, unknown>).onboarding_status
  if (raw === 'pending' || raw === 'identity_required' || raw === 'email_verification_required' || raw === 'completed') {
    return raw
  }
  // 마이그레이션 전 데이터: member_type 이 있으면 가입 완료로 간주(기존 회원 보호)
  return profile.member_type ? 'completed' : 'pending'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // 로그인한 적이 없으면 확인할 것이 없다(빌드 때 미리 그리기에서도 손님으로 그린다)
  const [loading, setLoading] = useState(() => isSupabaseConfigured && typeof window !== 'undefined' && hasLoginTrace())
  const [unreachable, setUnreachable] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [roles, setRoles] = useState<AppRole[]>([])

  /** 로그인 도구에 연결 — 지금 로그인 상태를 읽고, 바뀌면 따라간다. 여러 번 불러도 한 번만 연결한다(앱이 열려 있는 동안 끊지 않는다) */
  const link = useRef<Promise<SupabaseClient | null> | null>(null)
  const connect = useCallback((): Promise<SupabaseClient | null> => {
    if (!isSupabaseConfigured) return Promise.resolve(null)
    link.current ??= loadSupabase().then(
      async (supabase) => {
        if (!supabase) return null
        await whenTakenOver()
        const sync = async (session: Session | null) => {
          const u = session?.user ?? null
          setUser(u)
          if (u) {
            const [p, r] = await Promise.all([loadProfile(supabase, u.id), loadRoles(supabase, u.id)])
            setProfile(p)
            setRoles(r)
            setUnreachable(false)
          } else {
            setProfile(null)
            setRoles([])
          }
        }
        void supabase.auth
          .getSession()
          .then(async ({ data, error }) => {
            await sync(data.session)
            return offlineError(error)
          })
          .catch((e) => {
            console.error('[auth]', e)
            return false
          })
          .then((offline) => {
            setUnreachable(offline && hasLoginTrace())
            setLoading(false)
          })
        supabase.auth.onAuthStateChange((_event, session) => {
          void sync(session)
        })
        return supabase
      },
      (e) => {
        link.current = null
        setUnreachable(hasLoginTrace())
        setLoading(false)
        throw e
      },
    )
    return link.current
  }, [])

  const prepare = useCallback(() => {
    connect().catch(() => {}) // 못 받으면 버튼을 누를 때 다시 받는다
  }, [connect])

  useEffect(() => {
    // 로그인한 적이 없는 손님은 여기서 끝 — 로그인 도구를 받지 않는다
    if (hasLoginTrace()) prepare()
    // 다른 탭에서 로그인하면 이 탭도 따라간다
    const onStorage = (e: StorageEvent) => {
      if (isSessionKey(e.key) && e.newValue) prepare()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [prepare])

  const refreshProfile = useCallback(async () => {
    const supabase = user && (await connect().catch(() => null))
    if (user && supabase) {
      const [p, r] = await Promise.all([loadProfile(supabase, user.id), loadRoles(supabase, user.id)])
      setProfile(p)
      setRoles(r)
    }
  }, [user, connect])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const supabase = await connect().catch(() => undefined)
    if (!supabase) return supabase === null ? NOT_CONFIGURED : NOT_LOADED
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) return { ok: false, error: mapAuthError(error.message) }
    if (data.user) {
      // last_login 갱신 — 컬럼 미존재(마이그레이션 전) 환경에서도 로그인 자체는 성공 유지
      await supabase.from('profiles').update({ last_login_at: new Date().toISOString(), last_login_provider: 'email' }).eq('id', data.user.id)
        .then(async (r) => {
          if (r.error) await supabase.from('profiles').update({ last_login_at: new Date().toISOString() }).eq('id', data.user!.id)
        })
      const [p, r] = await Promise.all([loadProfile(supabase, data.user.id), loadRoles(supabase, data.user.id)])
      setProfile(p)
      setRoles(r)
    }
    return { ok: true }
  }, [connect])

  const signUp = useCallback(async (input: SignupInput): Promise<AuthResult> => {
    const supabase = await connect().catch(() => undefined)
    if (!supabase) return supabase === null ? NOT_CONFIGURED : NOT_LOADED
    if ((input.password ?? '').length < 8) {
      return { ok: false, error: '비밀번호는 8자 이상이어야 합니다.' }
    }
    if (input.phone) {
      const { data: exists } = await supabase.rpc('phone_exists', { p: input.phone.trim() })
      if (exists === true) return { ok: false, error: '이 휴대폰 번호로 가입된 계정이 있습니다. 기존 방식으로 로그인해주세요.' }
    }
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          name: input.name.trim(),
          phone: input.phone.trim(),
          organization: (input.organization ?? '').trim(),
          member_type: input.memberType,
        },
      },
    })
    if (error) return { ok: false, error: mapAuthError(error.message) }
    if (!data.session) return { ok: true, needsEmailConfirm: true }
    if (data.user) setProfile(await loadProfile(supabase, data.user.id))
    return { ok: true }
  }, [connect])

  const signInWithOAuth = useCallback(async (provider: OAuthProvider, next?: string | null): Promise<AuthResult> => {
    const supabase = await connect().catch(() => undefined)
    if (!supabase) return supabase === null ? NOT_CONFIGURED : NOT_LOADED
    // 이미 로그인된 상태의 중복 OAuth 요청 방지
    const { data: cur } = await supabase.auth.getSession()
    if (cur.session) return { ok: true }
    // 카카오 '추가' scope 만 옵션으로 전달(있을 때만). account_email 제거는 코드로 불가(콘솔에서 해결).
    // Google 은 기본값 유지(변경 금지).
    const options: { redirectTo: string; scopes?: string } = { redirectTo: oauthRedirectUrl(next) }
    if (provider === 'kakao' && KAKAO_OAUTH_SCOPES) options.scopes = KAKAO_OAUTH_SCOPES
    const { error } = await supabase.auth.signInWithOAuth({ provider, options })
    if (error) return { ok: false, error: mapAuthError(error.message) }
    return { ok: true } // 브라우저가 provider 로 리다이렉트됨
  }, [connect])

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    const supabase = await connect().catch(() => undefined)
    if (!supabase) return supabase === null ? NOT_CONFIGURED : NOT_LOADED
    // 계정 존재 여부를 노출하지 않기 위해 오류도 성공과 동일하게 응답(서버에 못 닿은 것만 알린다)
    const r = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: resetPasswordRedirectUrl() }).catch(() => null)
    return offlineError(r?.error ?? null) ? NOT_LOADED : { ok: true }
  }, [connect])

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    const supabase = await connect().catch(() => undefined)
    if (!supabase) return supabase === null ? NOT_CONFIGURED : NOT_LOADED
    if (newPassword.length < 8) return { ok: false, error: '비밀번호는 8자 이상이어야 합니다.' }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { ok: false, error: mapAuthError(error.message) }
    return { ok: true }
  }, [connect])

  const resendConfirmEmail = useCallback(async (email: string): Promise<AuthResult> => {
    const supabase = await connect().catch(() => undefined)
    if (!supabase) return supabase === null ? NOT_CONFIGURED : NOT_LOADED
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() })
    if (error) return { ok: false, error: mapAuthError(error.message) }
    return { ok: true }
  }, [connect])

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    // 로그인한 적이 없으면 받지 않는다
    if (!link.current && !hasLoginTrace()) return null
    const supabase = await connect().catch(() => null)
    if (!supabase) return null
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token ?? null
  }, [connect])

  const signOut = useCallback(async () => {
    const supabase = await connect().catch(() => null)
    if (supabase) await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setRoles([])
  }, [connect])

  const value = useMemo<AuthValue>(() => {
    const isAdmin = profile?.role === 'admin' || roles.includes('admin')
    // member_type 폴백 — user_roles 미시드 환경 호환
    const effectiveRoles: AppRole[] = [...roles]
    if (profile?.member_type === 'business' && !effectiveRoles.includes('ceo')) effectiveRoles.push('ceo')
    if (profile?.member_type === 'consultant' && !effectiveRoles.includes('consultant')) effectiveRoles.push('consultant')
    if (isAdmin && !effectiveRoles.includes('admin')) effectiveRoles.push('admin')
    const onboardingStatus = resolveOnboarding(profile)
    return {
      configured: isSupabaseConfigured,
      loading,
      unreachable,
      user,
      profile,
      roles: effectiveRoles,
      hasRole: (role: AppRole) => effectiveRoles.includes(role),
      isAdmin,
      memberType: (profile?.member_type as MemberType | null | undefined) ?? null,
      phoneVerified: profile?.phone_verified === true,
      identityVerified: profile?.identity_verified === true,
      onboardingStatus,
      // 관리자는 온보딩 미완료로 접근이 막히지 않도록 예외
      needsOnboarding: Boolean(user && profile && onboardingStatus !== 'completed' && !isAdmin),
      signIn,
      signUp,
      signInWithOAuth,
      resetPassword,
      updatePassword,
      resendConfirmEmail,
      getAccessToken,
      signOut,
      refreshProfile,
      prepare,
    }
  }, [loading, unreachable, user, profile, roles, signIn, signUp, signInWithOAuth, resetPassword, updatePassword, resendConfirmEmail, getAccessToken, signOut, refreshProfile, prepare])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
