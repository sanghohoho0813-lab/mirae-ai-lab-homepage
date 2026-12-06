// 고객사 이야기 — /business-services 두 상품 카드 아래.
// 대표님 방향(2026-12-04): 잘 되는 회사 홈페이지처럼 화면마다 메시지는 하나, 글은 짧게, 글자는 크게.
// 고객 후기 · 이모지 · 결과 이름 · 실제 서류를 섞어 스크롤로 내려간다. 걸린 시간(1주일·16일 등)은 쓰지 않는다.
// 회사별로 자세히 궁금한 분만 [고객사별로 자세히 보기] → /business-services/stories 로 들어간다.
//   ① 아이보리: 큰 제목 → 대표님들이 남긴 말(큰 후기 1 + 작은 후기 5, 폰은 옆으로 넘김)
//   ② 흰색: 이런 일을 합니다(이모지 8칸) → 고객사별로 자세히 보기
//   ③ 어두운 띠: 이런 결과를 만들었습니다(결과 이름 8칸) → 뉴본펭귄 사례 링크
//   ④ 아이보리: 실제 서류(이미 공개된 사례 서류 + 빈칸) → 솔직함 두 줄 → 상담
// 데이터·표현 규칙은 data/clientStories.ts 머리말 참고.
import { Link } from 'react-router-dom'
import { AREAS, HONEST, PROOFS, RESULTS, REVIEWS } from '../../data/clientStories'
import { CLIENT_STORIES_PATH } from '../../lib/businessRoutes'

const CASE_PATH = '/business-services/cases/medical-waste'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = false
const WRAP = 'mx-auto w-full max-w-6xl px-4 sm:px-6'
const BAND_TITLE = 'text-center text-[1.75rem] font-black tracking-tight sm:text-[2.4rem]'

function Quote({ text, who, when, big = false }: { text: string; who: string; when: string; big?: boolean }) {
  return (
    <figure
      data-review={big ? 'big' : 'small'}
      className={`flex h-full flex-col rounded-3xl bg-white ring-1 ring-inset ring-[#E7E1D8] ${big ? 'p-6 sm:p-10' : 'p-6 sm:p-7'}`}
    >
      <span aria-hidden className={`font-black leading-none text-[#D8A871] ${big ? 'text-[3.8rem] sm:text-[5rem]' : 'text-[2.6rem]'}`}>
        “
      </span>
      <blockquote className={`break-keep font-black tracking-tight text-[#171B20] ${big ? 'mt-1 text-[1.7rem] leading-[1.4] sm:text-[2.35rem]' : 'mt-0.5 text-[1.22rem] leading-[1.5] sm:text-[1.3rem]'}`}>
        {text}
      </blockquote>
      <figcaption className={`mt-auto pt-5 ${big ? 'sm:pt-7' : ''}`}>
        <span className={`block font-bold text-[#8B5A2B] ${big ? 'text-[1.12rem] sm:text-[1.22rem]' : 'text-[1.06rem]'}`}>— {who}</span>
        <span className="mt-0.5 block break-keep text-[0.96rem] text-[#5B636D]">{when}</span>
      </figcaption>
    </figure>
  )
}

/** 고객사별로 자세히 보기 — 궁금한 분만 눌러서 들어가는 페이지로 */
function MoreLink({ tone }: { tone: 'light' | 'dark' }) {
  return (
    <Link
      to={CLIENT_STORIES_PATH}
      data-story-more-link
      className={`group inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl px-7 text-[1.12rem] font-black transition ${
        tone === 'light' ? 'border-2 border-[#171B20] bg-white text-[#171B20] hover:bg-[#171B20] hover:text-white' : 'border-2 border-[#E6C396]/70 text-[#E6C396] hover:bg-[#E6C396] hover:text-[#15110C]'
      }`}
    >
      고객사별로 자세히 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
    </Link>
  )
}

