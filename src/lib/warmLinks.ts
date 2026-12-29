// 눈에 보이는 링크의 다음 화면 코드를 미리 받아 둔다 — 눌렀을 때 기다림 없이 바로 바뀐다.
//  - 화면이 멈춘 뒤 한가할 때, 지금 보이는 사이트 안 링크만(화면 하나에 10~30KB, 한 번 받은 것은 다시 받지 않는다)
//  - 손가락 · 마우스를 올린 링크는 바로
//  - 데이터 절약 모드이거나 아주 느린 연결이면 하지 않는다
// 여기서 못 받는 것은 조용히 넘어간다(실제로 누르면 lib/chunkRecovery 가 맡는다).
type Connection = { saveData?: boolean; effectiveType?: string }

export function warmLinks(preload: (pathname: string) => Promise<unknown>) {
  const net = (navigator as Navigator & { connection?: Connection }).connection
  if (net?.saveData || /2g/.test(net?.effectiveType ?? '')) return
  const done = new Set([window.location.pathname])
  const warm = (a: Pick<HTMLAnchorElement, 'origin' | 'pathname' | 'target'> | null | undefined) => {
    if (!a || a.origin !== window.location.origin || a.target === '_blank' || done.has(a.pathname)) return
    done.add(a.pathname)
    preload(a.pathname).catch(() => done.delete(a.pathname))
  }
  const near = (e: Event) => warm((e.target as Element | null)?.closest?.('a'))
  const visible = () => {
    if (document.hidden) return
    for (const a of document.links) {
      const r = a.getBoundingClientRect()
      if (r.width && r.bottom > 0 && r.top < window.innerHeight) warm(a)
    }
  }
  const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200))
  let timer = 0
  const settle = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => idle(visible), 500)
  }
  document.addEventListener('pointerover', near, { passive: true })
  document.addEventListener('focusin', near)
  window.addEventListener('scroll', settle, { passive: true })
  document.addEventListener('click', settle)
  if (document.readyState === 'complete') settle()
  else window.addEventListener('load', settle, { once: true })
}
