// 로그인 사용자가 /login · /signup 에 접근하면 역할별 홈(또는 온보딩)으로 보낸다.
// 단, 페이지에서 '지금 막' 로그인/가입이 진행되는 경우(진입 시엔 게스트였던 경우)는
// 페이지 자체 흐름(약관·complete·확인메일)을 방해하지 않도록 리다이렉트하지 않는다.
// 로그인한 적이 있는데 로그인 도구를 못 받은 경우(인터넷 불안정)는 회원 화면들이 모두 여기로 보낸다 → 로그인 칸 대신 '다시 열기'를 보여 주고,
// 다시 받아지면 원래 가려던 화면(next)으로 돌려보낸다.
import { useEffect, useRef, type ReactNode } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { roleHome, sanitizeNext } from '../../lib/authRouting'

export default function GuestOnly({ children }: { children: ReactNode }) {
  const { loading, unreachable, user, needsOnboarding, roles, memberType, prepare } = useAuth()
  // 곧 로그인할 화면 — 버튼을 누르기 전에 로그인 도구를 받아 둔다
  useEffect(prepare, [prepare])
  const [searchParams] = useSearchParams()
  const next = sanitizeNext(searchParams.get('next'))

  // 인증 로딩이 끝난 첫 시점에 '진입 당시 게스트였는지'를 1회 기록
  const wasGuestAtEntry = useRef<boolean | null>(null)
  if (wasGuestAtEntry.current === null && !loading && !unreachable) {
    wasGuestAtEntry.current = !user
  }

  if (unreachable && !user) {
    return (
      <main className="grid min-h-dvh place-items-center bg-slate-50 px-5 [word-break:keep-all]">
        <div role="alert" className="w-full max-w-[440px] rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-black text-slate-900">인터넷 연결이 불안정해요</h1>
          <p className="mt-2 text-base leading-relaxed text-slate-600">로그인 정보를 불러오지 못했어요. 연결을 확인하고 다시 열어 주세요.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-base font-semibold text-white hover:bg-slate-700"
          >
            다시 열기
          </button>
        </div>
      </main>
    )
  }
  if (loading) return <>{children}</>
  // 이미 로그인된 채로 방문한 경우에만 리다이렉트
  if (user && wasGuestAtEntry.current === false) {
    if (needsOnboarding) return <Navigate to="/auth/onboarding" replace />
    return <Navigate to={next ?? roleHome(roles, memberType)} replace />
  }
  return <>{children}</>
}