export default function ClientStories() {
  const [lead, ...rest] = REVIEWS
  const proofs = SHOW_PROOF_SLOTS ? PROOFS : PROOFS.filter((p) => p.src)
  const shots = proofs.filter((p) => p.src)
  const slots = proofs.filter((p) => !p.src)
  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8]">
      {/* ① 큰 제목 + 대표님들이 남긴 말 */}
      <div className="bg-[#FBF8F3] py-16 sm:py-24">
        <div className={WRAP}>
          <div className="text-center">
            <p className="text-[1.15rem] font-bold text-[#8B5A2B]">고객사 이야기</p>
            <h2 id="stories-title" className="mt-2 break-keep text-[2.2rem] font-black leading-[1.2] tracking-[-0.03em] text-[#0B0E12] sm:text-[3.3rem]">
              정책자금만 하는 곳이 아닙니다
            </h2>
            <p className="mx-auto mt-4 max-w-2xl break-keep text-[1.22rem] leading-relaxed text-[#4B5563] sm:text-[1.4rem]">인증 · 세무 · 노무 · 주총 · 특허까지, 9년째 대표님 곁에서.</p>
          </div>

          <p className={`mt-14 text-[#171B20] sm:mt-20 ${BAND_TITLE}`}>대표님들이 남긴 말</p>
          {/* 넓은 화면: 큰 후기(2×2) + 작은 후기 5개 격자. 폰·태블릿: 큰 후기 아래 작은 후기는 옆으로 넘겨 보는 한 줄 */}
          <div data-reviews className="mt-7 lg:grid lg:grid-cols-3 lg:gap-4">
            <div className="lg:col-span-2 lg:row-span-2">
              <Quote {...lead} big />
            </div>
            <div data-review-row tabIndex={0} role="region" aria-label="고객 후기 — 옆으로 넘겨 보기" className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D47A4A] sm:-mx-6 sm:px-6 lg:contents [&::-webkit-scrollbar]:hidden">
              {rest.map((r) => (
                <div key={r.text} className="w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
                  <Quote {...r} />
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-center text-[1.02rem] font-semibold text-[#8B5A2B] lg:hidden">옆으로 넘겨 보세요 →</p>
          <p className="mt-3 text-center text-[0.96rem] text-[#5B636D]">고객이 보내 주신 메시지 그대로입니다. 회사 이름은 가렸습니다.</p>
        </div>
      </div>

      {/* ② 이런 일을 합니다 → 고객사별로 자세히 보기 */}
      <div className="bg-white py-16 sm:py-24">
        <div className={WRAP}>
          <p className={`text-[#171B20] ${BAND_TITLE}`}>이런 일을 합니다</p>
          <ul data-tag-board className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {AREAS.map((a) => (
              <li key={a.tag} data-tag-tile={a.tag} className="rounded-3xl bg-[#FBF8F3] px-4 py-6 text-center ring-1 ring-inset ring-[#EFE7DB] sm:px-6 sm:py-7">
                <span aria-hidden className="block text-[2.6rem] leading-none sm:text-[3rem]">
                  {a.icon}
                </span>
                <p className="mt-3 break-keep text-[1.25rem] font-black leading-snug text-[#171B20] sm:text-[1.4rem]">{a.tag}</p>
                <p className="mt-1.5 break-keep text-[1.02rem] leading-snug text-[#5B636D] sm:text-[1.1rem]">{a.short}</p>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex justify-center">
            <MoreLink tone="light" />
          </div>
        </div>
      </div>

      {/* ③ 이런 결과를 만들었습니다 — 어두운 띠 */}
      <div className="bg-gradient-to-br from-[#12161B] via-[#1B2027] to-[#262B32] py-16 text-white sm:py-24">
        <div className={WRAP}>
          <p className={BAND_TITLE}>이런 결과를 만들었습니다</p>
          <ul data-moments className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {RESULTS.map((m) => (
              <li key={m.big} className="rounded-3xl bg-white/[0.05] p-5 ring-1 ring-inset ring-white/10 sm:p-7">
                <span aria-hidden className="text-[1.9rem] leading-none">
                  {m.icon}
                </span>
                <p data-moment-big className="mt-3 break-keep text-[1.45rem] font-black leading-tight tracking-tight text-[#E6C396] sm:text-[1.9rem]">
                  {m.big}
                </p>
                <p className="mt-2 break-keep text-[1.02rem] leading-snug text-slate-200 sm:text-[1.12rem]">{m.line}</p>
              </li>
            ))}
          </ul>
          <Link
            to={CASE_PATH}
            data-story-penguin
            className="group mx-auto mt-10 flex max-w-3xl flex-col items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E6C396] to-[#C99257] px-6 py-6 text-center text-[#15110C] transition-[filter] hover:brightness-110 sm:flex-row sm:justify-between sm:text-left"
          >
            <span className="min-w-0 break-keep">
              <span className="block text-[1rem] font-bold">🐧 가장 자세한 기록</span>
              <span className="mt-0.5 block text-[1.25rem] font-black leading-snug sm:text-[1.4rem]">신용보증기금 뉴본펭귄 최종 선정 이야기</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[1.12rem] font-black">
              사례 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        </div>
      </div>

      {/* ④ 실제 서류 → 솔직함 → 상담 */}
      <div className="bg-[#FBF8F3] py-16 sm:py-24">
        <div className={WRAP}>
          <p className={`text-[#171B20] ${BAND_TITLE}`}>실제 서류</p>
          <p className="mt-2 text-center text-[1.08rem] text-[#646E78]">번호 · 회사명 · 대표자 · 주소는 가렸습니다. 누르면 크게 볼 수 있어요.</p>
          <div data-story-proofs className="mt-9">
            {[1, 2, 3].map((r) => {
              const items = shots.filter((p) => (p.row ?? 1) === r)
              if (!items.length) return null
              // 줄 3(확인서 세로 3장)은 같은 크기 칸에 나란히 · 가로 한 장은 꽉 차게 · 가로+세로 한 쌍은 2.2:1
              if (items.every((p) => !p.wide) && items.length > 1)
                return (
                  <ul key={r} className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
                    {items.map((p) => (
                      <li key={p.label} data-proof-slot="filled">
                        <a href={p.src} target="_blank" rel="noopener" className="block overflow-hidden rounded-2xl bg-white p-1.5 ring-1 ring-inset ring-[#E7E1D8] transition hover:ring-[#C99257] sm:p-3">
                          <img src={p.src} width={p.w} height={p.h} alt={`${p.label}(번호·회사명·대표자·주소 가림)`} loading="lazy" decoding="async" className="block aspect-[3/4] w-full object-contain" />
                        </a>
                        <p className="mt-2 break-keep text-center text-[0.95rem] font-semibold leading-snug text-[#343B44] sm:text-[1.04rem]">{p.label}</p>
                      </li>
                    ))}
                  </ul>
                )
              return (
                <div key={r} className={`grid gap-4 ${r > 1 ? 'mt-5' : ''} ${items.length > 1 ? 'lg:grid-cols-[2.2fr_1fr]' : ''}`}>
                  {items.map((p) => (
                    <figure key={p.label} data-proof-slot="filled" className="flex flex-col">
                      {/* 넓은 화면: 세로로 긴 메일 사진은 옆 가로 사진 높이에 맞춰 위쪽만 보인다 */}
                      <a
                        href={p.src}
                        target="_blank"
                        rel="noopener"
                        className={`relative block overflow-hidden rounded-2xl bg-white ring-1 ring-inset ring-[#E7E1D8] transition hover:ring-[#C99257] ${p.wide ? '' : 'lg:min-h-0 lg:flex-1'}`}
                      >
                        <img
                          src={p.src}
                          width={p.w}
                          height={p.h}
                          alt={p.label}
                          loading="lazy"
                          decoding="async"
                          className={`block w-full ${p.wide ? 'h-auto' : 'max-h-[22rem] object-cover object-top lg:absolute lg:inset-0 lg:h-full lg:max-h-none'}`}
                        />
                      </a>
                      <figcaption className="mt-2 break-keep text-[1.04rem] font-semibold text-[#343B44]">{p.label}</figcaption>
                    </figure>
                  ))}
                </div>
              )
            })}
            {slots.length > 0 && (
              <ul className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-3 sm:gap-4">
                {slots.map((p) => (
                  <li key={p.label} data-proof-slot="empty">
                    <div className="grid aspect-[4/5] w-full place-items-center rounded-2xl border-2 border-dashed border-[#D9CBB5] bg-white px-2 text-center text-[0.95rem] font-semibold leading-snug text-[#8B5A2B]">
                      자료
                      <br />
                      준비 중
                    </div>
                    <p className="mt-2 break-keep text-center text-[1rem] font-semibold leading-snug text-[#343B44]">{p.label}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div data-story-honest className="mx-auto mt-16 flex max-w-3xl flex-col gap-4 text-center">
            {HONEST.map((t, i) => (
              <p key={t} className="break-keep text-[1.2rem] font-bold leading-relaxed text-[#343B44] sm:text-[1.38rem]">
                <span aria-hidden className="mr-1.5">
                  {i === 0 ? '🙂' : '🔁'}
                </span>
                {t}
              </p>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center gap-4 text-center">
            <p className="break-keep text-[1.5rem] font-black text-[#171B20] sm:text-[1.9rem]">대표님 회사 이야기도 들려주세요</p>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <Link
                to="/business-diagnosis"
                data-story-cta
                className="inline-flex min-h-[58px] items-center justify-center gap-2 rounded-xl bg-[#171B20] px-8 text-[1.15rem] font-black text-white transition-colors hover:bg-[#343B44]"
              >
                3분 진단 시작하기 <span aria-hidden className="text-[#E8B89A]">→</span>
              </Link>
              <MoreLink tone="light" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
