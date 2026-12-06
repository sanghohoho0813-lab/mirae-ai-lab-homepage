// 고객사 카카오톡 말씀 — 가로 한 줄로 나란히, 아주 천천히 왼쪽으로 흐른다(대표님 방향 2026-12-06 3차).
// · 손가락으로 밀거나(폰) 마우스로 끌어서(PC) 좌우로 넘겨 볼 수 있고, ‹ › 버튼으로 한 장씩 넘길 수도 있다.
// · 마우스를 올리거나 · 만지거나 · 키보드로 들어오면 멈추고, 손을 떼면 잠시 뒤 다시 흐른다. [멈춤] 버튼으로 계속 멈춰 둘 수 있다.
// · 끝없이 이어지도록 같은 카드 묶음을 세 번 이어 붙이고 가운데 묶음부터 보여 준다(앞뒤 묶음은 화면 읽기 프로그램에서 숨김).
// · 움직임 줄이기(prefers-reduced-motion)를 켠 분께는 흐르지 않는다.
// 카드: 뉴본펭귄 고객사 대화(날짜별 4장, 금색 테두리) + 다른 고객사 메시지 8장을 섞어서. 내용은 data/clientStories.ts(받은 메시지 그대로).
import { useEffect, useRef, useState } from 'react'
import { KAKAO_THANKS, PENGUIN_CHAT, type ChatMsg } from '../../data/clientStories'

/** 흐르는 속도(px/초) — '아주 천천히' */
const SPEED = 16
const KAKAO_BG = 'bg-[#B2C7DA]'

type Msg = ChatMsg & { noTime?: boolean }
type Slide = { id: string; note: string; icon: string; penguin?: boolean; msgs: Msg[] }

const PENGUIN: Slide[] = PENGUIN_CHAT.map((d, i) => ({
  id: `penguin-${i + 1}`,
  note: d.date,
  icon: '🚛',
  penguin: true,
  msgs: d.msgs.map((m) => (m.me ? m : { ...m, who: `의료폐기물 기업 ${m.who}` })),
}))
const THANKS: Slide[] = KAKAO_THANKS.map((k) => ({
  id: k.id,
  note: k.note,
  icon: k.icon,
  msgs: k.lines.map((l, i) => ({ who: k.who, hm: k.hm, text: l, noTime: i < k.lines.length - 1 })),
}))
// 뉴본펭귄 대화를 사이사이에: 8월 5일 → 새해 인사 → 근로계약서 → 10월 28일 → … (PENGUIN: 8.5 · 8.16 · 10.28 · 11.24)
const T = THANKS
const P = PENGUIN
export const SLIDES: Slide[] = [P[0], T[0], T[1], P[2], T[2], T[3], P[3], T[4], T[5], P[1], T[6], T[7]].filter(Boolean)

/** 17:02 → 오후 5:02 (카카오톡 표기) */
function ampm(hm: string) {
  const [h, m] = hm.split(':').map(Number)
  return `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')}`
}

function Time({ hm }: { hm: string }) {
  return <time className="shrink-0 pb-0.5 text-[0.74rem] leading-none text-[#3A4855]">{ampm(hm)}</time>
}

