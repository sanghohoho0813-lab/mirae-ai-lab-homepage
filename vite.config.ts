import { build, defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { PREVIEW_METAS } from './src/data/previewMetas'
import { NOT_FOUND_META } from './src/data/routeMeta'
import siteFonts from './src/data/siteFonts.json'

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

const DEFINE = {
  __BUILD_COMMIT__: JSON.stringify(BUILD_COMMIT),
  __BUILD_BRANCH__: JSON.stringify(BUILD_BRANCH),
  __BUILD_TIME__: JSON.stringify(BUILD_TIME),
  __BUILD_YEAR__: String(new Date().getFullYear()),
}

// 공개 페이지마다 제목 · 설명 · 미리보기 그림 · 본문이 든 HTML 을 만든다 — 카톡 · 문자 미리보기와 네이버 같은 검색 로봇은
// 자바스크립트를 실행하지 않아서, 이게 없으면 빈 화면으로 읽는다. 사람에게도 코드가 다 오기 전에 글이 먼저 보인다.
//   dist/<주소>/index.html  미리 그린 페이지(목록: src/data/previewMetas.ts) — Vercel 은 실제 파일이 있으면 rewrites 보다 먼저 내준다
//   dist/app.html           화면은 있지만 미리 그리지 않는 주소(로그인 · 마이페이지 · 관리자 …)가 쓰는 빈 껍데기 — vercel.json 의 rewrites 가 여기로 보낸다
//   dist/404.html           그 밖의 없는 주소 — Vercel 이 404 로 답하며 내준다. 앱이 떠서 '찾을 수 없어요' 화면(NotFoundPage)을 그린다
// 본문은 src/entry-prerender.tsx 를 Node 용으로 한 번 더 빌드해 그린다. 브라우저에서는 main.tsx 가 그 화면을 이어받는다.
function routeHtml(): Plugin {
  let config: ResolvedConfig
  const chunks: Record<string, { file: string; imports: string[]; css: string[] }> = {}
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const swap = (html: string, re: RegExp, to: string) => {
    if (!re.test(html)) throw new Error(`routeHtml: index.html 에서 ${re} 를 찾지 못했습니다`)
    return html.replace(re, () => to)
  }
  return {
    name: 'route-html',
    apply: 'build',
    configResolved(c) {
      config = c
    },
    writeBundle(_, bundle) {
      for (const c of Object.values(bundle))
        if (c.type === 'chunk') chunks[c.isDynamicEntry ? c.name : c.fileName] = { file: c.fileName, imports: c.imports, css: [...(c.viteMetadata?.importedCss ?? [])] }
    },
    async closeBundle() {
      const out = resolve(config.root, config.build.outDir)
      const base = readFileSync(join(out, 'index.html'), 'utf8')
      // 가장 많이 쓰는 글자가 든 글꼴 파일은 HTML 을 읽자마자 받는다 — 기본 글꼴이 잠깐 보였다 바뀌는 시간을 줄인다
      const font = (name: 'pretendard-a' | 'noto-a') => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${siteFonts.files[name]}">`
      const shell = swap(base, /<\/head>/, `  ${font('pretendard-a')}\n  </head>`)
      writeFileSync(join(out, 'app.html'), shell)
      const lost = swap(shell, /<title>[^<]*<\/title>/, `<title>${esc(NOT_FOUND_META.title)}</title>\n    <meta name="robots" content="noindex" />`)
      writeFileSync(join(out, '404.html'), lost)

      // 여러 빌드가 나란히 돌아도(테스트) 서로의 파일을 덮어쓰지 않게 결과 폴더마다 따로 둔다
      const ssr = resolve(config.root, 'node_modules/.cache/prerender', createHash('sha256').update(out).digest('hex').slice(0, 8))
      await build({
        root: config.root,
        configFile: false,
        mode: config.mode,
        logLevel: 'warn',
        plugins: [react()],
        define: DEFINE,
        publicDir: false,
        build: { ssr: 'src/entry-prerender.tsx', outDir: ssr, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'entry.mjs', inlineDynamicImports: true } } },
      })
      const { render } = (await import(`${pathToFileURL(join(ssr, 'entry.mjs')).href}?t=${Date.now()}`)) as { render: (path: string, title: string) => Promise<{ html: string; page: string; jsonLd: string }> }

      for (const { path, title, desc, image, alt } of PREVIEW_METAS) {
        const [t, d, url] = [esc(title), esc(desc), `https://miraeailab.com${path}`]
        let h = swap(base, /<title>[^<]*<\/title>/, `<title>${t}</title>`)
        h = swap(h, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${d}" />`)
        h = swap(h, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${t}" />\n    <meta property="og:url" content="${url}" />`)
        h = swap(h, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${d}" />`)
        if (image) {
          // 그림이 바뀌면 ?v= 도 바뀐다 — 카톡이 주소로 기억해 둔 옛 그림을 쓰지 않게. 파일이 없으면 여기서 빌드가 멈춘다
          const v = createHash('sha256').update(new Uint8Array(readFileSync(join(out, image)))).digest('hex').slice(0, 8)
          h = swap(h, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="https://miraeailab.com${image}?v=${v}" />`)
          h = swap(h, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${esc(alt ?? title)}" />`)
        }

        const { html, page, jsonLd } = await render(path, title)
        // 첫 화면 그림을 미리 받으라는 줄은 React 가 본문 맨 앞에 붙여 준다 → <head> 로 옮긴다
        const hints = html.match(/^(?:<link [^>]*>)+/)?.[0] ?? ''
        const chunk = chunks[page]
        if (!chunk) throw new Error(`routeHtml: ${path} 의 화면 코드(${page})를 찾지 못했습니다`)
        const head = [
          `<link rel="canonical" href="${url}" />`,
          font(html.includes('Noto_Sans_KR') ? 'noto-a' : 'pretendard-a'),
          ...chunk.css.map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`),
          // 이 화면의 코드를 첫 코드와 나란히 받는다(순서대로 받으면 그만큼 늦게 눌린다)
          ...[chunk.file, ...chunk.imports].filter((f) => !base.includes(`/${f}"`)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
          hints,
          `<script type="application/ld+json">${jsonLd}</script>`,
        ]
        h = swap(h, /<\/head>/, `  ${head.filter(Boolean).join('\n    ')}\n  </head>`)
        h = swap(h, /<div id="root"><\/div>/, `<div id="root" data-page="${path}">${html.slice(hints.length)}</div>\n    ${EARLY_TAP}`)
        const file = join(out, path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, h)
      }
      rmSync(ssr, { recursive: true, force: true })
    },
  }
}

// 코드가 다 오기 전의 짧은 스크립트(미리 그린 화면에만 넣는다)
//  - 누른 버튼을 기억해 두었다가 이어받은 뒤 눌러 준다(src/lib/prerendered.ts 의 replayEarlyTap)
//  - 신청 칸을 그대로 보내면 브라우저가 화면을 새로 열어 적은 내용이 사라지고 주소에 남는다 → 막고, 기억해 둔 버튼으로 이어받은 뒤 보낸다
//  - 직접 화면을 움직였는지 기록한다(src/lib/visitorScroll.ts)
//  - 주소에 #앵커가 있으면 그 구간부터 보여 준다(브라우저는 코드가 다 온 뒤에야 옮긴다)
//  - 누른 뒤 3초가 지나도 코드가 안 오면(느린 인터넷) 한 줄로 알려 준다 — 아무 반응이 없으면 고장으로 보인다
const EARLY_TAP = `<script>!function(r,w){
var note,timer;
function f(e){var b=e.target.closest&&e.target.closest('button');if(b){w.__tap=b;clearTimeout(timer);timer=setTimeout(slow,3000)}}
function slow(){if(note)return;note=document.createElement('p');note.setAttribute('role','status');note.textContent='인터넷이 느려 화면을 준비하고 있어요. 반응이 없으면 잠시 뒤 다시 눌러 주세요.';note.style.cssText='position:fixed;left:16px;right:16px;bottom:88px;z-index:99;margin:0 auto;max-width:420px;padding:14px 18px;border-radius:14px;background:#171B20;color:#fff;font-size:16px;line-height:1.5;text-align:center;word-break:keep-all';document.body.appendChild(note)}
function s(e){e.preventDefault()}
function m(){w.__moved=true}
function k(e){/^( |Page|Arrow[UD]|Home|End)/.test(e.key)&&m()}
r.addEventListener('click',f,!0);r.addEventListener('submit',s,!0);
w.addEventListener('wheel',m,{passive:!0,once:!0});w.addEventListener('touchmove',m,{passive:!0,once:!0});w.addEventListener('keydown',k);
w.__tapOff=function(){clearTimeout(timer);note&&note.remove();r.removeEventListener('click',f,!0);r.removeEventListener('submit',s,!0)}
}(document.getElementById('root'),window);
try{var t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));t&&t.scrollIntoView({behavior:'instant'})}catch(e){}</script>`

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), routeHtml()],
  define: DEFINE,
})
