// 고객사 이야기 — /business-services 비교표 아래.
// 대표님 방향(2026-12-04): 잘 되는 회사 홈페이지처럼 화면마다 메시지는 하나, 글은 짧게, 글자는 크게. 걸린 시간(1주일·16일 등)은 쓰지 않는다.
// 4차(2026-12-06): 고객 말씀 · 이런 일 · 결과를 모두 가로 한 줄(AutoStrip)로 — 아주 천천히 왼쪽으로 흐르고 좌우로 넘겨 본다.
//   세로로 쌓던 격자를 한 줄로 바꿔 스크롤을 줄였다. [멈춤]은 모든 줄을 한꺼번에 멈춘다.
// 6차(2026-12-07): 고객 말씀 1.2배 더(29 · 24px/초) · 줄마다 카드 세로 크기 통일 · 사례 카드는 번호 · 서류만 보이고 풀이는 [자세히 보기]
//   [다른 고객사 사례 더 보기]는 가끔 반짝(shine-cta · twinkle).
// 5차(2026-12-07): 카드 20% 작게 · 서로 겹쳐 많아 보이게 · 가운데가 가장 선명 · 누르면 그 자리에서 확대.
//   속도: 고객 말씀 1.5배(24 · 20px/초), 이런 일 · 결과 2.5배(36px/초). 움직임은 transform 으로 부드럽게(AutoStrip).
//   ① 아이보리: 고객사 이야기 → 카카오톡 말씀 줄(뉴본펭귄 4 + 다른 고객사 8) → 사례 인터뷰 말 줄(제목 없이)
//      → 고객사별로 해 드린 일: 첫 사례(뉴본펭귄)는 바로 보이고 [다른 고객사 사례 더 보기]로 나머지 → 고객사별로 자세히 보기(전체 페이지)
//   ② 흰색: 이런 일을 합니다 — 한 줄로 흐름
//   ③ 먹색: 이런 결과들을 만들어 왔습니다 — 한 줄로 흐름 → 뉴본펭귄 사례 링크
//   ④ 아이보리: 실제 서류 → 솔직함 두 줄 (상담 버튼은 페이지 맨 아래 서비스 고르기 · 상담 신청에)
// 카카오톡은 받은 메시지 그대로(회사 이름만 '회사'로) — 데이터 · 표현 규칙은 data/clientStories.ts 머리말 참고.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AREAS, CLIENT_STORIES, HONEST, PROOFS, RESULTS, REVIEWS } from '../../data/clientStories'
import { CLIENT_STORIES_PATH } from '../../lib/businessRoutes'
import AutoStrip, { PauseButton } from './AutoStrip'
import { KakaoCard, SLIDES } from './KakaoCards'
import StoryCard from './StoryCard'

const CASE_PATH = '/business-services/cases/medical-waste'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = false
const WRAP = 'mx-auto w-full max-w-6xl px-4 sm:px-6'
const BAND_TITLE = 'break-keep text-center text-[1.8rem] font-black leading-[1.25] tracking-[-0.02em] sm:text-[2.5rem]'
/** 한 줄로 흐르는 띠의 머리 — 제목은 왼쪽, [멈춤]은 오른쪽(글자 크기는 BAND_TITLE 과 같다) */
const ROW_TITLE = 'min-w-0 break-keep text-[1.8rem] font-black leading-[1.25] tracking-[-0.02em] sm:text-[2.5rem]'

function Quote({ text, who, when, real }: { text: string; who: string; when: string; real: boolean }) {
  return (
    <figure {...(real ? { 'data-interview': '' } : {})} className="flex flex-col rounded-3xl bg-white p-6 shadow-[0_8px_22px_rgba(23,27,32,0.08)] ring-1 ring-inset ring-[#E7E1D8] sm:p-7">
      <span aria-hidden className="text-[2.6rem] font-black leading-none text-[#D8A871]">
        “
      </span>
      <blockquote className="mt-0.5 whitespace-normal break-keep text-[1.2rem] font-bold leading-[1.55] tracking-tight text-[#171B20] sm:text-[1.28rem]">{text}</blockquote>
      <figcaption className="mt-auto pt-4">
        <span className="block text-[1.02rem] font-bold text-[#8B5A2B]">— {who}</span>
        <span className="mt-0.5 block break-keep text-[0.94rem] text-[#5B636D]">{when}</span>
      </figcaption>
    </figure>
  )
}

