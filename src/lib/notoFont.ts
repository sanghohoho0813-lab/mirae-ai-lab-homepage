// 노토산스(Noto Sans KR) — 사이트 기본 글꼴은 Pretendard 이고, 대표님이 고른 페이지만 노토산스로 보여 준다.
// 쓰는 곳: 뉴본펭귄 사례(CaseMedwastePage) · 서비스 선택(BusinessServicesPage) · 고객사별로 자세히(ClientStoriesPage).
// 글꼴 파일은 우리 사이트에 있다(src/site-fonts.css). 담기지 않은 글자는 모양이 비슷한 Pretendard 가 그린다.

/** 페이지 맨 바깥 div 에 붙이는 글꼴 클래스 — Tailwind 가 이 글자 그대로를 찾아 CSS 를 만든다 */
export const NOTO_FONT = "[font-family:'Noto_Sans_KR','Pretendard_Variable','Apple_SD_Gothic_Neo','Malgun_Gothic',sans-serif]"
