// 고객사 이야기 — /business-services 비교표 아래.
// 대표님 방향(2026-12-04): 잘 되는 회사 홈페이지처럼 화면마다 메시지는 하나, 글은 짧게, 글자는 크게. 걸린 시간(1주일·16일 등)은 쓰지 않는다.
// 2차(2026-12-06): 제목은 '고객사 이야기' 하나, 바로 아래 대표님들이 실제로 남기신 말씀을 카카오톡 시안으로.
//   ① 아이보리: 고객사 이야기 → 카카오톡 말씀 가로 한 줄(뉴본펭귄 4장 + 다른 고객사 8장, 아주 천천히 왼쪽으로 흐름 · 좌우로 넘김 — 3차)
//      → 사례 인터뷰에서 남기신 말 → [고객사별로 자세히 보기]
//   ② 흰색: 이런 일을 합니다(이모지 8칸)
//   ③ 어두운 띠: 이런 결과들을 만들어 왔습니다(결과 이름 8칸) → 뉴본펭귄 사례 링크
//   ④ 아이보리: 실제 서류 → 솔직함 두 줄 (상담 버튼은 페이지 맨 아래 서비스 고르기 · 상담 신청에)
// 카카오톡은 받은 메시지 그대로(회사 이름만 '회사'로) — 데이터 · 표현 규칙은 data/clientStories.ts 머리말 참고.
import { Link } from 'react-router-dom'
import { AREAS, HONEST, PROOFS, RESULTS, REVIEWS } from '../../data/clientStories'
import { CLIENT_STORIES_PATH } from '../../lib/businessRoutes'
import KakaoStrip from './KakaoStrip'

const CASE_PATH = '/business-services/cases/medical-waste'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = false
const WRAP = 'mx-auto w-full max-w-6xl px-4 sm:px-6'
const BAND_TITLE = 'break-keep text-center text-[1.8rem] font-black leading-[1.25] tracking-[-0.02em] sm:text-[2.5rem]'

function Quote({ text, who, when }: { text: string; who: string; when: string }) {
  return (
    <figure data-interview className="flex h-full flex-col rounded-3xl bg-white p-6 ring-1 ring-inset ring-[#E7E1D8] sm:p-7">
      <span aria-hidden className="text-[2.6rem] font-black leading-none text-[#D8A871]">
        “
      </span>
      <blockquote className="mt-0.5 break-keep text-[1.2rem] font-bold leading-[1.55] tracking-tight text-[#171B20] sm:text-[1.28rem]">{text}</blockquote>
      <figcaption className="mt-auto pt-4">
        <span className="block text-[1.02rem] font-bold text-[#8B5A2B]">— {who}</span>
        <span className="mt-0.5 block break-keep text-[0.94rem] text-[#5B636D]">{when}</span>
      </figcaption>
    </figure>
  )
}

/** 고객사별로 자세히 보기 — 궁금한 분만 눌러서 들어가는 페이지로 */
function MoreLink() {
  return (
    <Link
      to={CLIENT_STORIES_PATH}
      data-story-more-link
      className="group inline-flex min-h-[60px] w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-[#171B20] px-8 text-[1.15rem] font-black text-white shadow-[0_10px_24px_rgba(23,27,32,0.18)] transition-colors hover:bg-[#343B44] sm:w-auto"
    >
      고객사별로 자세히 보기 <span aria-hidden className="text-[#E8B89A] transition-transform group-hover:translate-x-1">→</span>
    </Link>
  )
}

