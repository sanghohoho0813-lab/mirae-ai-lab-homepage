// 빌드 때 미리 그려 둔 화면(HTML)을 브라우저가 이어받을 때 쓰는 도구.
//  - 미리 그린 화면은 '처음 온 사람 · 주소 뒤에 아무것도 안 붙은 상태'다. 저장된 값(찜 · 진단 기록)이나 화면 폭에 따라 달라지는 것은
//    이어받은 뒤에 바꿔야 한다 → useClientValue / useHydrated
import { useEffect, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'

const noop = () => () => {}

/** 브라우저에서만 알 수 있는 값(문자 · 숫자 · 참거짓). 이어받는 첫 순간에만 server 값을 쓰고 바로 실제 값으로 바뀐다 */
export function useClientValue<T extends string | number | boolean | null>(read: () => T, server: T): T {
  return useSyncExternalStore(noop, read, () => server)
}

/** 이어받기가 끝났는가 — 브라우저에서 새로 그리는 화면은 처음부터 true */
export const useHydrated = () => useClientValue(() => true, false)

/** 지금 주소(로그인 뒤 돌아올 곳) — 미리 그린 링크에는 꼬리표(?utm …)가 없으므로 이어받은 뒤에 붙인다 */
export function useHere(): string {
  const { pathname, search } = useLocation()
  return useHydrated() ? pathname + search : pathname
}

// 광고 · 공유 앱이 붙이는 꼬리표는 화면에 영향을 주지 않는다. 그 밖의 값(?tab= · ?interest= …)이 있으면 새로 그린다
const HARMLESS = /^(utm_\w+|fbclid|gclid|gclsrc|gad_\w+|[gw]braid|dclid|msclkid|ttclid|twclid|yclid|srsltid|mc_\w+|nt_\w+|igsh(id)?|si|ref|n_\w+|NaPm|kakao\w*|_\w+)$/i

/** 지금 주소가 미리 그린 화면과 같은 화면인가 */
export function canTakeOver(root: HTMLElement): boolean {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return root.dataset.page === path && [...new URLSearchParams(window.location.search).keys()].every((k) => HARMLESS.test(k))
}

let firstView = false
/** 이어받는 첫 화면인가 — 이미 보이는 내용에 등장 효과를 다시 주지 않으려고 쓴다. 한 번 떠나면 돌아와도 첫 화면이 아니다 */
export const isPrerenderedView = () => firstView && window.location.pathname === firstPath
export const leaveFirstView = () => {
  firstView = false
}
let firstPath = ''
export function markPrerendered() {
  firstView = true
  firstPath = window.location.pathname
  takenOver = new Promise((r) => (release = r))
}

let takenOver: Promise<void> = Promise.resolve()
let release = () => {}
/** 화면을 다 이어받은 때 — 그 전에 로그인 상태처럼 화면을 바꾸는 값이 오면 미리 그린 것과 어긋나 처음부터 다시 그리게 된다 */
export const whenTakenOver = () => takenOver
/** 화면(Routes) 바로 옆에 둔다 — 화면을 이어받으면 알린다 */
export function TakenOver() {
  useEffect(() => release(), [])
  return null
}

/** 이제부터 누르는 것은 React 가 직접 받는다(두 번 눌리지 않게 · '느려요' 안내가 뜨지 않게 멈춘다) */
export function stopEarlyTap() {
  const w = window as Window & { __tap?: Element | null; __tapOff?: () => void }
  w.__tapOff?.()
  w.__tap = null
}

/** 코드가 다 오기 전에 누른 버튼을 기억했다가(index.html 의 짧은 스크립트) 이어받은 뒤 대신 눌러 준다 */
export function replayEarlyTap() {
  const el = (window as Window & { __tap?: Element | null }).__tap
  stopEarlyTap()
  // 이어받기는 여러 번에 나눠 끝난다 — 화면이 붙은 다음에 누른다
  if (el instanceof HTMLElement) setTimeout(() => el.isConnected && el.click(), 60)
}
