// 고객사 한 곳 카드 — 업종 · 한 줄 요약 · 해 드린 일(칩) · 쉬운 풀이 · 서류 · (있으면) 전체 기록 링크.
// 쓰는 곳: 고객사별로 자세히(/business-services/stories) · 서비스 선택 '고객사 이야기'(첫 사례는 바로 보이고 나머지는 [더 보기]).
import { Link } from 'react-router-dom'
import type { ClientStory, Win } from '../../data/clientStories'
import { smallImage } from '../../lib/smallImage'
import LineIcon from './LineIcon'

/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = false

/** 해 드린 일 번호 — 작은 원 안에 1, 2, 3 …(대표님 방향 2026-12-07: 체크 표시 대신 번호) */
function No({ n, tone }: { n: number; tone: 'done' | 'ing' | 'wait' }) {
  const c = tone === 'done' ? 'bg-[#96591F] text-white' : tone === 'ing' ? 'bg-[#A9491D] text-white' : 'bg-white text-[#6E5E47] ring-1 ring-inset ring-[#C9BBA5]'
  return (
    <span data-win-no={n} aria-hidden className={`grid h-[1.3rem] min-w-[1.3rem] shrink-0 place-items-center rounded-full px-1 text-[0.74rem] font-black leading-none tabular-nums ${c}`}>
      {n}
    </span>
  )
}

function WinChip({ w, n }: { w: Win; n: number }) {
  if (w.st === 'wait')
    return (
      <span data-win="wait" className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#C9BBA5] px-2.5 py-1 text-[0.95rem] font-semibold text-[#7B6A52]">
        <No n={n} tone="wait" />
        {w.t}
        <span className="whitespace-nowrap text-[0.85rem] font-medium text-[#6E5E47]">· 결과 확인 중</span>
      </span>
    )
  if (w.st === 'ing')
    return (
      <span data-win="ing" className="inline-flex items-center gap-1.5 rounded-lg bg-[#D47A4A]/12 px-2.5 py-1 text-[0.95rem] font-bold text-[#A84F26]">
        <No n={n} tone="ing" />
        {w.t}
        <span className="whitespace-nowrap text-[0.85rem] font-semibold">· 진행 중</span>
      </span>
    )
  return (
    <span data-win="done" className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3E3CC]/70 px-2.5 py-1 text-[0.95rem] font-bold text-[#6B4019]">
      <No n={n} tone="done" />
      {w.t}
    </span>
  )
}

