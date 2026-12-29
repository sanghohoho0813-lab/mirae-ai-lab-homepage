// 방문자가 직접 화면을 움직였는가 — 움직인 뒤에는 코드가 화면 위치를 바꾸지 않는다.
// 미리 그린 화면은 코드가 오기 전부터 읽을 수 있어서, 읽던 사람을 맨 위나 앵커로 되돌리면 안 된다.
const KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'])

/** 코드가 오기 전에 움직였는가 — 미리 그린 화면에 넣은 짧은 스크립트(vite.config.ts EARLY)가 기록한다 */
export const movedEarly = () => (window as Window & { __moved?: boolean }).__moved === true

/** 방문자가 화면을 움직이거나 누르면 한 번 알린다. 돌려준 함수를 부르면 그만 듣는다 */
export function onVisitorScroll(run: () => void): () => void {
  const off = () => {
    window.removeEventListener('wheel', hit)
    window.removeEventListener('touchmove', hit)
    window.removeEventListener('pointerdown', hit)
    window.removeEventListener('keydown', key)
  }
  const hit = () => {
    off()
    run()
  }
  const key = (e: KeyboardEvent) => {
    if (KEYS.has(e.key)) hit()
  }
  window.addEventListener('wheel', hit, { passive: true })
  window.addEventListener('touchmove', hit, { passive: true })
  window.addEventListener('pointerdown', hit, { passive: true })
  window.addEventListener('keydown', key)
  return off
}
