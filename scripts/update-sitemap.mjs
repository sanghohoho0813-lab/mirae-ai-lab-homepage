// 사이트맵(public/sitemap.xml)의 '마지막 수정일'을 본문이 실제로 바뀐 페이지만 오늘로 고친다.
//   npm run sitemap            (= npx vite build && node scripts/update-sitemap.mjs [날짜])
// 지난번에 본 본문의 지문을 scripts/sitemap-pages.json 에 적어 두고 비교한다(머리글 · 바닥글 · 디자인만 바뀐 것은 치지 않는다).
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const at = (p) => new URL(p, import.meta.url)
const MAP = at('../public/sitemap.xml'), SEEN = at('./sitemap-pages.json')
const today = process.argv[2] ?? new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) // 한국 날짜

/** 검색 결과에 영향을 주는 것만: 제목 · 설명 · <main> 안의 글 */
export function fingerprint(html) {
  const main = html.slice(html.indexOf('<main'), html.lastIndexOf('</main>'))
  const text = main.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  const head = [/<title>([^<]*)/, /<meta\s+name="description"\s+content="([^"]*)/].map((r) => html.match(r)?.[1] ?? '')
  return createHash('sha256').update([...head, text].join('\n')).digest('hex').slice(0, 12)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const seen = existsSync(SEEN) ? JSON.parse(readFileSync(SEEN, 'utf8')) : {}
  const next = {}, changed = []
  const xml = readFileSync(MAP, 'utf8').replace(/<loc>https:\/\/miraeailab\.com([^<]*)<\/loc>(\s*)<lastmod>[^<]*<\/lastmod>/g, (all, path, gap) => {
    next[path] = fingerprint(readFileSync(at(`../dist${path === '/' ? '' : path}/index.html`), 'utf8'))
    if (next[path] === seen[path]) return all
    changed.push(path)
    return `<loc>https://miraeailab.com${path}</loc>${gap}<lastmod>${today}</lastmod>`
  })
  writeFileSync(MAP, xml)
  writeFileSync(SEEN, JSON.stringify(next, null, 2) + '\n')
  console.log(changed.length ? `오늘(${today})로 고친 페이지 ${changed.length}개\n  ${changed.join('\n  ')}` : '바뀐 페이지가 없습니다')
}
