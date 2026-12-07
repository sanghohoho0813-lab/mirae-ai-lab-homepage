// 고객사 이야기 — /business-services 비교표 아래.
// 대표님 방향(2026-12-04): 잘 되는 회사 홈페이지처럼 화면마다 메시지는 하나, 글은 짧게, 글자는 크게. 걸린 시간(1주일·16일 등)은 쓰지 않는다.
// 7차(2026-12-07): 고객 말씀 줄 1.2배 더(35 · 29px/초) · 카카오톡은 열한 곳(같은 고객사 최대 2장, 뉴본펭귄 3장)
//   이런 일을 합니다 → AX · 컨설팅 두 개만(멈춰 있음, 누르면 아래에 펼침 · AX 먼저) · 결과에 정책자금 · 정부지원금 · 고용지원금 · 과태료 없이
//   결과 칸 글자 가운데 정렬 · 뉴본펭귄 배지/띠는 3초마다 빛(glint) · '실제 서류'와 솔직함 두 줄은 뺐다(사례 카드에 있음) → 바로 서비스 고르기로.
//   ① 아이보리: 고객사 이야기 → 카카오톡 말씀 줄 → 사례 인터뷰 말 줄(제목 없이) → [멈춤]
//      → 고객사별로 해 드린 일: 첫 사례(뉴본펭귄)는 바로(번호 · 서류, 풀이는 [자세히 보기]) · [다른 고객사 사례 더 보기] → 고객사별로 자세히 보기
//   ② 흰색: 이런 일을 합니다 — [AX] [컨설팅]
//   ③ 먹색: 이런 결과들을 만들어 왔습니다 — 한 줄로 흐름 → 뉴본펭귄 사례 띠
// 흐르는 줄은 AutoStrip(transform 으로 부드럽게 · 폰은 카드 20% 작게 겹쳐 가운데가 가장 선명 · PC는 겹치지 않고 나란히 · 누르면 그 자리에서 확대).
// 카카오톡은 받은 메시지 그대로(회사 이름만 '회사'로) — 데이터 · 표현 규칙은 data/clientStories.ts 머리말 참고.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AREAS, AX_AREAS, CLIENT_STORIES, EXPERT_NOTE, RESULTS, REVIEWS } from '../../data/clientStories'
import { CLIENT_STORIES_PATH } from '../../lib/businessRoutes'
import AutoStrip, { PauseButton } from './AutoStrip'
import { KakaoCard, SLIDES } from './KakaoCards'
import StoryCard from './StoryCard'
import LineIcon from './LineIcon'

const CASE_PATH = '/business-services/cases/medical-waste'
const WRAP = 'mx-auto w-full max-w-6xl px-4 sm:px-6'
const BAND_TITLE = 'break-keep text-center text-[1.8rem] font-extrabold leading-[1.25] tracking-[-0.03em] sm:text-[2.5rem]'
/** 한 줄로 흐르는 띠의 머리 — 제목은 왼쪽, [멈춤]은 오른쪽(글자 크기는 BAND_TITLE 과 같다) */
const ROW_TITLE = 'min-w-0 break-keep text-[1.8rem] font-extrabold leading-[1.25] tracking-[-0.03em] sm:text-[2.5rem]'

/** 구간 제목 위 작은 영문 꼬리표 — 고급스럽게(2026-12-07). 가운데 정렬이면 양옆 가는 선 */
function Eyebrow({ children, tone = 'light', align = 'center' }: { children: string; tone?: 'light' | 'dark'; align?: 'center' | 'left' | 'left-lg-center' }) {
  // left-lg-center: 폰은 왼쪽(오른쪽에 [멈춤]), PC는 다른 구간 제목처럼 가운데
  const lgc = align === 'left-lg-center'
  return (
    <p data-eyebrow className={`flex items-center gap-3 text-[0.76rem] font-semibold uppercase tracking-[0.26em] sm:text-[0.8rem] ${align === 'center' ? 'justify-center' : lgc ? 'lg:justify-center' : ''} ${tone === 'dark' ? 'text-[#C9A06A]' : 'text-[#8A6534]'}`}>
      <span aria-hidden className="h-px w-7 bg-current opacity-50" />
      {children}
      {align !== 'left' && <span aria-hidden className={`h-px w-7 bg-current opacity-50 ${lgc ? 'hidden lg:block' : ''}`} />}
    </p>
  )
}

function Quote({ text, who, when, real }: { text: string; who: string; when: string; real: boolean }) {
  return (
    <figure {...(real ? { 'data-interview': '' } : {})} className="flex flex-col rounded-3xl bg-white p-6 shadow-[0_8px_22px_rgba(23,27,32,0.08)] ring-1 ring-inset ring-[#E7E1D8] sm:p-7">
      <span aria-hidden className="font-serif text-[2.8rem] leading-none text-[#C9A06A]">
        “
      </span>
      <blockquote className="mt-0.5 whitespace-normal break-keep text-[1.2rem] font-semibold leading-[1.6] tracking-tight text-[#171B20] sm:text-[1.28rem]">{text}</blockquote>
      <figcaption className="mt-auto pt-4">
        <span className="block text-[1.02rem] font-bold text-[#8B5A2B]">— {who}</span>
        <span className="mt-0.5 block break-keep text-[0.94rem] text-[#5B636D]">{when}</span>
      </figcaption>
    </figure>
  )
}

