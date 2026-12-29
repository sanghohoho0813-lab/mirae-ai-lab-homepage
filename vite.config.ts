import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { PREVIEW_METAS } from './src/data/previewMetas'

// 빌드 메타데이터(배포 커밋 확인용) — HTML dataset 에 주입
function git(cmd: string, fallback: string): string {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || fallback
  } catch {
    return fallback
  }
}
const BUILD_COMMIT = process.env.VERCEL_GIT_COMMIT_SHA || git('git rev-parse --short HEAD', 'unknown')
const BUILD_BRANCH = process.env.VERCEL_GIT_COMMIT_REF || git('git rev-parse --abbrev-ref HEAD', 'unknown')
const BUILD_TIME = new Date().toISOString()

// 주소마다 제목 · 설명이 다른 HTML — 카톡 · 문자 미리보기와 검색 로봇은 자바스크립트를 실행하지 않는다.
// dist/index.html 을 복사해 <title> · description · og(제목 · 설명 · 그림)만 바꾼 dist/<주소>/index.html 을 만든다.
// Vercel 은 실제 파일이 있으면 rewrites 보다 먼저 내주고, 목록에 없는 주소는 지금처럼 index.html 로 간다.
function routeHtml(): Plugin {
  let out = 'dist'
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const swap = (html: string, re: RegExp, to: string) => {
    if (!re.test(html)) throw new Error(`routeHtml: index.html 에서 ${re} 를 찾지 못했습니다`)
    return html.replace(re, () => to)
  }
  return {
    name: 'route-html',
    apply: 'build',
    configResolved(c) {
      out = resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const base = readFileSync(join(out, 'index.html'), 'utf8')
      for (const { path, title, desc, image, alt } of PREVIEW_METAS) {
        const [t, d, url] = [esc(title), esc(desc), `https://miraeailab.com${path}`]
        let h = swap(base, /<title>[^<]*<\/title>/, `<title>${t}</title>`)
        h = swap(h, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${d}" />`)
        h = swap(h, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${t}" />\n    <meta property="og:url" content="${url}" />`)
        h = swap(h, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${d}" />`)
        h = swap(h, /<\/head>/, `  <link rel="canonical" href="${url}" />\n  </head>`)
        if (image) {
          // 그림이 바뀌면 ?v= 도 바뀐다 — 카톡이 주소로 기억해 둔 옛 그림을 쓰지 않게. 파일이 없으면 여기서 빌드가 멈춘다
          const v = createHash('sha256').update(new Uint8Array(readFileSync(join(out, image)))).digest('hex').slice(0, 8)
          h = swap(h, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="https://miraeailab.com${image}?v=${v}" />`)
          h = swap(h, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${esc(alt ?? title)}" />`)
        }
        const file = join(out, path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, h)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), routeHtml()],
  define: {
    __BUILD_COMMIT__: JSON.stringify(BUILD_COMMIT),
    __BUILD_BRANCH__: JSON.stringify(BUILD_BRANCH),
    __BUILD_TIME__: JSON.stringify(BUILD_TIME),
  },
})
