// 코드 분할된 화면 파일(청크)을 못 불러왔을 때의 복구.
//
// 왜 필요한가: 배포가 새로 되면 예전 화면을 열어 둔 탭은 이미 사라진 파일 이름을 요청한다.
// 하루에도 여러 번 배포하므로 실제로 일어나는 일이다.
//
// 대응: 한 번만 새로고침해 새 index.html(= 새 파일 이름)을 받게 한다.
// 30초 안에 또 실패하면 새로고침하지 않고 에러 화면(직접 새로고침 버튼)으로 넘긴다 — 무한 새로고침 방지.
// 배포가 퍼지는 몇 초 사이에는 새 파일도 '없음(404)'으로 올 수 있고 브라우저가 그 답을 기억한다 → 새로고침 전에 그 기억을 지운다.
// 못 받은 파일의 주소는 index.html 의 짧은 스크립트가 모은다(첫 코드 자체를 못 받은 경우도 그 스크립트가 되살린다).
import { createElement, lazy, useState, type ComponentProps, type ComponentType } from 'react'
import { reloadInPlace } from './scrollMemory'

const KEY = 'miraeChunkReloadAt'
const WINDOW_MS = 30_000

export function isChunkLoadError(e: unknown): boolean {
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e ?? '')
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk [\w-]+ failed|Unable to preload CSS|MIME type/i.test(msg)
}

/** 서버에 닿지 않는 상태인가 — 와이파이는 잡혀 있어도(onLine) 실제로는 안 될 수 있어 직접 물어본 결과도 함께 본다 */
let unreachable = false
export const isOffline = () => unreachable || navigator.onLine === false

const reach = () =>
  fetch(window.location.pathname, { method: 'HEAD', cache: 'no-store' }).then(
    () => !(unreachable = false),
    () => !(unreachable = true),
  )

/** 서버에 닿으면 읽던 자리 그대로 새로 연다. 신호가 약할 때 바로 새로고침하면 브라우저의 '인터넷 연결 없음' 화면이 되므로 2초마다 확인한다.
 *  칸에 적는 중이면 끝날 때까지 기다린다. 돌려준 함수를 부르면 그만둔다 */
export function reloadWhenReachable(): () => void {
  let timer = 0
  let stopped = false
  const typing = () => document.activeElement?.matches('input, textarea, select') ?? false
  const check = async () => {
    const ok = !typing() && (await reach())
    if (stopped) return
    if (ok && !typing()) reloadInPlace()
    else timer = window.setTimeout(check, 2000)
  }
  void check()
  return () => {
    stopped = true
    window.clearTimeout(timer)
  }
}

let recovering: Promise<boolean> = Promise.resolve(false)
/** 새로고침을 시작했는가 — 서버에 닿지 않으면(새로고침하지 않고) false 로 끝난다 */
const reloading = () => recovering

/** 인터넷이 끊겼거나, 최근 30초 안에 이미 새로고침했거나, 저장소가 막혀 기록을 못 남기면 새로고침하지 않고 false */
export function reloadOnce(): boolean {
  const w = window as Window & { __missing?: string[]; __reloading?: boolean }
  if (w.__reloading) return true
  if (isOffline()) return false
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0)
    if (Date.now() - last < WINDOW_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return false
  }
  w.__reloading = true
  const forget = Promise.all((w.__missing ?? []).map((u) => fetch(u, { cache: 'reload' }).catch(() => null)))
  recovering = Promise.race([forget, new Promise((r) => setTimeout(r, 1500))])
    .then(reach)
    .then((ok) => {
      if (ok) reloadInPlace()
      else {
        // 배포가 바뀐 게 아니라 인터넷이 끊긴 것 — 새로고침하지 않았으니 기록도 되돌린다
        w.__reloading = false
        sessionStorage.removeItem(KEY)
      }
      return ok
    })
  return true
}

// 지금 다음 화면의 코드를 기다리는 중인가(누른 링크만 — 미리 받아 두는 것은 세지 않는다)
let waiting = 0
const watchers = new Set<() => void>()
export const pageLoading = () => waiting > 0
export const onPageLoading = (f: () => void) => {
  watchers.add(f)
  return () => watchers.delete(f)
}
const count = (n: number) => {
  waiting += n
  queueMicrotask(() => watchers.forEach((f) => f())) // 화면을 그리는 도중에 불리므로 한 박자 뒤에 알린다
}

// 미리 받아 두는 중인가 — 그때 못 받은 것으로는 새로고침하지 않는다(main.tsx 의 vite:preloadError)
let warming = 0
export const isWarming = () => warming > 0

/** React.lazy 와 같지만, 배포 직후 파일 이름이 바뀌어 못 받으면 한 번 새로고침한다.
 *  preload() 로 미리 받아 두면 기다림 없이 바로 그린다 — 빌드 때 미리 그리기 · 그 화면을 이어받기에 쓴다.
 *  warm() 도 미리 받지만 못 받아도 새로고침하지 않는다 — 아직 누르지 않은 링크용(lib/warmLinks) */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyPage<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  let ready: T | null = null
  const fetchPage = async () => {
    const mod = await factory()
    // main.tsx 의 vite:preloadError 처리기가 오류를 삼키면 빈 값이 넘어온다 → 못 받은 것으로 친다
    if (!mod || !('default' in mod)) throw new Error('Failed to fetch dynamically imported module')
    ready = mod.default
    return mod
  }
  const load = async (): Promise<{ default: T }> => {
    try {
      return await fetchPage()
    } catch (e) {
      // 새로고침이 진행되는 동안에는 아무것도 그리지 않는다. 서버에 닿지 않으면 오류로 넘긴다 —
      // 한없이 기다리게 두면 그사이 연 메뉴 · 상담 창도 닫히지 않는다(AppErrorBoundary 가 '연결이 끊겼어요'를 보여 준다)
      if (isChunkLoadError(e) && reloadOnce() && (await reloading())) return await new Promise<{ default: T }>(() => {})
      throw e
    }
  }
  const Lazy = lazy(() => {
    count(1)
    return load().finally(() => count(-1))
  })
  function Page(props: ComponentProps<T>) {
    // 한 번 그린 뒤에는 바꾸지 않는다(바꾸면 화면이 처음부터 다시 만들어진다)
    const [Target] = useState<ComponentType<ComponentProps<T>>>(() => (ready ?? Lazy) as ComponentType<ComponentProps<T>>)
    return createElement(Target, props)
  }
  const warm = () => {
    warming++
    return fetchPage().finally(() => warming--)
  }
  return Object.assign(Page, { preload: load, warm })
}