export default function StoryCard({
  s,
  showProofs = true,
  heading = 'h2',
  collapsible = false,
}: {
  s: ClientStory
  showProofs?: boolean
  heading?: 'h2' | 'h3' | 'h4'
  /** 서비스 선택 페이지: 해 드린 일(번호) · 서류만 바로 보이고, 출발점 같은 긴 풀이는 [자세히 보기]로 접어 둔다(대표님 방향 2026-12-07) */
  collapsible?: boolean
}) {
  const proofs = !showProofs ? [] : SHOW_PROOF_SLOTS ? s.proofs : s.proofs.filter((p) => p.src)
  const H = heading
  const featured = !!s.link
  return (
    <article
      id={s.id}
      data-story-card={s.id}
      className={`scroll-mt-24 rounded-2xl bg-white p-5 sm:p-8 ${featured ? 'border border-[#C9A06A]/70 shadow-[0_24px_48px_-24px_rgba(120,84,40,0.35)]' : 'border border-[#E7E1D8]'}`}
    >
      <p className="flex flex-wrap items-center gap-2">
        {featured && (
          <span data-penguin-badge className="glint inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E6C396] to-[#C99257] px-3 py-1 text-[0.92rem] font-bold text-[#15110C]">
            <LineIcon name="award" className="h-[1.05rem] w-[1.05rem]" />최대 10억 뉴본펭귄 최종 선정
          </span>
        )}
        <span className="rounded-full bg-[#171B20] px-3 py-1 text-[0.95rem] font-bold text-[#E6C396]">{s.industry}</span>
        {s.region && <span className="text-[0.95rem] font-medium text-[#5B636D]">{s.region}</span>}
      </p>
      <H className="mt-3 break-keep text-[1.45rem] font-extrabold leading-snug tracking-tight text-[#171B20] sm:text-[1.75rem]">{s.headline}</H>
      <p className="mt-4 flex flex-wrap gap-2">
        {s.wins.map((w, i) => (
          <WinChip key={w.t} w={w} n={i + 1} />
        ))}
      </p>
      {proofs.length > 0 && (
        <ul className="mt-5 flex gap-3 overflow-x-auto pb-1">
          {proofs.map((p) => (
            <li key={p.label} data-proof-slot={p.src ? 'filled' : 'empty'} className={`shrink-0 ${p.wide ? 'w-[14.5rem] sm:w-[15.5rem]' : 'w-[7rem] sm:w-[7.5rem]'}`}>
              {p.src ? (
                <a href={p.src} target="_blank" rel="noopener" className="block rounded-xl bg-white p-1 ring-1 ring-black/10 transition hover:ring-[#C99257]">
                  <img src={smallImage(p.src)} width={p.w} height={p.h} alt={`${p.label}(번호·회사명·대표자·주소 가림)`} loading="lazy" decoding="async" className={`w-full object-contain ${p.wide ? 'aspect-[16/7.6]' : 'aspect-[3/4]'}`} />
                </a>
              ) : (
                <div className="grid aspect-[3/4] w-full place-items-center rounded-xl border-2 border-dashed border-[#D9CBB5] bg-[#FBF7F0] px-2 text-center text-[0.86rem] font-semibold leading-snug text-[#8B5A2B]">
                  자료
                  <br />
                  준비 중
                </div>
              )}
              <p className="mt-1.5 break-keep text-[0.9rem] leading-snug text-[#4B5563]">{p.label}</p>
            </li>
          ))}
        </ul>
      )}
      {collapsible ? (
        <details data-story-more className="group mt-5 rounded-2xl bg-[#FBF8F3] ring-1 ring-inset ring-[#EFE7DB]">
          <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[1.05rem] font-black text-[#171B20] transition-colors hover:bg-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D47A4A] sm:px-5 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 break-keep">어떻게 했는지 자세히 보기</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[0.92rem] font-bold text-[#A84F26]">
              <span className="group-open:hidden">펼쳐보기</span>
              <span className="hidden group-open:inline">접기</span>
              <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 8l5 5 5-5" />
              </svg>
            </span>
          </summary>
          <dl className="divide-y divide-[#F0EBE3] border-t border-[#EFE7DB] px-4 sm:px-5">
            {s.details.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                <dt className="break-keep text-[1.05rem] font-bold text-[#171B20]">{k}</dt>
                <dd className="break-keep text-[1.08rem] leading-relaxed text-[#3F4752]">{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : (
        <dl className="mt-5 divide-y divide-[#F0EBE3] rounded-2xl bg-[#FBF8F3] px-4 ring-1 ring-inset ring-[#EFE7DB] sm:px-5">
          {s.details.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt className="break-keep text-[1.05rem] font-bold text-[#171B20]">{k}</dt>
              <dd className="break-keep text-[1.08rem] leading-relaxed text-[#3F4752]">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {s.link && (
        <Link
          to={s.link.to}
          data-story-case-link
          className="group mt-5 flex min-h-[56px] items-center justify-between gap-3 rounded-xl bg-[#14181D] px-5 text-[1.05rem] font-bold text-white transition-colors hover:bg-[#343B44] sm:inline-flex sm:justify-center"
        >
          <span className="break-keep">{s.link.label}</span>
          <span aria-hidden className="text-[#E8B89A] transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      )}
    </article>
  )
}
