// 고객사 이야기 — /business-services 두 상품 카드 아래.
// 처음 온 대표님이 "정책자금 하나만 하는 곳이 아니라, 인증·세무·노무·주총·특허까지 실제로 해 온 곳"이라는 걸 한눈에 보게 한다.
// 대표님 방향(2026-12-03): 카톡 말풍선 없이, 해 드린 일을 쉽고 짧게. 순서:
//   머리말 → 하는 일 8가지(분야마다 쉬운 말 3줄 + 해 드린 곳 수) → 뉴본펭귄 사례 띠
//   → 고객사별 한 줄(업종 · 한 줄 요약 · 결과 칩, 누르면 쉬운 풀이와 증빙 자리) → 계약 전 상담 · 세무사·노무사 · 한 번에 안 된 일(각각 짧게) → 상담.
// 데이터·표현 규칙은 data/clientStories.ts 머리말 참고.
import { Link } from 'react-router-dom'
import { AREAS, CLIENT_STORIES, PARTNER_STORIES, PRE_CONSULT, STORY_STATS, type ClientStory, type StoryTag, type Win } from '../../data/clientStories'

const CASE_PATH = '/business-services/cases/medical-waste'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = true
/** 뉴본펭귄 사례(별도 페이지)가 다룬 분야 — 분야별 고객사 수에 함께 센다 */
const PENGUIN_TAGS: StoryTag[] = ['정책자금', '인증', '특허 출원', 'AI 업무 도구', '정관·주총·등기']

const AREA_COUNT = AREAS.map((a) => ({
  ...a,
  n:
    CLIENT_STORIES.filter((s) => s.tags.includes(a.tag)).length +
    PARTNER_STORIES.filter((s) => s.tags.includes(a.tag)).length +
    (PENGUIN_TAGS.includes(a.tag) ? 1 : 0),
}))

/** 결과 칩 — 완료(✓) · 진행 중 · 결과 확인 중(점선) */
function WinChip({ w }: { w: Win }) {
  if (w.st === 'wait')
    return (
      <span data-win="wait" className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#C9BBA5] px-2 py-0.5 text-[0.8rem] font-semibold text-[#7B6A52]">
        {w.t}
        <span className="text-[0.72rem] font-medium text-[#9A8A72]">· 결과 확인 중</span>
      </span>
    )
  if (w.st === 'ing')
    return (
      <span data-win="ing" className="inline-flex items-center gap-1 rounded-md bg-[#D47A4A]/12 px-2 py-0.5 text-[0.8rem] font-bold text-[#A84F26]">
        {w.t}
        <span className="text-[0.72rem] font-semibold">· 진행 중</span>
      </span>
    )
  return (
    <span data-win="done" className="inline-flex items-center gap-1 rounded-md bg-[#F3E3CC]/70 px-2 py-0.5 text-[0.8rem] font-bold text-[#6B4019]">
      <span aria-hidden className="text-[#A86A2E]">✓</span>
      {w.t}
    </span>
  )
}

/** 증빙 자리 — 파일이 오면 이미지, 없으면 '자료 준비 중' 빈칸 */
function ProofSlot({ label, src, w, h }: { label: string; src?: string; w?: number; h?: number }) {
  return (
    <figure data-proof-slot={src ? 'filled' : 'empty'} className="w-[5.6rem] shrink-0">
      {src ? (
        <img src={src} width={w} height={h} alt={label} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-md object-cover object-top ring-1 ring-black/10" />
      ) : (
        <div className="grid aspect-[3/4] w-full place-items-center rounded-md border-2 border-dashed border-[#D9CBB5] bg-[#FBF7F0] px-1 text-center text-[0.68rem] font-semibold leading-snug text-[#8B5A2B]">
          자료
          <br />
          준비 중
        </div>
      )}
      <figcaption className="mt-1 break-keep text-[0.7rem] leading-snug text-[#4B5563]">{label}</figcaption>
    </figure>
  )
}

