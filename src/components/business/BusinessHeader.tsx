// 대표님용 페이지(홈 · AX 상세 안내)가 함께 쓰는 헤더.
// 헤더는 폭이 빠듯해 한 번 어긋나면 가로 스크롤이 생기므로, 두 페이지가 같은 코드를 쓰게 한다.
import type { MouseEventHandler } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../BrandLogo'
import HeaderAccount from '../account/HeaderAccount'
import { useSavedItems } from '../../lib/savedItems'

export type BusinessNavLink = { href: string; label: string }

export default function BusinessHeader({
  navLinks,
  historyCount,
  isPreviewEmbedded,
  onOpenPreview,
  diagnosisHref = '/business-diagnosis',
  onConsult,
}: {
  navLinks: readonly BusinessNavLink[]
  historyCount: number
  isPreviewEmbedded: boolean
  onOpenPreview: () => void
  /** 진단 CTA 목적지 — 트랙 페이지는 ?interest= 를 붙여 유입을 구분한다 */
  diagnosisHref?: string
  /** 있으면 머리글에 [상담 신청] — 폰 첫 화면에서도 바로 누를 수 있게(2주 기술사업 빌드 머리글과 같은 모양) */
  onConsult?: () => void
}) {
  const { cart } = useSavedItems()

  // 로고는 두 단계로 동작한다 — 아래에 있으면 먼저 맨 위로, 이미 맨 위면 처음 선택화면으로 나간다.
  const onLogoClick: MouseEventHandler<HTMLAnchorElement> = (e) => {
    if (window.scrollY > 8) {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#FBFAF7]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-5 lg:gap-6">
        {/* 태그라인은 그대로 두되, 폰에서는 짧은 판(Business AX Company)을 온전히 보여 준다 */}
        {/* 아주 좁은 화면(320px)에서는 남은 폭만큼만 차지하고 태그라인이 …로 줄어든다 */}
        <BrandLogo
          to="/"
          onClick={onLogoClick}
          ariaLabel="미래에이아이랩 — 누르면 맨 위로, 맨 위에서 한 번 더 누르면 처음 선택화면으로"
          className={`min-w-0 shrink! sm:max-w-none ${onConsult ? 'max-w-[calc(100vw-232px)]' : 'max-w-[calc(100vw-148px)]'}`}
          imgClassName="h-9 max-w-[132px] sm:h-11 sm:max-w-[196px] lg:h-12 lg:max-w-[224px]"
          taglineClassName="text-[0.64rem]! tracking-[0.14em]! max-[374px]:tracking-[0.04em]! sm:text-[0.7rem]! sm:tracking-[0.16em]!"
        />
        {/* 헤더 폭이 빠듯해 xl 이상에서 핵심 3개만 보인다. 나머지는 햄버거 메뉴에 있다. */}
        <nav aria-label="주요 메뉴" className="hidden shrink-0 items-center gap-6 whitespace-nowrap text-[0.98rem] font-medium text-[#4A535D] xl:flex">
          {navLinks.map((l) => (
            <Link key={l.href} to={l.href} className="relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-[#C99257] after:transition-transform hover:text-[#0B0E12] hover:after:scale-x-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-2.5">
          {historyCount > 0 && (
            <Link to="/business-diagnosis/results" className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F3D9C8] bg-[#F3D9C8]/55 px-3 py-1.5 text-[1.0rem] font-bold text-[#171B20] transition-colors hover:bg-[#F3D9C8] xl:inline-flex">
              내 진단 결과 <b>{historyCount}</b>
            </Link>
          )}
          {cart.length > 0 && (
            <Link to="/saved" aria-label={`장바구니 ${cart.length}개 보기`} className="relative grid h-10 w-10 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="9" cy="20" r="1.4" /><circle cx="17.5" cy="20" r="1.4" /><path d="M2.5 3.5h2.5l2.6 12h10.7l2.2-8.5H6" /></svg>
              <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">{cart.length > 99 ? '99+' : cart.length}</span>
            </Link>
          )}
          {onConsult && (
            <button
              type="button"
              data-header-consult
              onClick={onConsult}
              className="inline-flex min-h-9 items-center whitespace-nowrap rounded-full bg-[#D47A4A] px-3.5 text-[0.86rem] font-bold text-[#171B20] shadow-sm transition-colors hover:bg-[#E8B89A] sm:min-h-10 sm:px-4 sm:text-[0.98rem]"
            >
              상담 신청
            </button>
          )}
          {/* 헤더는 폭이 빠듯해 Primary 라벨을 줄여 쓴다 — 태블릿(lg 미만)은 '서비스 찾기', PC 는 '우리 회사에 맞는 서비스 찾기' */}
          <Link to={diagnosisHref} className={`hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-[#171B20] px-4 py-2 text-[1.2rem] font-semibold text-[#F4F1EC] shadow-sm transition-colors hover:bg-[#0B0E12] sm:text-[1rem] ${onConsult ? 'lg:inline-flex' : 'sm:inline-flex'}`}>{/* [상담 신청]이 함께 있으면 폭이 모자라 1536px 이상에서만 앞말을 붙인다 */}<span className={onConsult ? 'hidden 2xl:inline' : 'hidden lg:inline'}>우리 회사에 맞는</span>서비스 찾기 <span aria-hidden className="text-[#E6C396]">→</span></Link>
          {/* 화면 미리보기 — 떠다니지 않고 헤더 안, 햄버거 옆에 둔다 */}
          {!isPreviewEmbedded && (
            <button
              type="button"
              onClick={onOpenPreview}
              aria-label="PC·스마트폰 화면 미리보기"
              title="PC ↔ 스마트폰 화면 미리보기"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10 text-[#343B44] transition-colors hover:border-[#C99257]/60 hover:bg-white xl:h-auto xl:w-auto xl:px-3 xl:py-1.5 xl:text-[0.86rem] xl:font-semibold"
            >
              {/* xl 미만은 아이콘만 — 모바일은 로고 태그라인 자리를, PC 는 헤더 폭을 아낀다 */}
              <svg viewBox="0 0 24 24" className="h-[19px] w-[19px] xl:hidden" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="1.5" y="4" width="13" height="9.5" rx="1.4" />
                <path d="M5 17h6" />
                <rect x="16.5" y="9" width="6" height="11" rx="1.4" />
              </svg>
              <span className="hidden xl:inline">PC ↔ 스마트폰</span>
            </button>
          )}
          <HeaderAccount variant="business" />
        </div>
      </div>
    </header>
  )
}
