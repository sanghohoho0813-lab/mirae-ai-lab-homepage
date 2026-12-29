// 없는 주소 — 홈으로 말없이 보내지 않고, 무슨 일인지 알려 주고 갈 곳을 고르게 한다(서버도 404 로 답한다: dist/404.html).
import { Link, useLocation } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import LegalFooter from '../components/LegalFooter'
import { consultLinks } from '../config/businessInfo'
import { NOT_FOUND_META } from '../data/routeMeta'
import { BUSINESS_CHOOSER_PATH, CLIENT_STORIES_PATH } from '../lib/businessRoutes'
import { usePageMeta } from '../lib/pageMeta'

const PLACES: readonly (readonly [to: string, title: string, desc: string])[] = [
  [BUSINESS_CHOOSER_PATH, '대표님 서비스', 'AX 구축 · 기술사업과 MVP'],
  [CLIENT_STORIES_PATH, '고객사 이야기', '실제로 해 드린 일'],
  ['/business-diagnosis', '1분 진단', '우리 회사는 어디부터 시작하면 좋을지'],
  ['/consultants', '컨설턴트 운영 OS', '컨설턴트이시라면'],
]

export default function NotFoundPage() {
  const { pathname } = useLocation()
  usePageMeta(NOT_FOUND_META.title, NOT_FOUND_META.desc, pathname)
  return (
    <div data-not-found className="flex min-h-dvh flex-col bg-[#FAFAF8] text-[#171B20] antialiased [word-break:keep-all]">
      <header className="mx-auto w-full max-w-3xl px-5 pt-5 sm:px-6 sm:pt-7">
        <BrandLogo to="/" imgClassName="h-10 max-w-[190px] sm:h-12 sm:max-w-[220px]" />
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-6 sm:py-20">
        <p className="text-[0.95rem] font-bold text-[#B4532A]">404</p>
        <h1 className="mt-2 text-[1.7rem] font-black leading-snug tracking-tight sm:text-[2.2rem]">페이지를 찾을 수 없어요</h1>
        <p className="mt-3 text-[1.02rem] leading-relaxed text-[#56606B] sm:text-[1.08rem]">
          주소가 바뀌었거나 없어진 페이지예요. 아래에서 찾으시는 내용을 골라 주세요.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {PLACES.map(([to, title, desc]) => (
            <li key={to}>
              <Link
                to={to}
                className="flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-[#E7EAEE] bg-white px-5 py-4 transition-colors hover:border-[#D47A4A]"
              >
                <span className="min-w-0">
                  <span className="block text-[1.08rem] font-black">{title}</span>
                  <span className="mt-0.5 block text-[0.95rem] text-[#56606B]">{desc}</span>
                </span>
                <span aria-hidden className="shrink-0 text-[1.1rem] font-black text-[#B4532A]">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-[0.98rem] font-bold">
          <Link to="/" className="inline-flex min-h-11 items-center underline decoration-[#D8A871] decoration-2 underline-offset-[6px]">
            처음 화면으로
          </Link>
          <a
            href={consultLinks.kakaoChat}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 underline decoration-[#D8A871] decoration-2 underline-offset-[6px]"
          >
            카카오톡으로 물어보기 <span aria-hidden>↗</span>
          </a>
        </div>
      </main>
      <LegalFooter />
    </div>
  )
}
