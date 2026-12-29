// 화면마다 보던 자리를 기억한다 — 뒤로 · 앞으로 가면 그 자리로 돌아간다(components/ScrollToTop 이 쓴다).
// 기록 한 칸(history.state.key)마다 하나씩 적는다. 메뉴 · 상담 창이 쌓는 표시 칸은 같은 key 를 물려받아 같은 자리로 친다.
// 브라우저에 맡기지 않는 이유: 화면이 바뀌기 전에 먼저 옮겨 한 번 번쩍이고, 늦게 그려지는 화면에서는 자리를 못 찾는다.
import { onVisitorScroll } from './visitorScroll'

const STORE = 'miraePlaces'
/** 우리가 스스로 새로고침할 때 남기는 표시 — 읽던 자리를 그대로 둔다(index.html 의 짧은 스크립트도 쓴다) */
const KEEP = 'miraeKeepPlace'

const session = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k)
    } catch {
      return null
    }
  },
  set: (k: string, v: string | null) => {
    try {
      if (v === null) sessionStorage.removeItem(k)
      else sessionStorage.setItem(k, v)
    } catch {
      // 저장이 막혀도 이 문서 안에서는 그대로 동작한다
    }
  },
}

const places = new Map<string, number>()
let here = ''
let firstEntry = true
/** 이 문서가 뒤로 · 앞으로, 또는 우리 스스로의 새로고침으로 열렸는가 — 그러면 보던 자리에서 시작한다 */
let resumed = false

const keyNow = () => (window.history.state as { key?: string } | null)?.key ?? 'default'
const loadType = () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type

/** 읽던 자리를 지키며 새로 연다 */
export function reloadInPlace() {
  session.set(KEEP, '1')
  window.location.reload()
}

/** 앱이 뜰 때 한 번 — 자리를 적기 시작한다. 돌려준 함수로 멈춘다 */
export function keepPlaces(): () => void {
  resumed = session.get(KEEP) !== null || loadType() === 'back_forward'
  session.set(KEEP, null)
  try {
    for (const [k, y] of JSON.parse(session.get(STORE) ?? '[]') as [string, number][]) places.set(k, y)
  } catch {
    // 망가진 기록은 버린다
  }
  const manual = () => {
    window.history.scrollRestoration = 'manual'
  }
  // 지금 칸의 움직임만 적는다 — 옮겨 가는 사이(주소는 새 화면, 보이는 건 아직 옛 화면)에 생긴 움직임은 버린다
  const note = () => {
    if (keyNow() === here) places.set(here, Math.round(window.scrollY))
  }
  const leave = () => {
    window.history.scrollRestoration = 'auto' // 다른 사이트에 다녀오면 코드보다 먼저 브라우저가 자리를 찾아 준다
    session.set(STORE, JSON.stringify([...places].slice(-60)))
  }
  const back = (e: PageTransitionEvent) => {
    if (e.persisted) manual()
  }
  // 브라우저가 자리를 찾아 주는 중이면 끝난 다음에 넘겨받는다
  const later = () => window.setTimeout(manual)
  if (resumed && document.readyState !== 'complete') window.addEventListener('load', later, { once: true })
  else manual()
  window.addEventListener('scroll', note, { passive: true })
  window.addEventListener('pagehide', leave)
  window.addEventListener('pageshow', back)
  return () => {
    window.removeEventListener('load', later)
    window.removeEventListener('scroll', note)
    window.removeEventListener('pagehide', leave)
    window.removeEventListener('pageshow', back)
  }
}

/** 뒤로 · 앞으로 온 화면이면 보던 자리, 아니면 undefined */
export function placeOf(key: string, navType: string): number | undefined {
  if (navType !== 'POP' || (firstEntry && !resumed)) return undefined
  return places.get(key)
}

/** 화면에 도착했다 — moved: 이 문서 안에서 옮겨 온 것인가 */
export function arrive(key: string, moved: boolean) {
  here = key
  if (moved) firstEntry = false
  else if (!places.has(key)) places.set(key, Math.round(window.scrollY))
}

/** 새로고침으로 열렸는가(우리 스스로 한 새로고침은 빼고) — 그러면 맨 위에서 시작한다 */
export const freshReload = () => !resumed && loadType() === 'reload'

/** 그 자리로 간다. 그림이 늦게 들어와 밀리면 몇 번 다시 맞추고, 방문자가 움직이면 손을 뗀다 */
export function holdAt(y: number): () => void {
  const go = () => window.scrollTo({ top: y, left: 0, behavior: 'instant' })
  go()
  const timers = [60, 160, 320, 560].map((d) => window.setTimeout(go, d))
  window.addEventListener('load', go, { once: true })
  const stop = () => {
    timers.forEach(clearTimeout)
    window.removeEventListener('load', go)
  }
  const off = onVisitorScroll(stop)
  return () => {
    stop()
    off()
  }
}
