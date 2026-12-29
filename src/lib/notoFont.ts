// 노토산스(Noto Sans KR) — 사이트 기본 글꼴은 Pretendard 이고, 대표님이 고른 페이지만 노토산스로 보여 준다.
// 쓰는 곳: 뉴본펭귄 사례(CaseMedwastePage) · 서비스 선택(BusinessServicesPage) · 고객사별로 자세히(ClientStoriesPage).
// 글꼴 파일은 우리 사이트에 있다(src/site-fonts.css). 담기지 않은 글자는 모양이 비슷한 Pretendard 가 그린다.

/** 페이지 맨 바깥 div 에 붙이는 글꼴 클래스 — Tailwind 가 이 글자 그대로를 찾아 CSS 를 만든다 */
export const NOTO_FONT = "[font-family:'Noto_Sans_KR','Pretendard_Variable','Apple_SD_Gothic_Neo','Malgun_Gothic',sans-serif]"

const NOTO_PAGES = ['/business-services', '/business-services/stories', '/business-services/cases/medical-waste']
/** 다음 화면이 쓸 글꼴을 미리 받는다 — 넘어간 뒤에 받으면 글씨가 한 번 바뀌어 보인다(이미 받은 것은 다시 받지 않는다).
 *  같은 이름의 묶음판도 같은 글자를 담고 있어 document.fonts.load 를 쓰면 둘 다 받는다 → 글자를 담은 것 중 맨 뒤(site-fonts.css 의 a · b)만 고른다 */
export const warmFont = (pathname: string) => {
  const name = NOTO_PAGES.includes(pathname) ? 'Noto Sans KR' : 'Pretendard Variable'
  const faces = [...(document.fonts ?? [])].filter((f) => f.family.replace(/["']/g, '') === name)
  return Promise.all(['가', '갑'].map((c) => {
    const code = c.codePointAt(0)!
    const has = (f: FontFace) => f.unicodeRange.split(',').some((r) => {
      const [from, to] = r.trim().slice(2).split('-').map((x) => parseInt(x, 16))
      return code >= from && code <= (to ?? from)
    })
    return faces.filter(has).pop()?.load()
  }))
}
