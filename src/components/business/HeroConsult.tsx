// 첫 화면 공통 조각 — 방문자가 몇 초 안에 '여기가 내 문제를 푸는 곳인지' 판단하게(대표님 방향 2026-12-20).
//   ① 누구의 어떤 문제 — 우리가 쓰고 싶은 말이 아니라 대표님이 실제로 하는 말 그대로(HeroVoice)
//   ② 상담하면 무엇을 얻는지 한 줄(HeroGain)
//   ③ 바로 누를 수 있는 상담 버튼 + 그 옆 '무엇을 남기면 되는지' 한 줄(ConsultEase) — 부담이 적어야 누른다
// 폰 첫 화면(390×844)에 셋이 다 보이는지는 e2e/tests/films.mjs 가 매번 확인한다.
import type { ReactNode } from 'react'

type Tone = 'light' | 'dark'

/** ① 대표님이 실제로 하는 말 — 따옴표 붙은 한 줄 */
export function HeroVoice({ children, tone = 'light', className = '' }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <p
      data-hero-voice
      className={`hero-anim inline-flex max-w-full items-start gap-1.5 break-keep rounded-2xl px-3.5 py-2 text-left text-[0.98rem] font-semibold leading-snug sm:text-[1.08rem] ${
        tone === 'dark' ? 'bg-white/[0.06] text-[#E8B89A] ring-1 ring-inset ring-white/10' : 'bg-white text-[#8B5A2B] ring-1 ring-inset ring-[#E4DCCF]'
      } ${className}`}
    >
      <span aria-hidden className="font-serif text-[1.3em] leading-none">
        “
      </span>
      <span>{children}</span>
    </p>
  )
}

/** ② 첫 상담에서 얻는 것 */
export function HeroGain({ children, tone = 'light', className = '', center = false }: { children: ReactNode; tone?: Tone; className?: string; center?: boolean }) {
  // center: 가운데 정렬 첫 화면(서비스 선택) — '첫 상담에서' 꼬리표를 위에, 문장을 아래 가운데에
  return (
    <p
      data-hero-gain
      className={`hero-anim flex gap-2.5 break-keep ${center ? 'flex-col items-center gap-1.5 text-center' : 'items-start text-left'} text-[1.06rem] leading-relaxed sm:text-[1.2rem] ${tone === 'dark' ? 'text-slate-200' : 'text-[#343B44]'} ${className}`}
    >
      <span
        className={`${center ? '' : 'mt-[0.2em]'} shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[0.82em] font-black ${tone === 'dark' ? 'bg-[#D47A4A] text-[#171B20]' : 'bg-[#171B20] text-[#E6C396]'}`}
      >
        첫 상담에서
      </span>
      <span>{children}</span>
    </p>
  )
}

/** ③ 상담 버튼 바로 아래 — 무엇을 남기면 되는지.
 *  buttonOnPhone=false: 폰에서는 바로 아래 하단 고정 바에 [상담 신청하기]가 있으니 작은 버튼은 숨기고 한 줄만 둔다
 *  onConsult 가 있으면(문장만 있는 상세 페이지 첫 화면) 작은 [상담 신청하기] 버튼을 앞에 붙여 한 덩어리로 보인다 */
export function ConsultEase({ tone = 'light', className = '', onConsult, buttonOnPhone = true }: { tone?: Tone; className?: string; onConsult?: () => void; buttonOnPhone?: boolean }) {
  const line = (
    <span data-consult-ease className={`inline-flex items-center gap-1.5 text-[0.92rem] font-semibold sm:text-[0.98rem] ${tone === 'dark' ? 'text-slate-300' : 'text-[#4B5563]'}`}>
      <svg viewBox="0 0 20 20" className={`h-4 w-4 shrink-0 ${tone === 'dark' ? 'text-[#E8B89A]' : 'text-[#8B5A2B]'}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m4.5 10.5 3.5 3.5 7.5-8" />
      </svg>
      이름 · 연락처만 남기시면 돼요 · 상담은 무료
    </span>
  )
  if (!onConsult) return <p className={`flex justify-center ${className}`}>{line}</p>
  return (
    <div className={`hero-anim flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      <button
        type="button"
        data-consult-open="hero"
        onClick={onConsult}
        className={`${buttonOnPhone ? 'inline-flex' : 'hidden sm:inline-flex'} min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-5 text-[1rem] font-black transition-colors ${
          tone === 'dark' ? 'bg-[#D47A4A] text-[#171B20] hover:bg-[#E8B89A]' : 'bg-[#171B20] text-white hover:bg-[#343B44]'
        }`}
      >
        상담 신청하기 <span aria-hidden>→</span>
      </button>
      {line}
    </div>
  )
}