export default function ClientStories() {
  const [paused, setPaused] = useState(false)
  const [allCases, setAllCases] = useState(false)
  const toggle = () => setPaused((v) => !v)
  const [lead, ...others] = CLIENT_STORIES
  const proofs = SHOW_PROOF_SLOTS ? PROOFS : PROOFS.filter((p) => p.src)
  const shots = proofs.filter((p) => p.src)
  const slots = proofs.filter((p) => !p.src)
  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8]">
      {/* ① 고객사 이야기 — 대표님들이 실제로 남기신 말씀 */}
      <div className="bg-[#FBF8F3] py-16 sm:py-24">
        <div className={WRAP}>
          <div className="text-center">
            <h2 id="stories-title" className="break-keep text-[2.3rem] font-black leading-[1.2] tracking-[-0.03em] text-[#0B0E12] sm:text-[3.3rem]">
              고객사 이야기
            </h2>
            <p className="mx-auto mt-3 max-w-2xl break-keep text-[1.18rem] leading-relaxed text-[#4B5563] sm:text-[1.35rem]">대표님들이 실제로 남겨 주신 말씀입니다.</p>
          </div>
        </div>

        {/* 카카오톡 말씀 줄 → 사례 인터뷰 말 줄 — 화면 끝에서 끝까지, 아주 천천히 왼쪽으로 */}
        <div data-reviews className="mt-10 sm:mt-14">
          <AutoStrip
            name="kakao"
            count={SLIDES.length}
            itemClass="w-[19.5rem] sm:w-[23rem]"
            label="고객사 카카오톡 메시지 — 천천히 왼쪽으로 흐르며, 옆으로 넘겨 볼 수 있어요"
            paused={paused}
            speed={29}
            renderItem={(i, real) => <KakaoCard s={SLIDES[i]} real={real} />}
          />
        </div>
        <div data-interviews className="mt-4 sm:mt-5">
          <AutoStrip
            name="interviews"
            count={REVIEWS.length}
            itemClass="w-[19.5rem] sm:w-[25rem]"
            label="사례 인터뷰에서 남기신 말 — 천천히 왼쪽으로 흐르며, 옆으로 넘겨 볼 수 있어요"
            paused={paused}
            speed={24}
            renderItem={(i, real) => <Quote {...REVIEWS[i]} real={real} />}
          />
        </div>

        <div className={WRAP}>
          <div className="mt-5 flex justify-center">
            <PauseButton paused={paused} onToggle={toggle} />
          </div>
          <p className="mt-4 break-keep text-center text-[0.96rem] leading-relaxed text-[#5B636D]">
            카카오톡 메시지는 받은 그대로 옮겼습니다. 회사 이름만 &lsquo;회사&rsquo;로 바꾸고, 긴 메시지는 일부만 실었습니다.
          </p>

          {/* 고객사별로 해 드린 일 — 첫 사례는 바로, 나머지는 [더 보기] */}
          <div data-story-inline className="mx-auto mt-14 max-w-5xl sm:mt-20">
            <h3 className={`text-[#171B20] ${BAND_TITLE}`}>고객사별로 해 드린 일</h3>
            <div className="mt-8 flex flex-col gap-5">
              <StoryCard s={lead} heading="h4" collapsible />
              {allCases && others.map((s) => <StoryCard key={s.id} s={s} heading="h4" collapsible />)}
            </div>
            <div className="mt-6 flex flex-col items-center gap-3">
              {!allCases && (
                <button
                  type="button"
                  data-story-expand
                  aria-expanded={false}
                  onClick={() => setAllCases(true)}
                  className="shine-cta group inline-flex min-h-[60px] w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-[#171B20] px-8 text-[1.15rem] font-black text-white shadow-[0_10px_24px_rgba(23,27,32,0.18)] transition-colors hover:bg-[#343B44] sm:w-auto"
                >
                  {/* 가끔 반짝 — 빛줄기(shine-cta)가 지나가고 별이 반짝인다. 움직임 줄이기 설정이면 둘 다 멈춤(index.css) */}
                  <span aria-hidden data-twinkle className="twinkle text-[1.05rem]">
                    ✨
                  </span>
                  다른 고객사 사례 더 보기
                  <svg viewBox="0 0 20 20" className="h-5 w-5 text-[#E8B89A]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 8l5 5 5-5" />
                  </svg>
                </button>
              )}
              <Link to={CLIENT_STORIES_PATH} data-story-more-link className="group inline-flex min-h-11 items-center gap-1.5 text-[1.08rem] font-black text-[#171B20] underline decoration-[#D8A871] decoration-2 underline-offset-[6px] hover:text-[#8B5A2B]">
                고객사별로 자세히 보기(정책자금 사례 포함) <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ② 이런 일을 합니다 — 한 줄로 흐름 */}
      <div className="bg-white py-12 sm:py-16">
        <div className={`${WRAP} flex items-center justify-between gap-4`}>
          <h3 className={`text-[#171B20] ${ROW_TITLE}`}>이런 일을 합니다</h3>
          <PauseButton paused={paused} onToggle={toggle} compact />
        </div>
        <div data-tag-board className="mt-6 sm:mt-8">
          <AutoStrip
            name="areas"
            count={AREAS.length}
            itemClass="w-[14rem] sm:w-[16.5rem]"
            fade="#FFFFFF"
            label="이런 일을 합니다 — 왼쪽으로 흐르며, 옆으로 넘겨 볼 수 있어요"
            paused={paused}
            speed={36}
            renderItem={(i, real) => {
              const a = AREAS[i]
              return (
                <div {...(real ? { 'data-tag-tile': a.tag } : {})} className="flex min-h-[13rem] flex-col items-center justify-center rounded-3xl bg-[#FBF8F3] px-4 py-6 text-center shadow-[0_6px_18px_rgba(23,27,32,0.08)] ring-1 ring-inset ring-[#EFE7DB] sm:min-h-[14.5rem] sm:px-6 sm:py-7">
                  <span aria-hidden className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-[2.2rem] leading-none shadow-[0_2px_8px_rgba(23,27,32,0.06)] sm:h-[4.5rem] sm:w-[4.5rem] sm:text-[2.5rem]">
                    {a.icon}
                  </span>
                  <p className="mt-3.5 break-keep text-[1.22rem] font-black leading-snug text-[#171B20] sm:text-[1.36rem]">{a.tag}</p>
                  <p className="mt-1.5 break-keep text-[1rem] leading-snug text-[#5B636D] sm:text-[1.08rem]">{a.short}</p>
                </div>
              )
            }}
          />
        </div>
      </div>

      {/* ③ 이런 결과들을 만들어 왔습니다 — 먹색 띠, 한 줄로 흐름 */}
      <div className="bg-[#171B20] py-12 text-white sm:py-16">
        <div className={`${WRAP} flex items-center justify-between gap-4`}>
          <h3 className={ROW_TITLE}>이런 결과들을 만들어 왔습니다</h3>
          <PauseButton paused={paused} onToggle={toggle} compact tone="dark" />
        </div>
        <div data-moments className="mt-6 sm:mt-8">
          <AutoStrip
            name="results"
            count={RESULTS.length}
            itemClass="w-[14rem] sm:w-[17rem]"
            fade="#171B20"
            arrowTone="dark"
            label="이런 결과들을 만들어 왔습니다 — 왼쪽으로 흐르며, 옆으로 넘겨 볼 수 있어요"
            paused={paused}
            speed={36}
            renderItem={(i, real) => {
              const m = RESULTS[i]
              return (
                <div className="min-h-[11.5rem] rounded-3xl bg-[#232931] p-5 shadow-[0_8px_22px_rgba(0,0,0,0.35)] ring-1 ring-inset ring-white/10 sm:min-h-[13rem] sm:p-7">
                  <span aria-hidden className="text-[1.9rem] leading-none">
                    {m.icon}
                  </span>
                  <p {...(real ? { 'data-moment-big': '' } : {})} className="mt-3 break-keep text-[1.45rem] font-black leading-tight tracking-tight text-[#E6C396] sm:text-[1.9rem]">
                    {m.big}
                  </p>
                  <p className="mt-2 break-keep text-[1.02rem] leading-snug text-slate-200 sm:text-[1.12rem]">{m.line}</p>
                </div>
              )
            }}
          />
        </div>
        <div className={WRAP}>
          <Link
            to={CASE_PATH}
            data-story-penguin
            className="group mx-auto mt-8 flex max-w-3xl flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#E6C396] to-[#C99257] px-6 py-5 text-center text-[#15110C] transition-[filter] hover:brightness-110 sm:mt-10 sm:flex-row sm:justify-between sm:text-left"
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
