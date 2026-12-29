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

const KEY = 'miraeChunkReloadAt'
const WINDOW_MS = 30_000

export function isChunkLoadError(e: unknown): boolean {
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e ?? '')
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk [\w-]+ failed|Unable to preload CSS|MIME type/i.test(msg)
}

/** 인터넷이 끊겼거나, 최근 30초 안에 이미 새로고침했거나, 저장소가 막혀 기록을 못 남기면 새로고침하지 않고 false */
export function reloadOnce(): boolean {
  const w = window as Window & { __missing?: string[]; __reloading?: boolean }
  if (w.__reloading) return true
  if (navigator.onLine === false) return false
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0)
    if (Date.now() - last < WINDOW_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return false
  }
  w.__reloading = true
  const forget = Promise.all((w.__missing ?? []).map((u) => fetch(u, { cache: 'reload' }).catch(() => null)))
  // 신호가 약해 못 받은 것이면 새로고침이 브라우저의 '인터넷 연결 없음' 화면이 된다 → 서버에 닿을 때까지 기다린다(읽던 글은 그대로 보인다)
  const reach = (): Promise<unknown> =>
    fetch(window.location.pathname, { method: 'HEAD', cache: 'no-store' }).then(
      () => window.location.reload(),
      () => setTimeout(reach, 2000),
    )
  void Promise.race([forget, new Promise((r) => setTimeout(r, 1500))]).then(reach)
  return true
}

/** React.lazy 와 같지만, 배포 직후 파일 이름이 바뀌어 못 받으면 한 번 새로고침한다.
 *  preload() 로 미리 받아 두면 기다림 없이 바로 그린다 — 빌드 때 미리 그리기 · 그 화면을 이어받기에 쓴다 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyPage<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  let ready: T | null = null
  const load = async (): Promise<{ default: T }> => {
    try {
      const mod = await factory()
      // main.tsx 의 vite:preloadError 처리기가 새로고침을 시작하며 오류를 삼키면 빈 값이 넘어온다.
      // 그대로 넘기면 React 가 오류를 내 에러 화면이 잠깐 번쩍이므로, 새로고침될 때까지 아무것도 그리지 않는다.
      if (!mod || !('default' in mod)) return await new Promise<{ default: T }>(() => {})
      ready = mod.default
      return mod
    } catch (e) {
      if (isChunkLoadError(e) && reloadOnce()) {
        // 새로고침이 진행되는 동안에는 아무것도 그리지 않는다
        return await new Promise<{ default: T }>(() => {})
      }
      throw e
    }
  }
  const Lazy = lazy(load)
  function Page(props: ComponentProps<T>) {
    // 한 번 그린 뒤에는 바꾸지 않는다(바꾸면 화면이 처음부터 다시 만들어진다)
    const [Target] = useState<ComponentType<ComponentProps<T>>>(() => (ready ?? Lazy) as ComponentType<ComponentProps<T>>)
    return createElement(Target, props)
  }
  return Object.assign(Page, { preload: load })
}
