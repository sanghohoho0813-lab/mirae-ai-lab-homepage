// 흐르는 가로 한 줄 — 고객사 이야기의 카카오톡 말씀 · 사례 인터뷰 · 이런 일을 합니다 · 이런 결과들(대표님 방향 2026-12-06 · 12-07).
// 목표: 가만히 보고만 있어도 '고객과 많이 소통하고, 고맙다는 말을 많이 듣는 실력 있는 곳'으로 느껴지게.
//   · 카드는 조금 작게(scale) · 서로 겹쳐서 많아 보이게 — 가운데 온 카드가 가장 크고 선명하고, 양옆으로 갈수록 작고 흐려진다.
//     흐림은 카드 투명도가 아니라 바탕색 막(맨 끝 span)으로 — 겹친 카드끼리 글자가 비쳐 보이지 않게.
//   · 속도감 있게, 그러나 부드럽게: scrollLeft(정수 반올림이라 끊겨 보임) 대신 transform(소수 px)으로 매 프레임 옮긴다.
//   · 누르면(탭/클릭) 다른 창으로 가지 않고, 그 카드가 가운데로 와서 살짝 커진다. 다시 누르거나 바깥을 누르거나 Esc 로 닫힘.
//   · 손가락으로 밀기 · 마우스로 끌기(놓으면 관성) · 트랙패드 가로 스크롤 · ← → 키 · 넓은 화면 양 끝 ‹ › 버튼.
//   · 마우스를 올리거나 · 만지거나 · 크게 본 카드가 있으면 멈추고, 손을 떼면 잠시 뒤 다시 흐른다. paused(공통 [멈춤])면 계속 멈춤.
//   · 끝없이 이어지게 카드 위치를 한 바퀴 길이로 돌려 쓴다. 화면이 넓으면 복사본을 더 붙인다(복사본은 화면 읽기에서 숨김 · data-dup).
//   · 움직임 줄이기(prefers-reduced-motion)를 켠 분께는 저절로 흐르지 않는다(넘겨 보기 · 확대는 그대로).
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function usePrefersReducedMotion() {
  const [reduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  return reduce
}

/** 테스트 · 확인용 — 지금 흐른 거리(px)를 영역 요소에 붙여 둔다 */
export type StripEl = HTMLDivElement & { stripPos?: number }

const ZOOM = 1.25 // 누른 카드 확대 배율(작게 줄여 둔 카드를 원래 크기 언저리로)

export default function AutoStrip({
  name,
  count,
  renderItem,
  itemClass,
  label,
  paused,
  speed = 24,
  scale = 0.8,
  overlap = 0.3,
  fade = '#FBF8F3',
  arrowTone = 'light',
}: {
  /** data-strip 값(테스트 · 구분용) */
  name: string
  count: number
  /** 칸 안 내용. real=false 는 끝없이 잇기 위한 복사본 */
  renderItem: (i: number, real: boolean) => ReactNode
  /** 카드 원래 폭(줄이기 전) — 예: w-[23rem] */
  itemClass: string
  label: string
  paused: boolean
  /** px/초 */
  speed?: number
  /** 카드 크기 배율(0.8 = 20% 작게) */
  scale?: number
  /** 이웃 카드와 겹치는 비율(카드 폭 기준) */
  overlap?: number
  /** 양 끝을 흐리게 하는 바탕색 */
  fade?: string
  arrowTone?: 'light' | 'dark'
}) {
  const box = useRef<StripEl>(null)
  const list = useRef<HTMLUListElement>(null)
  const reduce = usePrefersReducedMotion()
  const [copies, setCopies] = useState(2)
  const [height, setHeight] = useState(0)
  const [zoomed, setZoomed] = useState<number | null>(null)
  const pausedRef = useRef(paused)
  const zoomRef = useRef<number | null>(null)
  // 바깥(버튼 · 키)에서 넣는 명령: 몇 칸 움직이기 / 몇 번 카드를 가운데로
  const cmd = useRef<{ by?: number; center?: number } | null>(null)
  // 카드 폭 · 영역 폭 — 매 프레임 재지 않고 크기가 바뀔 때만(ResizeObserver)
  const dims = useRef({ w: 0, vw: 0 })

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])
  useEffect(() => {
    zoomRef.current = zoomed
    if (zoomed !== null) cmd.current = { center: zoomed }
  }, [zoomed])

  // 카드 높이(가장 큰 카드) · 복사본 수 — 글꼴이 늦게 들어오거나 화면 폭이 바뀌면 다시 잰다
  useLayoutEffect(() => {
    const el = box.current
    const ul = list.current
    if (!el || !ul) return
    const measure = () => {
      const items = [...ul.children] as HTMLElement[]
      if (!items.length) return
      const w = items[0].offsetWidth
      dims.current = { w, vw: el.clientWidth }
      // 카드 세로 크기를 가장 큰 카드에 맞춘다(대칭) — 잠깐 auto 로 풀어 제 키를 잰 뒤 가장 큰 값으로 고정
      ul.style.setProperty('--card-h', 'auto')
      const h = Math.max(...items.slice(0, count).map((li) => li.offsetHeight))
      ul.style.setProperty('--card-h', `${(h / scale).toFixed(2)}px`)
      setHeight(h)
      const step = w * (1 - overlap)
      const need = Math.max(1, Math.ceil((el.clientWidth + 2 * w) / (count * step)))
      setCopies((c) => (c === need ? c : need))
    }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    let alive = true
    document.fonts?.ready.then(() => alive && measure())
    return () => {
      alive = false
      ro?.disconnect()
    }
  }, [count, overlap, scale, copies])

  useEffect(() => {
    const el = box.current
    const ul = list.current
    if (!el || !ul) return
    const items = () => [...ul.children] as HTMLElement[]
    let w = 0
    let vw = 0
    let pos = 0
    let started = false
    let last = 0
    let raf = 0
    let hover = false
    let visible = true
    let hold = 0
    let tween: number | null = null // 목표 위치
    let vel = 0 // 관성 속도(px/ms)
    let drag: { id: number; x0: number; p0: number; lx: number; lt: number; moved: number } | null = null
    const now = () => performance.now()

    const frame = (t: number) => {
      const dt = last ? Math.min(t - last, 50) : 16
      last = t
      const li = items()
      const n = li.length
      if (n && visible && dims.current.w) {
        w = dims.current.w
        vw = dims.current.vw
        const step = w * (1 - overlap)
        const total = n * step
        if (!started && w && vw) {
          pos = w / 2 - vw / 2 // 첫 카드가 가운데에서 시작
          started = true
        }
        // 명령 처리
        const c = cmd.current
        if (c) {
          cmd.current = null
          if (c.by) tween = (tween ?? pos) + c.by * step
          if (c.center !== undefined) {
            const k = c.center
            const x = (((k * step - pos + w) % total) + total) % total - w
            tween = pos + (x + w / 2 - vw / 2)
          }
          vel = 0
          hold = now() + 1800
        }
        if (drag) {
          /* 위치는 pointermove 에서 */
        } else if (tween !== null) {
          const k = reduce ? 1 : 1 - Math.exp(-dt / 110)
          pos += (tween - pos) * k
          if (Math.abs(tween - pos) < 0.3) {
            pos = tween
            tween = null
          }
        } else if (Math.abs(vel) > 0.01) {
          pos += vel * dt
          vel *= Math.exp(-dt / 320)
          if (Math.abs(vel) <= 0.01) hold = now() + 1200
        } else if (!(reduce || pausedRef.current || hover || zoomRef.current !== null || t < hold)) {
          pos += (speed * dt) / 1000
        }
        el.stripPos = pos
        // 카드 배치 — 가운데일수록 크고 선명하게, 위로
        const half = vw / 2
        const reach = Math.max(half, 2 * step)
        const zq = step / 8
        for (let k = 0; k < n; k++) {
          const x = (((k * step - pos + w) % total) + total) % total - w
          const s = li[k].style
          const dist = Math.abs(x + w / 2 - half)
          const nd = Math.min(dist / reach, 1)
          const isZoom = zoomRef.current === k
          const sc = isZoom ? ZOOM : 1 - 0.2 * nd
          // 매 프레임 바뀌는 건 transform 하나(화면 합성만 다시 — 카드를 다시 그리지 않음)
          s.transform = `translate3d(${x.toFixed(2)}px,-50%,0) scale(${sc.toFixed(4)})`
          // 겹침 순서 · 흐림은 값이 바뀔 때만 넣는다(쓸데없는 다시 그리기 방지)
          const z = String(isZoom ? 3000 : 1000 - Math.floor(dist / zq))
          if (s.zIndex !== z) s.zIndex = z
          // 흐리게는 카드 자체 투명도가 아니라 바탕색 막으로 — 겹친 뒤 카드 글자가 비쳐 보이지 않게(막은 따로 합성되는 층)
          const veil = li[k].lastElementChild as HTMLElement | null
          const vo = isZoom ? '0' : (Math.round(66 * nd) / 100).toString()
          if (veil && veil.style.opacity !== vo) veil.style.opacity = vo
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const indexAt = (target: EventTarget | null) => {
      const li = (target as HTMLElement | null)?.closest?.('li[data-idx]') as HTMLElement | null
      return li ? Number(li.dataset.idx) : null
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button,a')) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      drag = { id: e.pointerId, x0: e.clientX, p0: pos, lx: e.clientX, lt: now(), moved: 0 }
      vel = 0
      tween = null
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* 무시 */
      }
    }
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const t = now()
      const dx = e.clientX - drag.x0
      drag.moved = Math.max(drag.moved, Math.abs(dx))
      pos = drag.p0 - dx
      const v = -(e.clientX - drag.lx) / Math.max(t - drag.lt, 1)
      vel = vel * 0.6 + v * 0.4
      drag.lx = e.clientX
      drag.lt = t
      if (drag.moved > 6 && zoomRef.current !== null) setZoomed(null)
      if (drag.moved > 6) el.style.cursor = 'grabbing'
    }
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const tap = drag.moved <= 6 && e.type === 'pointerup'
      if (!tap && now() - drag.lt > 80) vel = 0 // 멈춘 채 손을 떼면 관성 없음
      if (tap) vel = 0
      drag = null
      el.style.cursor = ''
      hold = now() + 1500
      if (tap) {
        const k = indexAt(e.target) ?? indexAt(document.elementFromPoint(e.clientX, e.clientY))
        if (k !== null) setZoomed((z) => (z === k ? null : k))
      }
    }
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      tween = null
      vel = 0
      pos += e.deltaX
      hold = now() + 1500
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') cmd.current = { by: 1 }
      else if (e.key === 'ArrowLeft') cmd.current = { by: -1 }
      else if (e.key === 'Escape') setZoomed(null)
      else return
      e.preventDefault()
    }
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hover = true
    }
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hover = false
    }
    // 크게 본 카드는 바깥을 누르면 닫힘
    const onDocDown = (e: PointerEvent) => {
      if (zoomRef.current !== null && !el.contains(e.target as Node)) setZoomed(null)
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('keydown', onKey)
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerdown', onDocDown)
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: '120px 0px' }) : null
    io?.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('keydown', onKey)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerdown', onDocDown)
      io?.disconnect()
    }
  }, [reduce, speed, overlap])

  const arrow = (dir: -1 | 1) => (
    <button
      type="button"
      data-strip-arrow={dir < 0 ? 'prev' : 'next'}
      onClick={() => {
        setZoomed(null)
        cmd.current = { by: dir }
      }}
      aria-label={dir < 0 ? '이전으로 넘기기' : '다음으로 넘기기'}
      style={{ zIndex: 3100 }}
      className={`absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.14)] transition-colors sm:grid ${dir < 0 ? 'left-3 lg:left-5' : 'right-3 lg:right-5'} ${
        arrowTone === 'dark' ? 'bg-[#2A3038] text-white ring-1 ring-white/15 hover:bg-[#3A414B]' : 'bg-white text-[#253341] ring-1 ring-black/10 hover:bg-[#F2F5F8]'
      }`}
    >
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir < 0 ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'} />
      </svg>
    </button>
  )

  const n = copies * count
  return (
    <div data-strip={name} className="relative" style={{ zIndex: zoomed !== null ? 30 : undefined }}>
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label={label}
        data-zoomed-open={zoomed !== null ? '' : undefined}
        // 가로로만 자른다(overflow-x: clip) — 크게 본 카드는 위아래로 넘쳐도 보이게
        style={{ height: height ? height + 24 : undefined, overflowX: 'clip', overflowY: 'visible', touchAction: 'pan-y' }}
        className="relative cursor-grab select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D47A4A]"
      >
        <ul ref={list} className="absolute inset-0">
          {Array.from({ length: n }, (_, k) => {
            const i = k % count
            const real = k < count
            return (
              <li
                key={k}
                data-idx={k}
                {...(!real ? { 'data-dup': '' } : {})}
                {...(zoomed === k ? { 'data-zoomed': '' } : {})}
                aria-hidden={real ? undefined : true}
                className={`absolute left-0 top-1/2 origin-center cursor-pointer [will-change:transform] ${zoomed === k ? 'drop-shadow-[0_18px_30px_rgba(0,0,0,0.28)]' : ''}`}
                style={{ transform: 'translate3d(-200vw,-50%,0)' }}
              >
                <div className={`flex flex-col [&>*]:flex-1 ${itemClass}`} style={{ zoom: scale, height: 'var(--card-h, auto)' }}>
                  {renderItem(i, real)}
                </div>
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.2rem] [will-change:opacity]" style={{ background: fade, opacity: 0 }} />
              </li>
            )
          })}
        </ul>
      </div>
      {/* 양 끝을 바탕색으로 살짝 흐리게 — 이어지는 느낌(크게 본 카드보다는 아래) */}
      <span aria-hidden style={{ zIndex: 2000, backgroundImage: `linear-gradient(to right, ${fade}, transparent)` }} className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-16" />
      <span aria-hidden style={{ zIndex: 2000, backgroundImage: `linear-gradient(to left, ${fade}, transparent)` }} className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-16" />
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