function SlideCard({ s, copy, real }: { s: Slide; copy?: number; real: boolean }) {
  return (
    <li
      {...(real ? { 'data-kakao-card': s.id } : { 'data-kakao-dup': '' })}
      {...(s.penguin ? { 'data-penguin': '' } : {})}
      {...(copy !== undefined ? { 'data-copy': copy } : {})}
      aria-hidden={real ? undefined : true}
      className="w-[19.5rem] shrink-0 sm:w-[23rem]"
    >
      <figure className={`flex w-full flex-col gap-2.5 rounded-[1.5rem] ${KAKAO_BG} px-3.5 pb-4 pt-3.5 sm:px-4 ${s.penguin ? 'ring-[2.5px] ring-[#D8A871]' : 'ring-1 ring-black/5'}`}>
        {s.penguin && (
          <p className="flex justify-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#E6C396] to-[#C99257] px-3 py-1 text-[0.84rem] font-black text-[#15110C]">
              <span aria-hidden>🐧</span> 신용보증기금 뉴본펭귄 최종 선정 기업
            </span>
          </p>
        )}
        <p className="flex justify-center">
          <span className="rounded-full bg-[#5A6F82] px-3.5 py-1 text-[0.82rem] font-medium text-white sm:text-[0.86rem]">{s.note}</span>
        </p>
        <blockquote className="flex flex-col gap-1.5">
          {s.msgs.map((m, i) => {
            if (m.me)
              return (
                <div key={i} data-chat-me className="mt-1 flex items-end justify-end gap-1.5">
                  <Time hm={m.hm} />
                  {m.file ? (
                    <p className="flex items-center gap-2.5 rounded-[18px] rounded-tr-[5px] bg-white px-3 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
                      <span aria-hidden className="grid h-9 w-9 place-items-center rounded-lg bg-[#3B82C4] text-[1.05rem]">
                        📄
                      </span>
                      <span className="text-[1rem] font-semibold text-[#191919]">{m.text}</span>
                    </p>
                  ) : (
                    <p className="max-w-[15rem] whitespace-pre-line break-keep rounded-[18px] rounded-tr-[5px] bg-[#FEE500] px-3.5 py-2.5 text-[1.03rem] leading-[1.55] text-[#191919] sm:text-[1.08rem]">{m.text}</p>
                  )}
                </div>
              )
            const prev = s.msgs[i - 1]
            const first = !prev || prev.me || prev.who !== m.who
            return (
              <div key={i} className={first && i > 0 ? 'mt-1' : ''}>
                {first && (
                  <p className="mb-1 flex items-center gap-1.5 break-keep text-[0.88rem] font-semibold text-[#253341]">
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-[10px] bg-[#EEF2F6] text-[1rem] leading-none">
                      {s.icon}
                    </span>
                    {m.who}
                  </p>
                )}
                <div className="flex items-end gap-1.5">
                  <p
                    data-bubble
                    className={`whitespace-pre-line break-keep rounded-[18px] bg-white px-3.5 py-2.5 text-[1.03rem] leading-[1.55] text-[#191919] shadow-[0_1px_1px_rgba(0,0,0,0.06)] sm:text-[1.08rem] ${first ? 'rounded-tl-[5px]' : ''}`}
                  >
                    {m.text}
                  </p>
                  {!m.noTime && <Time hm={m.hm} />}
                </div>
              </div>
            )
          })}
        </blockquote>
      </figure>
    </li>
  )
}

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  return (
    <button
      type="button"
      data-kakao-arrow={dir < 0 ? 'prev' : 'next'}
      onClick={onClick}
      aria-label={dir < 0 ? '이전 메시지' : '다음 메시지'}
      className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#253341] ring-1 ring-inset ring-[#D5DEE7] transition-colors hover:bg-[#EEF3F8]"
    >
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir < 0 ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'} />
      </svg>
    </button>
  )
}

