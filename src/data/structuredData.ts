// 검색엔진 · AI 검색이 읽는 요약(JSON-LD) — 회사 정보 · 현재 위치 · 자주 묻는 질문.
// 빌드 때 미리 그리기(entry-prerender.tsx)만 쓴다. ⚠️ 화면에 실제로 보이는 내용만 넣는다(없는 평점 · 후기 · 가격을 지어내지 않는다).
import { AX_FAQ, type FaqItem } from '../components/ax-showcase/AxFaqSection'
import { businessInfo as b, consultLinks } from '../config/businessInfo'
import { AX_START_PATH, BUSINESS_CHOOSER_PATH, VENTURE_MVP_PATH } from '../lib/businessRoutes'
import { SITE_ORIGIN, canonicalUrl } from '../lib/site'
import { getPackageBySlug } from './businessPackages'
import { VENTURE_MVP_FAQ } from './ventureMvpFaq'

const ORG_ID = `${SITE_ORIGIN}/#organization`
const plain = (t: string) => t.replace(/\*\*/g, '').replace(/\s*\n+\s*/g, ' ').trim()

/** 답을 글로 — 숫자 표는 글로 옮기면 뜻이 흐려져서 빼고, 표를 가리키는 말이 남지 않게 표 뒤의 요약 · 목록을 잇는다 */
const answer = (f: FaqItem) => plain([f.a, f.highlight, f.lead, ...(f.points ?? []).map((p) => p.d), f.tail].filter(Boolean).join(' '))

function faqs(path: string): { q: string; a: string }[] {
  if (path === AX_START_PATH) return AX_FAQ.map((f) => ({ q: f.q, a: answer(f) }))
  if (path === VENTURE_MVP_PATH) return VENTURE_MVP_FAQ.map((f) => ({ q: f.q, a: answer(f) }))
  const slug = path.match(/^\/business-services\/([^/]+)$/)?.[1]
  return (slug && getPackageBySlug(slug)?.faqs.map((f) => ({ q: f.q, a: plain(f.a) }))) || []
}

const organization = {
  '@type': 'ProfessionalService',
  '@id': ORG_ID,
  name: '미래AI랩',
  alternateName: [b.serviceNameEn, b.brandName],
  legalName: b.companyName,
  url: `${SITE_ORIGIN}/`,
  logo: `${SITE_ORIGIN}/icons/icon-192.png`,
  image: `${SITE_ORIGIN}/og-image.png`,
  description: '경영컨설턴트가 설계하는 30인 미만 중소기업 맞춤형 AX · 기술사업 구축',
  address: { '@type': 'PostalAddress', addressCountry: 'KR', addressRegion: '경기도', addressLocality: '남양주시', streetAddress: b.address.replace(/^경기도 남양주시 /, '') },
  areaServed: 'KR',
  sameAs: [consultLinks.youtube.split('?')[0]],
}

/** 그 주소의 HTML 에 넣을 JSON-LD */
export function structuredData(path: string, title: string): object {
  const graph: object[] = []
  if (path === '/') graph.push(organization, { '@type': 'WebSite', '@id': `${SITE_ORIGIN}/#website`, url: `${SITE_ORIGIN}/`, name: '미래AI랩', inLanguage: 'ko-KR', publisher: { '@id': ORG_ID } })
  else {
    // 홈 › (대표님 서비스) › 이 페이지
    const trail: [string, string][] = [['미래AI랩', '/']]
    if (path.startsWith(`${BUSINESS_CHOOSER_PATH}/`)) trail.push(['대표님 서비스', BUSINESS_CHOOSER_PATH])
    trail.push([path === BUSINESS_CHOOSER_PATH ? '대표님 서비스' : title.split(' | ')[0], path])
    graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: canonicalUrl(to) })) })
  }
  const list = faqs(path)
  if (list.length) graph.push({ '@type': 'FAQPage', mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })
  return { '@context': 'https://schema.org', '@graph': graph }
}
