// 주소의 #구간 으로 이동. 이미지가 늦게 들어와 위치가 밀리므로 여러 번 다시 맞춘다.
import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { isPrerenderedView } from './prerendered'
import { placeOf } from './scrollMemory'
import { movedEarly, onVisitorScroll } from './visitorScroll'

/**
 * 구간(id)으로 바로 이동 — 위에 붙어 있는 헤더 높이(페이지마다 다르다)와 구간의 scroll-margin 중 큰 만큼 비켜서,
 * 구간 제목이 헤더 밑에 가려지지 않게 한다. 구간이 없으면 false.
 */
export function scrollToSection(id: string, behavior: ScrollBehavior = 'instant'): boolean {
  const el = document.getElementById(id)
  if (!el) return false
  const header = [...document.querySelectorAll('header')].find((h) => {
    const pos = getComputedStyle(h).position
    return pos === 'sticky' || pos === 'fixed'
  })
  const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  const y = el.getBoundingClientRect().top + window.scrollY - Math.max(headerBottom, margin)
  // 움직임 줄이기 설정이면 부드럽게 옮기지 않는다
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: Math.max(0, y), left: 0, behavior: reduce ? 'instant' : behavior })
  return true
}

export function useHashScroll() {
  const { hash, key } = useLocation()
  const navType = useNavigationType()
  const first = useRef(true)
  useEffect(() => {
    // 코드가 오기 전에 이미 직접 움직였으면(처음 한 번만), 또는 뒤로 와서 보던 자리로 가는 중이면(ScrollToTop) 옮기지 않는다
    const leaveAsIs = first.current && isPrerenderedView() && movedEarly()
    first.current = false
    if (!hash || leaveAsIs || placeOf(key, navType) !== undefined) return
    const id = decodeURIComponent(hash.slice(1))
    const go = () => {
      scrollToSection(id)
    }
    go()
    const timers = [80, 250, 600].map((d) => window.setTimeout(go, d))
    window.addEventListener('load', go, { once: true })
    const stop = () => { timers.forEach(clearTimeout); window.removeEventListener('load', go) }
    const off = onVisitorScroll(stop) // 직접 움직이기 시작하면 더 맞추지 않는다
    return () => { stop(); off() }
  }, [hash, key, navType])
}