export default function KakaoStrip() {
  const box = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const holdRef = useRef(0)
  const [reduce] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const el = box.current
    if (!el) return
    let unit = 0
    let pos = 0
    let mine = -1 // 마지막으로 코드가 정한 scrollLeft — 이것과 다르면 사람이 움직인 것
    let last = 0
    let raf = 0
    let hover = false
    let focus = false
    let touch = false
    let visible = true
    let drag: { x: number; s: number } | null = null
    const now = () => performance.now()
    const measure = () => {
      const a = el.querySelector<HTMLElement>('[data-copy="0"]')
      const b = el.querySelector<HTMLElement>('[data-copy="1"]')
      if (a && b) unit = b.offsetLeft - a.offsetLeft
    }
    measure()
    el.scrollLeft = pos = mine = unit
    const tick = (t: number) => {
      const dt = last ? Math.min(t - last, 100) : 0
      last = t
      if (reduce || pausedRef.current || hover || focus || touch || drag || !visible || document.hidden || t < holdRef.current || !unit) {
        pos = el.scrollLeft
      } else {
        let s = pos + (SPEED * dt) / 1000
        // 가운데 묶음 언저리에 머물게 — 같은 카드끼리라 한 묶음만큼 건너뛰어도 화면은 그대로
        if (s >= unit * 2) s -= unit
        if (s < unit * 0.5) s += unit
        pos = s
        el.scrollLeft = s
        mine = el.scrollLeft
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const hold = (ms: number) => {
      holdRef.current = Math.max(holdRef.current, now() + ms)
    }
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - mine) > 2) hold(1800)
    }
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hover = true
    }
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hover = false
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        if (e.button !== 0) return
        drag = { x: e.clientX, s: el.scrollLeft }
        el.setPointerCapture(e.pointerId)
        el.style.cursor = 'grabbing'
      } else touch = true
    }
    const onMove = (e: PointerEvent) => {
      if (drag) el.scrollLeft = drag.s - (e.clientX - drag.x)
    }
    const onUp = (e: PointerEvent) => {
      if (drag) {
        drag = null
        el.style.cursor = ''
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      }
      touch = false
      hold(1800)
    }
    const onFocusIn = () => {
      focus = true
    }
    const onFocusOut = () => {
      focus = false
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('focusin', onFocusIn)
    el.addEventListener('focusout', onFocusOut)
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([en]) => (visible = en.isIntersecting)) : null
    io?.observe(el)
    // 글꼴이 늦게 들어오거나 화면 폭이 바뀌면 카드 폭이 달라진다 → 한 묶음 폭을 다시 잰다
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const before = unit
            measure()
            if (before && unit && before !== unit) {
              el.scrollLeft = mine = pos = (el.scrollLeft / before) * unit
            }
          })
        : null
    const first = el.querySelector('ul')
    if (first) ro?.observe(first)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('focusin', onFocusIn)
      el.removeEventListener('focusout', onFocusOut)
      io?.disconnect()
      ro?.disconnect()
    }
  }, [reduce])

  const step = (dir: -1 | 1) => {
    const el = box.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('[data-kakao-card]')
    holdRef.current = performance.now() + 2200
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 16), behavior: 'smooth' })
  }

  return (
    <div data-kakao-strip>
      <div className="relative">
        <div
          ref={box}
          tabIndex={0}
          role="region"
          aria-label="고객사 카카오톡 메시지 — 천천히 왼쪽으로 흐르며, 옆으로 넘겨 볼 수 있어요"
          className="cursor-grab select-none overflow-x-auto [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D47A4A] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex w-max items-center gap-4 px-4 py-2 sm:px-6">
            {[0, 1, 2].map((c) => SLIDES.map((s, i) => <SlideCard key={`${c}-${s.id}`} s={s} real={c === 1} copy={i === 0 ? c : undefined} />))}
          </ul>
        </div>
        {/* 양 끝을 바탕색으로 살짝 흐리게 — 이어지는 느낌 */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#FBF8F3] to-transparent sm:w-20" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#FBF8F3] to-transparent sm:w-20" />
      </div>
      <div className="mt-5 flex items-center justify-center gap-3">
        <Arrow dir={-1} onClick={() => step(-1)} />
        {!reduce && (
          <button
            type="button"
            data-kakao-pause
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className="inline-flex h-12 min-w-[8.5rem] items-center justify-center gap-1.5 rounded-full bg-white px-5 text-[1rem] font-bold text-[#253341] ring-1 ring-inset ring-[#D5DEE7] transition-colors hover:bg-[#EEF3F8]"
          >
            <span aria-hidden>{paused ? '▶' : '❚❚'}</span>
            {paused ? '다시 흐르기' : '멈춤'}
          </button>
        )}
        <Arrow dir={1} onClick={() => step(1)} />
      </div>
    </div>
  )
}
