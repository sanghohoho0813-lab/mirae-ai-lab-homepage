// 오른쪽 아래 작은 바로가기 — 상담 신청 · 1분 진단 · 카톡(대표님 방향 2026-12-21: 아주 조그맣게).
// 서비스 선택 페이지는 폰 하단 고정 바가 없어 이것이 어디서든 누를 수 있는 상담 자리다.
// 폰 첫 화면에서는 히어로의 [상담 신청하기]를 가리지 않게 조금 내린 뒤 나타나고, 맨 아래 상담 구간에서는 숨는다(KakaoFloat 와 같은 규칙).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { consultLinks } from '../../config/businessInfo'

const ITEM =
  'flex h-12 w-12 flex-col items-center justify-center gap-0.5 rounded-full shadow-lg shadow-black/20 ring-1 transition-transform hover:-translate-y-0.5 sm:h-[3.25rem] sm:w-[3.25rem]'
const LABEL = 'text-[0.62rem] font-bold leading-none'

export default function QuickFloat({ onConsult, diagnosisHref = '/business-diagnosis' }: { onConsult: () => void; diagnosisHref?: string }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const sync = () => {
      if (window.innerWidth >= 640) return setShown(true)
      const nearEnd = window.scrollY + window.innerHeight > document.body.scrollHeight - 900
      setShown(window.scrollY > 260 && !nearEnd)
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  return (
    <nav
      data-quick-float
      aria-label="빠른 상담"
      aria-hidden={!shown}
      className={`fixed right-3 bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] z-40 flex flex-col items-center gap-2 transition-all duration-200 sm:right-5 sm:bottom-6 ${
        shown ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <button type="button" data-quick="consult" onClick={onConsult} tabIndex={shown ? undefined : -1} aria-label="상담 신청하기" className={`${ITEM} bg-[#D47A4A] text-[#171B20] ring-black/10`}>
        <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 5.5h16v10H9l-5 4z" />
          <path d="M8.5 10.5h7" />
        </svg>
        <span className={LABEL}>상담</span>
      </button>
      <Link to={diagnosisHref} data-quick="diagnosis" tabIndex={shown ? undefined : -1} aria-label="1분 진단 시작하기" className={`${ITEM} bg-white text-[#171B20] ring-black/10`}>
        <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 4.5h6v3H9zM8 6H5.5v14h13V6H16" />
          <path d="m9 14 2 2 4-4.5" />
        </svg>
        <span className={LABEL}>1분 진단</span>
      </Link>
      <a
        href={consultLinks.kakaoChat}
        target="_blank"
        rel="noopener noreferrer"
        data-quick="kakao"
        tabIndex={shown ? undefined : -1}
        aria-label="카카오톡으로 상담하기 (새 탭에서 열림)"
        className={`${ITEM} bg-[#171B20] text-white ring-white/10`}
      >
        <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem] text-[#FEE500]" fill="currentColor" aria-hidden>
          <path d="M12 3.4c-5.1 0-9.2 3.3-9.2 7.3 0 2.6 1.7 4.9 4.3 6.2-.2.7-.7 2.5-.8 2.9 0 .1 0 .3.2.4.1.1.3 0 .4 0 .5-.1 2.8-1.9 3.3-2.2.6.1 1.2.1 1.8.1 5.1 0 9.2-3.3 9.2-7.4S17.1 3.4 12 3.4z" />
        </svg>
        <span className={LABEL}>카톡</span>
      </a>
    </nav>
  )
}