const WORK = {
  ax: { icon: 'cpu', label: 'AX', sub: 'AI로 일하는 방식을 바꾸는 시스템 · 새 서비스', items: AX_AREAS },
  consult: { icon: 'briefcase', label: '컨설팅', sub: '정책자금 · 인증 · 세무 · 노무 · 특허', items: AREAS },
} as const
type WorkKey = keyof typeof WORK

/** 이런 일을 합니다 — AX · 컨설팅 두 개(멈춰 있음). 누르면 그 아래에 하는 일이 펼쳐진다. 처음엔 AX */
function WorkTabs() {
  const [tab, setTab] = useState<WorkKey>('ax')
  const keys: WorkKey[] = ['ax', 'consult']
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const next = tab === 'ax' ? 'consult' : 'ax'
    setTab(next)
    document.getElementById(`work-tab-${next}`)?.focus()
  }
  return (
    <div data-work className="mx-auto mt-8 max-w-5xl">
      <div role="tablist" aria-label="이런 일을 합니다" className="grid grid-cols-2 gap-3 sm:gap-4" onKeyDown={onKey}>
        {keys.map((k) => {
          const w = WORK[k]
          const on = tab === k
          return (
            <button
              key={k}
              type="button"
              role="tab"
              id={`work-tab-${k}`}
              data-work-tab={k}
              aria-selected={on}
              aria-controls={`work-panel-${k}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setTab(k)}
              className={`group flex items-center justify-center gap-2.5 rounded-2xl px-3 py-3.5 text-left transition-colors sm:justify-start sm:gap-4 sm:px-6 sm:py-6 ${
                on ? 'bg-[#14181D] text-white shadow-[0_18px_40px_-12px_rgba(20,24,29,0.45)] ring-1 ring-[#C9A06A]/60' : 'bg-white text-[#171B20] ring-1 ring-inset ring-[#E4DCCF] hover:bg-[#FBF8F3]'
              }`}
            >
              <span aria-hidden className={`grid h-11 w-11 shrink-0 place-items-center rounded-full sm:h-14 sm:w-14 ${on ? 'bg-white/[0.07] text-[#E6C396] ring-1 ring-[#C9A06A]/40' : 'bg-white text-[#8A6534] ring-1 ring-[#E4DCCF]'}`}>
                <LineIcon name={w.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <span className="min-w-0 sm:flex-1">
                <span className={`block text-[1.55rem] font-extrabold leading-tight tracking-tight sm:text-[2rem] ${on ? 'text-[#E6C396]' : ''}`}>{w.label}</span>
                <span className={`mt-0.5 hidden break-keep text-[1rem] leading-snug sm:block ${on ? 'text-slate-300' : 'text-[#5B636D]'}`}>{w.sub}</span>
              </span>
              <svg viewBox="0 0 20 20" className={`hidden h-5 w-5 shrink-0 transition-transform sm:block ${on ? 'rotate-180 text-[#E6C396]' : 'text-[#8B5A2B]'}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 8l5 5 5-5" />
              </svg>
            </button>
          )
        })}
      </div>
      {/* 폰: 버튼 아래 한 줄로 고른 쪽 설명 */}
      <p data-work-sub className="mt-3 break-keep text-center text-[0.98rem] font-semibold text-[#5B636D] sm:hidden">{WORK[tab].sub}</p>
      {keys.map((k) => (
        <div key={k} role="tabpanel" id={`work-panel-${k}`} aria-labelledby={`work-tab-${k}`} data-work-panel={k} hidden={tab !== k}>
          <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4 lg:grid-cols-4">
          {WORK[k].items.map((a) => (
            <li key={a.tag} data-tag-tile={a.tag} className="flex flex-col items-center rounded-xl bg-[#FBF9F5] px-2.5 py-3.5 text-center ring-1 ring-inset ring-[#ECE5DA] sm:px-4 sm:py-5">
              <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#8A6534] ring-1 ring-[#E4DCCF] sm:h-11 sm:w-11">
                <LineIcon name={a.icon} className="h-[1.3rem] w-[1.3rem] sm:h-6 sm:w-6" />
              </span>
              <p className="mt-2.5 break-keep text-[1.05rem] font-bold leading-snug text-[#171B20] sm:text-[1.12rem]">{a.tag}</p>
              <p className="mt-1 break-keep text-[0.92rem] leading-snug text-[#5B636D] sm:text-[0.98rem]">{a.short}</p>
            </li>
          ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function ClientStories() {
  const [paused, setPaused] = useState(false)
  const [allCases, setAllCases] = useState(false)
  const toggle = () => setPaused((v) => !v)
  const [lead, ...others] = CLIENT_STORIES
  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8]">
      {/* ① 고객사 이야기 — 대표님들이 실제로 남기신 말씀 */}
      <div className="bg-[#FBF8F3] py-16 sm:py-24">
        <div className={WRAP}>
          <div className="text-center">
            <Eyebrow>Client Stories</Eyebrow>
            <h2 id="stories-title" className="mt-3 break-keep text-[2.3rem] font-extrabold leading-[1.2] tracking-[-0.035em] text-[#0B0E12] sm:text-[3.3rem]">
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
            speed={35}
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
            speed={29}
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
            <Eyebrow>Case Studies</Eyebrow>
            <h3 className={`mt-3 text-[#171B20] ${BAND_TITLE}`}>고객사별로 해 드린 일</h3>
            <p data-expert-note className="mx-auto mt-3 max-w-3xl break-keep text-center text-[0.96rem] leading-relaxed text-[#5B636D] sm:text-[1rem]">{EXPERT_NOTE}</p>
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
                  className="shine-cta group inline-flex min-h-[60px] w-full max-w-sm items-center justify-center gap-2.5 rounded-xl bg-[#14181D] px-8 text-[1.12rem] font-bold text-white shadow-[0_14px_30px_-12px_rgba(20,24,29,0.5)] ring-1 ring-[#C9A06A]/40 transition-colors hover:bg-[#262C33] sm:w-auto"
                >
                  {/* 가끔 반짝 — 빛줄기(shine-cta)가 지나가고 별이 반짝인다. 움직임 줄이기 설정이면 둘 다 멈춤(index.css) */}
                  <span aria-hidden data-twinkle className="twinkle text-[#E6C396]">
                    <LineIcon name="sparkle" className="h-5 w-5" />
                  </span>
                  다른 고객사 사례 더 보기
                  <svg viewBox="0 0 20 20" className="h-5 w-5 text-[#E8B89A]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 8l5 5 5-5" />
                  </svg>
                </button>
              )}
              <Link to={CLIENT_STORIES_PATH} data-story-more-link className="group inline-flex min-h-11 items-center gap-1.5 text-[1.05rem] font-bold text-[#171B20] underline decoration-[#D8A871] decoration-2 underline-offset-[6px] hover:text-[#8B5A2B]">
                고객사별로 자세히 보기(정책자금 사례 포함) <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ② 이런 일을 합니다 — [AX] [컨설팅] 두 개만, 누르면 아래에 펼침(AX 먼저) */}
      <div className="bg-white py-12 sm:py-16">
        <div className={WRAP}>
          <Eyebrow>What We Do</Eyebrow>
          <h3 className={`mt-3 text-[#171B20] ${BAND_TITLE}`}>이런 일을 합니다</h3>
          <WorkTabs />
        </div>
      </div>

      {/* ③ 이런 결과들을 만들어 왔습니다 — 먹색 띠, 한 줄로 흐름 */}
      <div className="bg-[#171B20] py-12 text-white sm:py-16">
        {/* PC: 제목은 다른 구간처럼 가운데, [멈춤]은 흐르는 줄 오른쪽 끝에 맞춘다(줄과 같은 폭 1400px · 안쪽 여백 64px) */}
        <div className={`${WRAP} relative flex items-end justify-between gap-4 lg:block lg:max-w-[1400px] lg:px-16`}>
          <div className="min-w-0 lg:text-center">
            <Eyebrow tone="dark" align="left-lg-center">Track Record</Eyebrow>
            <h3 className={`mt-3 ${ROW_TITLE}`}>이런 결과들을 만들어 왔습니다</h3>
          </div>
          <div className="lg:absolute lg:bottom-0 lg:right-16">
            <PauseButton paused={paused} onToggle={toggle} compact tone="dark" />
          </div>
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
                <div className="flex min-h-[11.5rem] flex-col items-center justify-center rounded-2xl border-t border-[#C9A06A]/45 bg-[#1F252C] p-5 text-center shadow-[0_18px_36px_-14px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/[0.07] sm:min-h-[13rem] sm:p-7">
                  <span aria-hidden className="text-[#C9A06A]">
                    <LineIcon name={m.icon} className="h-8 w-8" strokeWidth={1.4} />
                  </span>
                  <p {...(real ? { 'data-moment-big': '' } : {})} className="mt-3 break-keep text-[1.45rem] font-extrabold leading-tight tracking-tight text-[#E6C396] sm:text-[1.85rem]">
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
            className="glint group mx-auto mt-8 flex max-w-3xl flex-col items-center gap-1.5 rounded-2xl bg-[#1F252C] px-6 py-5 text-center text-white ring-1 ring-[#C9A06A]/55 transition-colors hover:bg-[#262D35] sm:mt-10 sm:flex-row sm:justify-between sm:px-8 sm:text-left"
          >
            <span className="min-w-0 break-keep">
              <span className="inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-[#C9A06A]">
                <LineIcon name="award" className="h-[1.1rem] w-[1.1rem]" /> 가장 자세한 기록
              </span>
              <span className="mt-1 block text-[1.22rem] font-extrabold leading-snug sm:text-[1.35rem]">신용보증기금 최대 10억 뉴본펭귄 최종 선정 이야기</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[1.05rem] font-bold text-[#E6C396]">
              사례 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        </div>
      </div>

    </section>
  )
}
