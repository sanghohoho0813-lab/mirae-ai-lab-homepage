// 주요 페이지의 제목 · 설명 — 화면(usePageMeta)과 빌드(vite.config.ts 의 routeHtml)가 같은 글을 쓴다.
// (빌드가 읽는 전체 목록 · 미리보기 그림은 previewMetas.ts)
// 카카오톡 · 문자 · 검색 로봇은 자바스크립트를 실행하지 않아서, 예전에는 어떤 주소를 보내도 미리보기 제목이 홈 제목으로 나왔다.
// 빌드 때 주소마다 제목이 다른 HTML 을 만들어 둔다. 새 주요 페이지가 생기면 여기와 previewMetas.ts 에 추가한다.
// ⚠️ vite.config.ts(Node)도 읽으므로 브라우저 전용 코드 · JSX 를 넣지 않는다.
export type RouteMeta = { path: string; title: string; desc: string }

/** index.html 에 적힌 기본값(홈 포함 나머지 모든 주소) */
export const DEFAULT_META = {
  path: '/',
  title: '미래AI랩 | 경영컨설턴트가 설계하는 30인 미만 중소기업 맞춤형 AX',
  desc: '사업과 실제 업무를 먼저 분석하고, ERP·엑셀·카톡 사이에 남아 있는 회사 고유의 업무를 AI와 전용 시스템으로 연결합니다. 운영효율·매출성장·기업자산화를 만드는 30인 미만 중소기업 맞춤형 AX 설계·구축.',
}

export const SERVICES_META: RouteMeta = {
  path: '/business-services',
  title: '대표님 서비스 선택 | 미래AI랩 — 30인 미만 중소기업 AX · 기술사업·MVP',
  desc:
    '30인 미만 중소기업을 위한 AX와 기술사업을 만들어요. 아이디어는 작동하는 웹앱 서비스로, 회사는 벤처기업으로 — 2주 MVP·벤처기업확인 패키지부터, 정책자금·지원사업·투자에서 경쟁력 있는 회사로 만드는 AX 도입까지.',
}

export const AX_START_META: RouteMeta = {
  path: '/business-services/ax-start',
  title: 'Full AX 구축 | 미래AI랩 — 정책자금·지원사업·투자에서 경쟁력 있는 회사로',
  desc:
    '정책자금·정부지원사업·투자에서 경쟁력 있는 회사로 만들어 드려요. 경영컨설턴트가 사업과 업무를 먼저 분석하고, 대표님의 회사를 AI와 데이터로 일하는 회사로 바꿔, 낭비되는 시간과 비용은 줄이고 매출은 더 끌어올릴 수 있는 혁신기업으로 만들어 드려요. 30인 미만 중소기업 맞춤형 AX 설계·구축.',
}

export const VENTURE_META: RouteMeta = {
  path: '/business-services/venture-mvp',
  title: '기술사업 · MVP · 벤처기업확인 | 미래AI랩',
  desc:
    '아이디어는 작동하는 웹앱 서비스로 만들어드리고, 회사는 벤처기업으로 만들어드려요. 경영컨설턴트가 기술사업 아이디어부터 MVP, 벤처기업확인 신청까지 2주 안에 함께합니다. 비용 500만원.',
}

export const STORIES_META: RouteMeta = {
  path: '/business-services/stories',
  title: '고객사별로 자세히 | 미래AI랩 — 정책자금·인증·세무·노무·특허',
  desc:
    '미래AI랩이 중소기업 대표님께 실제로 해 드린 일을 회사별로 모았습니다. 정책자금, 메인비즈·ISO·벤처기업확인, 연구전담부서, 세무 검토와 환급, 정관·주총, 노무, 특허 출원까지.',
}

export const CASE_MEDWASTE_META: RouteMeta = {
  path: '/business-services/cases/medical-waste',
  title: '부채비율 6,925% 회사가 신용보증기금 뉴본펭귄(최대 10억)에 선정되기까지 | 미래 AI 랩 고객 사례',
  desc:
    '의료폐기물 수거·운반 기업과 함께한 229일. 정책자금 두 번 거절 뒤 연구전담부서·특허 출원·벤처기업확인·직접 만든 운영 시스템으로 근거를 쌓아 신보 뉴본펭귄에 최종 선정됐습니다.',
}

export const DIAGNOSIS_META: RouteMeta = {
  path: '/business-diagnosis',
  title: '1분 AX Fit | 미래AI랩',
  desc: '우리 회사에 어떤 AX가 맞는지 1분이면 확인할 수 있어요. 몇 가지만 고르시면 결과를 바로 정리해 드려요.',
}

export const CONSULTANTS_META: RouteMeta = {
  path: '/consultants',
  title: 'MIRAE AI LAB OS | 컨설턴트 운영 OS — 꼼꼼한 관리가 다음 계약으로',
  desc: '고객 앞에서 더 전문가처럼. 고객 정보와 서류를 밖에서도 폰으로 바로 꺼내 보고, 다음에 제안할 거리까지 찾아 주는 컨설턴트 운영 OS입니다.',
}

export const CATALOG_META: RouteMeta = {
  path: '/business-services/all',
  title: '컨설팅 상품 전체 | 미래 AI 랩',
  desc: '정책자금·고용지원금, 벤처기업확인·연구소·ISO·메인비즈, 홈페이지·업무자동화, 법인 컨설팅까지 미래AI랩의 상품을 한곳에서 볼 수 있어요.',
}

/** 약관 · 정책 — 제목은 LegalPageLayout 이 화면에서 붙이는 것과 같다 */
export const LEGAL_METAS: RouteMeta[] = [
  { path: '/terms', title: '이용약관 | 미래 AI 랩', desc: '미래 AI 랩 서비스 이용약관입니다.' },
  { path: '/privacy', title: '개인정보처리방침 | 미래 AI 랩', desc: '미래 AI 랩이 어떤 개인정보를 왜 모으고 얼마나 보관하는지 안내합니다.' },
  { path: '/refund-policy', title: '환불·취소 정책 | 미래 AI 랩', desc: '미래 AI 랩 서비스의 환불과 취소 기준을 안내합니다.' },
  { path: '/business-info', title: '사업자정보 | 미래 AI 랩', desc: '미래 AI 랩을 운영하는 사업자의 정보와 연락처입니다.' },
]

/** 없는 주소 */
export const NOT_FOUND_META = { title: '페이지를 찾을 수 없어요 | 미래AI랩', desc: '주소가 바뀌었거나 없어진 페이지예요. 아래에서 찾으시는 내용을 골라 주세요.' }