function StoryRow({ s, no }: { s: ClientStory; no: number }) {
  const proofs = SHOW_PROOF_SLOTS ? s.proofs : s.proofs.filter((p) => p.src)
  return (
    <li data-story-card={s.id}>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-4 transition-colors hover:bg-[#FFFDF9] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D47A4A] sm:gap-4 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="w-7 shrink-0 pt-0.5 text-[1.05rem] font-black tabular-nums text-[#C99257] sm:w-8 sm:text-[1.2rem]">
            {String(no).padStart(2, '0')}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[0.86rem] font-bold text-[#8B5A2B]">{s.industry}</span>
              <span className="text-[0.78rem] text-[#8A939D]">
                {s.region ? `${s.region} · ` : ''}
                {s.since}
              </span>
            </span>
            <span className="mt-0.5 block break-keep text-[1.04rem] font-black leading-snug text-[#171B20] sm:text-[1.12rem]">{s.headline}</span>
            <span className="mt-2 flex flex-wrap gap-1.5">
              {s.wins.map((w) => (
                <WinChip key={w.t} w={w} />
              ))}
            </span>
          </span>
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[0.84rem] font-bold text-[#A84F26]">
            <span className="hidden sm:inline">
              <span className="group-open:hidden">자세히</span>
              <span className="hidden group-open:inline">접기</span>
            </span>
            <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 8l5 5 5-5" />
            </svg>
          </span>
        </summary>
        <div data-story-detail className="px-4 pb-5 sm:pl-[4.5rem] sm:pr-6">
          <dl className="divide-y divide-[#F0EBE3] rounded-xl bg-[#FBF8F3] px-3.5 ring-1 ring-inset ring-[#EFE7DB] sm:px-4">
            {s.details.map(([k, v]) => (
              <div key={k} className="grid gap-0.5 py-2.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                <dt className="break-keep text-[0.86rem] font-black text-[#171B20]">{k}</dt>
                <dd className="break-keep text-[0.9rem] leading-relaxed text-[#4B5563]">{v}</dd>
              </div>
            ))}
          </dl>
          {proofs.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {proofs.map((p) => (
                <ProofSlot key={p.label} {...p} />
              ))}
            </div>
          )}
        </div>
      </details>
    </li>
  )
}

export default function ClientStories() {
  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8] bg-[#FBF8F3]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* 머리말 */}
        <p className="inline-flex items-center gap-2.5 text-[0.95rem] font-bold text-[#8B5A2B]">
          <span aria-hidden className="h-px w-8 bg-[#C99257]/70" />
          고객사 이야기
        </p>
        <h2 id="stories-title" className="mt-2 break-keep text-[1.6rem] font-black leading-[1.25] tracking-[-0.03em] text-[#0B0E12] sm:text-[2.3rem]">
          정책자금만 하는 곳이 아닙니다
        </h2>
        <p className="mt-3 max-w-3xl break-keep text-[1rem] leading-relaxed text-[#4B5563] sm:text-[1.08rem]">
          9년 동안 중소기업 대표님 곁에서 인증·세무·노무·주주총회·특허까지 함께 챙겨 왔습니다. {STORY_STATS.span} 고객사 {STORY_STATS.companies}곳에 실제로 해 드린 일만 모았습니다.
        </p>

        {/* 하는 일 8가지 */}
        <ul data-tag-board className="mt-7 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          {AREA_COUNT.map((a) => (
            <li key={a.tag} data-tag-tile={a.tag} className="rounded-2xl bg-white p-4 ring-1 ring-inset ring-[#E7E1D8]">
              <p className="flex items-baseline justify-between gap-2">
                <span className="break-keep text-[1rem] font-black leading-snug text-[#171B20]">{a.tag}</span>
                <span className="shrink-0 text-[0.8rem] font-bold tabular-nums text-[#A84F26]">{a.n}곳</span>
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {a.tasks.map((t) => (
                  <li key={t} className="flex items-start gap-2 break-keep text-[0.86rem] leading-snug text-[#4B5563]">
                    <span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-[#C99257]" />
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        {/* 뉴본펭귄 사례 — 여러 사례 가운데 하나로, 자세한 기록은 따로 */}
        <Link
          to={CASE_PATH}
          data-story-penguin
          className="group mt-6 flex flex-col gap-1.5 rounded-2xl bg-gradient-to-br from-[#12161B] via-[#1B2027] to-[#2C3138] px-5 py-4 text-white ring-1 ring-inset ring-[#E6C396]/20 transition hover:ring-[#E6C396]/60 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="min-w-0 break-keep text-[1rem] font-black leading-snug sm:text-[1.08rem]">
            <span className="mr-2 text-[0.8rem] font-bold text-[#E6C396]">자세한 기록</span>
            의료폐기물 수집·운반 기업, 신용보증기금 뉴본펭귄 최종 선정
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[0.92rem] font-black text-[#E6C396]">
            사례 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </Link>

        {/* 고객사별 한 줄 */}
        <div className="mt-9 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-[1.2rem] font-black text-[#171B20] sm:text-[1.35rem]">고객사별로 보면</h3>
          <p className="text-[0.82rem] text-[#646E78]">회사 이름은 가리고 업종만 적었습니다 · 누르면 쉬운 설명</p>
        </div>
        <ol data-story-list className="mt-3 divide-y divide-[#EFE7DB] overflow-hidden rounded-3xl border border-[#E7E1D8] bg-white">
          {CLIENT_STORIES.map((s, i) => (
            <StoryRow key={s.id} s={s} no={i + 1} />
          ))}
        </ol>

        {/* 짧게 세 가지 — 계약 전 상담 · 세무사·노무사와 한 팀 · 한 번에 안 된 일 */}
        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          <div data-story-preconsult className="rounded-2xl border border-[#E7E1D8] bg-white p-4 sm:p-5">
            <p className="text-[1rem] font-black text-[#171B20]">{PRE_CONSULT.title}</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {PRE_CONSULT.points.map((t) => (
                <li key={t} className="flex items-start gap-2 break-keep text-[0.88rem] leading-relaxed text-[#4B5563]">
                  <span aria-hidden className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-[#D47A4A]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div data-story-partners className="rounded-2xl border border-[#E7E1D8] bg-white p-4 sm:p-5">
            <p className="text-[1rem] font-black text-[#171B20]">세무사·노무사와 한 팀으로</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {PARTNER_STORIES.map((p) => (
                <li key={p.industry} className="break-keep text-[0.88rem] leading-relaxed text-[#4B5563]">
                  <b className="font-bold text-[#8B5A2B]">{p.industry}</b> — {p.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-[#F3E3CC]/45 p-4 sm:p-5">
            <p className="text-[1rem] font-black text-[#5A3A17]">한 번에 안 된 일도 있었습니다</p>
            <p className="mt-2 break-keep text-[0.88rem] leading-relaxed text-[#5F4B32]">
              지역 예산이 바닥나 미뤄지거나, 첫 심사에서 보완 의견을 받은 적도 있습니다. 그때마다 이유를 정리해 다음 신청을 다시 설계했습니다.
            </p>
          </div>
        </div>

        {/* 상담 */}
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <p className="break-keep text-[1.15rem] font-black text-[#171B20] sm:text-[1.3rem]">대표님 회사 이야기도 들려주세요</p>
          <Link
            to="/business-diagnosis"
            data-story-cta
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#171B20] px-7 text-[1.05rem] font-black text-white transition-colors hover:bg-[#343B44]"
          >
            3분 진단 시작하기 <span aria-hidden className="text-[#E8B89A]">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
