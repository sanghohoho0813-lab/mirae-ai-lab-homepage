import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import { businessInfo, legalLinks } from '../config/businessInfo'
import AccountMenu from './account/AccountMenu'

function BrandMark() {
  // 태그라인이 남은 폭만큼만 차지해야 폰(360px)에서 로그인·회원가입 버튼이 화면 밖으로 밀리지 않는다
  return (
    <BrandLogo
      to="/"
      className="min-w-0 max-w-[calc(100vw-200px)] shrink! sm:max-w-none"
      imgClassName="h-9 max-w-[150px] sm:h-11 sm:max-w-[204px]"
      taglineClassName="text-[0.64rem]! tracking-[0.14em]! sm:text-[0.7rem]! sm:tracking-[0.16em]!"
    />
  )
}

export default function PageShell({
  title,
  subtitle,
  compact = false,
  children,
}: {
  title: string
  subtitle?: string
  /** 인증 화면용 — 상단 여백 축소 + 제목 중앙 정렬(모바일 잘림 방지) */
  compact?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased [word-break:keep-all]">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
          <BrandMark />
          <nav aria-label="주요 메뉴" className="flex shrink-0 items-center gap-2 text-sm font-medium sm:gap-3">
            <Link to="/" className="hidden text-slate-600 transition-colors hover:text-slate-900 sm:inline">
              홈
            </Link>
            <AccountMenu />
          </nav>
        </div>
      </header>

      <main className={`mx-auto w-full max-w-6xl flex-1 px-5 sm:px-6 ${compact ? 'py-8 sm:py-10' : 'py-12 sm:py-16'}`}>
        <div className={compact ? 'mx-auto w-full max-w-[520px] text-center' : 'max-w-3xl'}>
          <h1 className={`font-bold tracking-tight text-slate-900 [word-break:keep-all] ${compact ? 'text-[1.6rem] leading-snug sm:text-3xl' : 'text-3xl sm:text-4xl'}`}>
            {title}
          </h1>
          {subtitle && <p className={`mt-3 leading-relaxed text-slate-600 ${compact ? 'text-base' : 'text-lg'}`}>{subtitle}</p>}
        </div>
        <div className={compact ? 'mt-7' : 'mt-10'}>{children}</div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <nav aria-label="약관 및 정책" className="-my-3 flex flex-wrap gap-x-4 text-sm font-semibold text-slate-600">
            {legalLinks.map((l) => (
              <Link key={l.to} to={l.to} className="inline-flex min-h-11 items-center transition-colors hover:text-slate-900">
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="mt-4 text-sm text-slate-500">
            {businessInfo.companyName} · 대표 {businessInfo.representative} · 사업자등록번호 {businessInfo.businessNumber}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            © {new Date().getFullYear()} {businessInfo.serviceName} · 미래경영지원센터
          </p>
        </div>
      </footer>
    </div>
  )
}
