// 노토산스(Noto Sans KR) — 사이트 기본 글꼴은 Pretendard 이고, 대표님이 고른 페이지만 노토산스로 보여 준다.
// 쓰는 곳: 뉴본펭귄 사례(CaseMedwastePage) · 서비스 선택(BusinessServicesPage) · 고객사별로 자세히(ClientStoriesPage).
// 글꼴 파일은 처음 필요한 페이지에서 한 번만 불러온다(같은 id 의 link 가 있으면 다시 넣지 않음).
import { useEffect } from 'react'

/** 페이지 맨 바깥 div 에 붙이는 글꼴 클래스 — Tailwind 가 이 글자 그대로를 찾아 CSS 를 만든다 */
export const NOTO_FONT = "[font-family:'Noto_Sans_KR','Apple_SD_Gothic_Neo','Malgun_Gothic',sans-serif]"

export function useNotoSansKr() {
  useEffect(() => {
    if (document.getElementById('font-noto-sans-kr')) return
    const l = document.createElement('link')
    l.id = 'font-noto-sans-kr'
    l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;800;900&display=swap'
    document.head.appendChild(l)
  }, [])
}
