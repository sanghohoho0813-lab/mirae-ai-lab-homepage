// 빌드 때(vite.config.ts 의 routeHtml) 공개 페이지의 본문을 HTML 로 그린다 — 브라우저에는 실리지 않는다.
import { StrictMode } from 'react'
import { Writable } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import AppRoutes, { preloadRoute } from './AppRoutes'
import { structuredData } from './data/structuredData'

/** 본문 HTML · 그 화면의 코드 파일을 찾을 때 쓰는 이름 · 검색엔진이 읽는 요약(JSON-LD) */
export async function render(path: string, title: string): Promise<{ html: string; page: string; jsonLd: string }> {
  const page = await preloadRoute(path)
  if (!page) throw new Error(`AppRoutes 의 PUBLIC_PAGES 에 없는 주소입니다: ${path}`)
  const html = await new Promise<string>((done, fail) => {
    let out = ''
    const sink = new Writable({
      write(chunk, _, next) {
        out += chunk
        next()
      },
      final(next) {
        done(out)
        next()
      },
    })
    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={path}>
          <AppRoutes />
        </StaticRouter>
      </StrictMode>,
      // 화면 하나라도 못 그리면 빈 페이지를 내보내지 않고 빌드를 멈춘다(지금 배포된 사이트는 그대로 남는다)
      { onAllReady: () => pipe(sink), onError: fail },
    )
  })
  // '<' 는 스크립트를 닫는 데 쓰일 수 있어 바꿔 적는다
  return { html, page, jsonLd: JSON.stringify(structuredData(path, title)).replace(/</g, '\\u003c') }
}
