// 다음 화면의 코드를 받는 동안 맨 위에 얇은 줄 — 느린 인터넷에서 누른 링크가 반응 없는 것처럼 보이지 않게.
// 0.3초 안에 끝나면 보이지 않는다(번쩍이지 않게).
import { useSyncExternalStore } from 'react'
import { onPageLoading, pageLoading } from '../lib/chunkRecovery'

export default function RouteProgress() {
  const loading = useSyncExternalStore(onPageLoading, pageLoading, () => false)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] overflow-hidden">
      {loading && (
        <span className="block h-full origin-left bg-[#D47A4A] [animation:route-progress_9s_cubic-bezier(0.1,0.7,0.2,1)_0.3s_both]">
          <span className="sr-only">다음 화면을 불러오는 중</span>
        </span>
      )}
    </div>
  )
}
