// 페이지를 옮길 때의 스크롤 위치 — 모든 페이지가 이 규칙 하나를 쓴다(페이지마다 따로 옮기지 않는다).
// - 링크로 옮기면 맨 위에서, 뒤로 · 앞으로 가면 보던 자리에서(lib/scrollMemory)
// - 주소에 #구간이 있으면 각 페이지의 useHashScroll 이 맡는다(뒤로 온 경우만 여기서 보던 자리로)
// - 새로고침은 맨 위. 처음 들어온 화면은 브라우저가 이미 맨 위에서 시작하므로, 코드가 오기 전에 읽기 시작한 사람을 되돌리지 않는다
// - 같은 페이지에서 값만 바뀐 것(?category=)은 그대로 둔다
import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { leaveFirstView } from '../lib/prerendered'
import { arrive, freshReload, holdAt, keepPlaces, placeOf } from '../lib/scrollMemory'
import { movedEarly } from '../lib/visitorScroll'

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation()
  const navType = useNavigationType() // 'POP' | 'PUSH' | 'REPLACE'
  const prev = useRef<{ pathname: string; hash: string } | null>(null)

  useEffect(() => keepPlaces(), [])

  useEffect(() => {
    const from = prev.current
    prev.current = { pathname, hash }
    const place = placeOf(key, navType)
    arrive(key, from !== null)
    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

    if (!from) {
      if (movedEarly()) return
      if (place !== undefined) return holdAt(place)
      if (!hash && freshReload()) toTop()
      return
    }
    if (from.pathname !== pathname) leaveFirstView()
    if (place !== undefined) return holdAt(place)
    if (hash || (from.pathname === pathname && !from.hash)) return
    toTop()
  }, [pathname, hash, key, navType])

  return null
}