export default function ClientStories() {
  const proofs = SHOW_PROOF_SLOTS ? PROOFS : PROOFS.filter((p) => p.src)
  const shots = proofs.filter((p) => p.src)
  const slots = proofs.filter((p) => !p.src)
  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8]">
      {/* ① 고객사 이야기 — 대표님들이 실제로 남기신 말씀(카카오톡) */}
      <div className="bg-[#FBF8F3] py-16 sm:py-24">
        <div className={WRAP}>
          <div className="text-center">
            <h2 id="stories-title" className="break-keep text-[2.3rem] font-black leading-[1.2] tracking-[-0.03em] text-[#0B0E12] sm:text-[3.3rem]">
              고객사 이야기
            </h2>
            <p className="mx-auto mt-3 max-w-2xl break-keep text-[1.18rem] leading-relaxed text-[#4B5563] sm:text-[1.35rem]">대표님들이 실제로 남겨 주신 말씀입니다.</p>
          </div>
        </div>

        {/* 카카오톡 말씀 — 화면 끝에서 끝까지 한 줄로, 아주 천천히 왼쪽으로 흐른다(components/business/KakaoStrip.tsx) */}
        <div data-reviews className="mt-10 sm:mt-14">
          <KakaoStrip />
        </div>

        <div className={WRAP}>
          <p className="mt-5 break-keep text-center text-[0.96rem] leading-relaxed text-[#5B636D]">
            카카오톡 메시지는 받은 그대로 옮겼습니다. 회사 이름만 &lsquo;회사&rsquo;로 바꾸고, 긴 메시지는 일부만 실었습니다.
          </p>
          <p className="mt-2 flex justify-center">
            <Link to={CASE_PATH} data-penguin-chat-link className="group inline-flex min-h-11 items-center gap-1.5 text-[1.05rem] font-black text-[#8B5A2B] hover:text-[#5A3A17]">
              <span aria-hidden>🐧</span> 뉴본펭귄 선정 과정 전체 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </p>

          {/* 사례 인터뷰(블로그 사례 글)에서 남기신 말 — 카카오톡이 아니라서 따로 */}
          <div className="mt-16 sm:mt-20">
            <h3 className={`text-[#171B20] ${BAND_TITLE}`}>사례 인터뷰에서 남기신 말</h3>
            <ul data-interviews className="mt-8 grid gap-4 sm:grid-cols-2">
              {REVIEWS.map((r) => (
                <li key={r.text}>
                  <Quote {...r} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-12 flex flex-col items-center gap-3 sm:mt-14">
            <p className="break-keep text-center text-[1.1rem] font-bold text-[#343B44] sm:text-[1.2rem]">회사마다 어떤 일을 해 드렸는지 궁금하시다면</p>
            <MoreLink />
          </div>
        </div>
      </div>

      {/* ② 이런 일을 합니다 */}
      <div className="bg-white py-16 sm:py-24">
        <div className={WRAP}>
          <h3 className={`text-[#171B20] ${BAND_TITLE}`}>이런 일을 합니다</h3>
          <ul data-tag-board className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {AREAS.map((a) => (
              <li key={a.tag} data-tag-tile={a.tag} className="rounded-3xl bg-[#FBF8F3] px-4 py-6 text-center ring-1 ring-inset ring-[#EFE7DB] sm:px-6 sm:py-7">
                <span aria-hidden className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-[2.2rem] leading-none shadow-[0_2px_8px_rgba(23,27,32,0.06)] sm:h-[4.5rem] sm:w-[4.5rem] sm:text-[2.5rem]">
                  {a.icon}
                </span>
                <p className="mt-3.5 break-keep text-[1.22rem] font-black leading-snug text-[#171B20] sm:text-[1.36rem]">{a.tag}</p>
                <p className="mt-1.5 break-keep text-[1rem] leading-snug text-[#5B636D] sm:text-[1.08rem]">{a.short}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ③ 이런 결과들을 만들어 왔습니다 — 어두운 띠 */}
      <div className="bg-gradient-to-br from-[#12161B] via-[#1B2027] to-[#262B32] py-16 text-white sm:py-24">
        <div className={WRAP}>
          <h3 className={BAND_TITLE}>이런 결과들을 만들어 왔습니다</h3>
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

      {/* ④ 실제 서류 → 솔직함 */}
      <div className="bg-[#FBF8F3] py-16 sm:py-24">
        <div className={WRAP}>
          <h3 className={`text-[#171B20] ${BAND_TITLE}`}>실제 서류</h3>
          <p className="mt-2 break-keep text-center text-[1.08rem] text-[#5B636D]">번호 · 회사명 · 대표자 · 주소는 가렸습니다. 누르면 크게 볼 수 있어요.</p>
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
          {/* 상담 버튼은 이 아래(서비스 고르기 → 상담 신청)에 있다 */}
        </div>
      </div>
    </section>
  )
}
