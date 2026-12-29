// 링크 미리보기(카카오톡 · 문자 · SNS) · 검색용 — 주소마다 제목 · 설명 · 그림. 빌드(vite.config.ts 의 routeHtml)와 테스트만 읽는다.
// 상품 · 업종 자료를 통째로 가져오므로 화면 코드에서는 불러오지 않는다(화면은 routeMeta.ts · packageMeta 를 쓴다).
// 그림은 scripts/gen-og.mts 가 public/og/ 에 만든다. image 가 없으면 기본 그림(og-image.png).
import { AX_V2_INDUSTRIES } from './axIndustryShowcaseV2'
import { businessPackages, packageMeta } from './businessPackages'
import {
  AX_START_META,
  CASE_MEDWASTE_META,
  CATALOG_META,
  CONSULTANTS_META,
  DEFAULT_META,
  DIAGNOSIS_META,
  LEGAL_METAS,
  SERVICES_META,
  STORIES_META,
  VENTURE_META,
  type RouteMeta,
} from './routeMeta'
import { SAMPLES_META } from './samplesMeta'

export type PreviewMeta = RouteMeta & { image?: string; alt?: string }

export const PREVIEW_METAS: PreviewMeta[] = [
  DEFAULT_META,
  { ...SERVICES_META, image: '/og/services.jpg', alt: '본업을 넓힐 새 사업을 만들어 드립니다 — 미래AI랩' },
  { ...AX_START_META, image: '/og/ax-start.jpg', alt: '경쟁력 있는 회사로 만드는 Full AX 구축 — 미래AI랩' },
  { ...VENTURE_META, image: '/og/venture-mvp.jpg', alt: '아이디어는 작동하는 웹앱, 회사는 벤처기업 — 미래AI랩' },
  { ...STORIES_META, image: '/og/stories.jpg', alt: '대표님들께 실제로 해 드린 일 — 미래AI랩' },
  { ...CASE_MEDWASTE_META, image: '/og/case-medwaste.jpg', alt: '부채비율 6,925% 회사가 뉴본펭귄에 선정되기까지 — 미래AI랩 고객 사례' },
  { ...DIAGNOSIS_META, image: '/og/diagnosis.jpg', alt: '우리 회사에 맞는 AX, 1분이면 확인 — 미래AI랩' },
  { ...SAMPLES_META, image: '/og/samples.jpg', alt: '직접 눌러 보는 샘플 화면 — 미래AI랩' },
  { ...CONSULTANTS_META, image: '/og/consultants.jpg', alt: '고객 앞에서, 더 전문가처럼 — 컨설턴트 운영 OS' },
  CATALOG_META,
  ...AX_V2_INDUSTRIES.map((d) => ({
    path: `/ax-industries/${d.slug}`,
    title: d.seoTitle,
    desc: d.seoDescription,
    image: `/og/ax-${d.slug}.jpg`,
    alt: `${d.displayName} 업종 AX — 미래AI랩`,
  })),
  // funding-consulting 은 Full AX 구축으로 보내는 주소라 뺀다
  ...businessPackages.filter((p) => p.slug !== 'funding-consulting').map((p) => ({ ...packageMeta(p), image: `/og/p-${p.slug}.jpg`, alt: `${packageMeta(p).title.split(' | ')[0]} — 미래AI랩` })),
  ...LEGAL_METAS,
]
