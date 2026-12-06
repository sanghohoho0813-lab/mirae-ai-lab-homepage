// 아주 천천히 왼쪽으로 흐르는 가로 한 줄 — 고객사 이야기의 카카오톡 말씀 · 사례 인터뷰 · 이런 일을 합니다 · 이런 결과들(대표님 방향 2026-12-06).
// · 손가락으로 밀거나(폰) 마우스로 끌어서(PC) 좌우로 넘겨 볼 수 있다. 넓은 화면에서는 양 끝 ‹ › 버튼으로 한 장씩.
// · 마우스를 올리거나 · 만지거나 · 키보드로 들어오면 멈추고, 손을 떼면 잠시 뒤 다시 흐른다. paused(공통 [멈춤] 버튼)면 계속 멈춤.
// · 끝없이 이어지도록 같은 묶음을 세 번 이어 붙이고 가운데 묶음부터 보여 준다(앞뒤 묶음은 화면 읽기 프로그램에서 숨김 · data-dup).
// · 움직임 줄이기(prefers-reduced-motion)를 켠 분께는 흐르지 않는다(넘겨 보기 · 버튼은 그대로).
// · 브라우저는 scrollLeft 를 정수로 반올림하므로, 흐르는 위치는 따로 소수로 들고 있다가 넣는다.
import { useEffect, useRef, useState, type ReactNode } from 'react'

export function usePrefersReducedMotion() {
  const [reduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  return reduce
}

export default function AutoStrip({
  name,
  count,
  renderItem,
  itemClass,
  label,
  paused,
  speed = 16,
  fade = 'from-[#FBF8F3]',
  align = 'items-center',
  arrowTone = 'light',
}: {
  /** data-strip 값(테스트 · 구분용) */
  name: string
  count: number
  /** 칸 안 내용. real=false 는 끝없이 잇기 위한 복사본 */
  renderItem: (i: number, real: boolean) => ReactNode
  /** 칸 폭 등 — li 에 붙는다 */
  itemClass: string
  label: string
  paused: boolean
  /** px/초 — '아주 천천히' */
  speed?: number
  /** 양 끝을 흐리게 하는 바탕색(그라데이션 시작색) */
  fade?: string
  align?: 'items-center' | 'items-stretch' | 'items-start'
  arrowTone?: 'light' | 'dark'
}) {
  const box = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(paused)
  const holdRef = useRef(0)
  const reduce = usePrefersReducedMotion()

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
        let s = pos + (speed * dt) / 1000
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
      holdRef.current = Math.max(holdRef.current, performance.now() + ms)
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
        if (e.button !== 0 || (e.target as HTMLElement).closest('a,button')) return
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
    // 글꼴이 늦게 들어오거나 화면 폭이 바뀌면 칸 폭이 달라진다 → 한 묶음 폭을 다시 잰다
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const before = unit
            measure()
            if (before && unit && before !== unit) el.scrollLeft = mine = pos = (el.scrollLeft / before) * unit
          })
        : null
    const list = el.querySelector('ul')
    if (list) ro?.observe(list)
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
  }, [reduce, speed])

  const step = (dir: -1 | 1) => {
    const el = box.current
    if (!el) return
    const li = el.querySelector<HTMLElement>('li:not([data-dup])')
    holdRef.current = performance.now() + 2200
    el.scrollBy({ left: dir * ((li?.offsetWidth ?? 300) + 16), behavior: 'smooth' })
  }

  const arrow = (dir: -1 | 1) => (
    <button
      type="button"
      data-strip-arrow={dir < 0 ? 'prev' : 'next'}
      onClick={() => step(dir)}
      aria-label={dir < 0 ? '이전으로 넘기기' : '다음으로 넘기기'}
      className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.14)] transition-colors sm:grid ${dir < 0 ? 'left-3 lg:left-5' : 'right-3 lg:right-5'} ${
        arrowTone === 'dark' ? 'bg-[#2A3038] text-white ring-1 ring-white/15 hover:bg-[#3A414B]' : 'bg-white text-[#253341] ring-1 ring-black/10 hover:bg-[#F2F5F8]'
      }`}
    >
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir < 0 ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'} />
      </svg>
    </button>
  )

  return (
    <div data-strip={name} className="relative">
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label={label}
        className="cursor-grab select-none overflow-x-auto [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D47A4A] [&::-webkit-scrollbar]:hidden"
      >
        <ul className={`flex w-max gap-4 px-4 py-2 sm:px-6 ${align}`}>
          {[0, 1, 2].map((c) =>
            Array.from({ length: count }, (_, i) => (
              <li
                key={`${c}-${i}`}
                {...(c !== 1 ? { 'data-dup': '' } : {})}
                {...(i === 0 ? { 'data-copy': c } : {})}
                aria-hidden={c !== 1 ? true : undefined}
                className={`shrink-0 ${itemClass}`}
              >
                {renderItem(i, c === 1)}
              </li>
            )),
          )}
        </ul>
      </div>
      {/* 양 끝을 바탕색으로 살짝 흐리게 — 이어지는 느낌 */}
      <span aria-hidden className={`pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r to-transparent sm:w-20 ${fade}`} />
      <span aria-hidden className={`pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l to-transparent sm:w-20 ${fade}`} />
      {arrow(-1)}
      {arrow(1)}
    </div>
  )
}

/** 공통 [멈춤] 버튼 — 페이지의 흐르는 줄을 한꺼번에 멈추고 다시 흐르게 한다. 움직임 줄이기 설정이면 보이지 않는다 */
export function PauseButton({ paused, onToggle, tone = 'light', compact = false }: { paused: boolean; onToggle: () => void; tone?: 'light' | 'dark'; compact?: boolean }) {
  const reduce = usePrefersReducedMotion()
  if (reduce) return null
  return (
    <button
      type="button"
      data-strip-pause
      aria-pressed={paused}
      aria-label={compact ? (paused ? '흐르는 카드 다시 움직이기' : '흐르는 카드 멈추기') : undefined}
      onClick={onToggle}
      className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-[0.98rem] font-bold transition-colors ${compact ? 'w-11' : 'min-w-[8.5rem] px-5'} ${
        tone === 'dark' ? 'bg-white/10 text-white ring-1 ring-inset ring-white/20 hover:bg-white/15' : 'bg-white text-[#253341] ring-1 ring-inset ring-[#D5DEE7] hover:bg-[#EEF3F8]'
      }`}
    >
      <span aria-hidden className="text-[0.9rem]">
        {paused ? '▶' : '❚❚'}
      </span>
      {!compact && (paused ? '다시 흐르기' : '멈춤')}
    </button>
  )
}
