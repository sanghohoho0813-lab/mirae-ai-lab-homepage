import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'

// 빌드 메타데이터를 <html> dataset 에 기록(배포 커밋 확인용, 비노출)
try {
  const el = document.documentElement
  el.dataset.buildCommit = __BUILD_COMMIT__
  el.dataset.buildBranch = __BUILD_BRANCH__
  el.dataset.buildTime = __BUILD_TIME__
} catch {
  /* noop */
}
import AppRoutes, { preloadRoute, warmRoute } from './AppRoutes'
import { installHistoryNav } from './components/HistoryNav'
import { isOffline, isWarming, reloadOnce, reloadWhenReachable } from './lib/chunkRecovery'
import { captureUtmOnce } from './lib/landing'
import { warmLinks } from './lib/warmLinks'
import { canTakeOver, markPrerendered, replayEarlyTap, stopEarlyTap } from './lib/prerendered'

// 첫 코드는 받았다 — 이제부터 못 받은 파일은 아래와 lib/chunkRecovery 가 맡는다(index.html 의 짧은 스크립트는 물러난다)
;(window as Window & { __app?: boolean }).__app = true

// Vite 가 화면 파일을 미리 받다(preload) 실패한 경우 — 배포 직후 흔하다. 한 번만 새로고침한다.
// 30초 안에 또 실패하면 막지 않고 에러 경계(직접 새로고침 버튼)로 넘긴다.
window.addEventListener('vite:preloadError', (event) => {
  if (!isWarming() && reloadOnce()) event.preventDefault()
})

// 뒤로·앞으로 버튼이 쓸 위치 기록 — 라우터가 첫 칸을 쓰기 전에 설치한다
installHistoryNav()
// 처음 들어온 곳(유튜브 · 네이버 · 카톡 …)을 첫 방문 때 한 번만 남긴다 — 상담 메일의 '들어온 곳'
captureUtmOnce()

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>
)

/** 브라우저에서 처음부터 그린다(미리 그린 화면이 없거나 쓸 수 없는 주소) */
function renderFresh() {
  stopEarlyTap()
  root.replaceChildren()
  createRoot(root).render(app)
}

warmLinks(warmRoute)

if (root.dataset.page === undefined) renderFresh()
else
  // 미리 그린 화면이 보이는 동안 이 화면의 코드를 받고, 다 받으면 그대로 이어받는다
  preloadRoute(window.location.pathname).then((known) => {
    if (!known || !canTakeOver(root)) return renderFresh()
    markPrerendered()
    hydrateRoot(root, app, {
      onRecoverableError: (error) => {
        // 미리 그린 것과 달라 다시 그린 경우 — 화면은 정상이다. 테스트가 이 기록으로 잡아낸다
        console.warn('[hydrate]', error instanceof Error ? error.message : error)
      },
    })
    replayEarlyTap()
  }, () => {
    // 인터넷이 끊겨 화면 코드를 못 받음 — 미리 그린 글은 계속 읽을 수 있게 두고, 다시 연결되면 새로 연다
    if (isOffline()) reloadWhenReachable()
    else renderFresh()
  })
