// 기술사업·MVP 첫 화면 — 예전 01번 통이미지를 글자로 바꿨다(문구를 바로 고칠 수 있고, 폰에서 글자가 더 선명하다).
// 메시지: 아이디어는 작동하는 웹앱 서비스로 만들어드리고, 회사는 벤처기업으로 만들어드려요.
//   결과물은 '서비스(앱)'가 아니라 '회사의 성장(벤처기업)'이라는 컨설팅 관점 — 개발 외주사처럼 보이지 않게 한다.
// ⚠️ '벤처인증까지'처럼 인증을 약속하는 표현은 쓰지 않는다 → '벤처기업확인 신청까지'.
// 가격 상자(정상가 500만원 → 런칭 파트너 특가 300만원 · 선착순)는 없앴다(대표님 요청 2026-12-07) — 서비스 선택 01 카드도 같이.
//    비용(500만원)과 심사 수수료 별도 안내는 자주 묻는 질문(data/ventureMvpFaq.ts)에 남아 있다.
import Orbit from '../business/VisualOrbit'
import { ConsultEase, HeroGain, HeroVoice } from '../business/HeroConsult'


export default function VentureMvpHero({ onConsult }: { onConsult?: () => void }) {
  return (
    <section data-mvp-hero className="relative overflow-hidden bg-[#171B20] text-white">
      {/* 폰: 주황빛이 좁은 화면을 다 덮지 않게 작고 옅게 · PC는 그대로 */}
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-[15rem] w-[15rem] rounded-full bg-[#D47A4A]/[0.12] blur-3xl sm:-right-24 sm:-top-32 sm:h-[26rem] sm:w-[26rem] sm:bg-[#D47A4A]/25" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 h-[22rem] w-[22rem] rounded-full bg-[#E8B89A]/10 blur-3xl" />

      {/* 첫 화면 높이는 AX 상세와 같게 — 폰은 한 화면을 통째로 써 다음 구간이 보이지 않게,
          태블릿·PC 는 3.5rem 만 덜어 다음 구간이 경계에 살짝 걸치게. 폰은 처음부터 떠 있는 하단 바(약 64px)만큼 아래 여백을 더 둔다 */}
      <div className="relative mx-auto flex min-h-[calc(100svh-53px)] max-w-6xl flex-col justify-center px-5 pb-24 pt-9 sm:min-h-[calc(100svh-53px-3.5rem)] sm:px-6 sm:pb-16 sm:pt-14 lg:grid lg:max-w-7xl lg:grid-cols-[1.05fr_0.95fr] lg:content-center lg:items-center lg:gap-12">
        <div>
          {/* 윗줄 배지·3단계 표시·버튼 두 개·체크 목록·작은 안내문은 뺐다(대표님 방향: 심플하게).
              첫 화면 3가지(2026-12-20): 대표님이 하는 말 한 줄 · 첫 상담에서 얻는 것 · 작은 상담 버튼 + 부담 줄이는 한 줄 */}
          <HeroVoice tone="dark" className="mb-5">
            아이디어는 있는데, <span className="whitespace-nowrap">만들어 줄 사람이 없다면</span>
          </HeroVoice>
          <h1 style={{ animationDelay: '0.16s' }} className="hero-anim break-keep text-[1.95rem] font-black leading-[1.24] tracking-tight min-[380px]:text-[2.15rem] sm:text-[2.6rem] lg:text-[3.48rem] xl:text-[3.66rem]">
            {/* 줄은 뜻 단위로 끊는다. 폰·PC(오른쪽에 화면이 있어 폭이 좁다)는 다섯 줄,
                가운데 폭(태블릿)은 첫 두 줄을 합쳐 네 줄:
                '아이디어는 / 작동하는 웹앱 서비스로 / 만들어드리고, / 회사는 벤처기업으로 / 만들어드려요.'
                아주 좁은 폰에서는 '작동하는 웹앱 / 서비스로' 로만 나뉘게 두 덩어리로 묶는다 */}
            아이디어는
            <br className="sm:hidden lg:inline" />{' '}
            <span className="text-[#E8B89A]">
              <span className="whitespace-nowrap">작동하는 웹앱</span> <span className="whitespace-nowrap">서비스로</span>
            </span>
            <br />
            만들어드리고,
            <br />
            회사는 <span className="text-[#E8894F]">벤처기업으로</span>
            <br />
            만들어드려요.
          </h1>

          <p style={{ animationDelay: '0.34s' }} className="hero-anim mt-5 max-w-xl break-keep text-[1.04rem] leading-relaxed text-slate-300 sm:text-[1.15rem] lg:max-w-2xl lg:text-[1.38rem]">
            9년 차 경영컨설턴트가 지금 하는 사업에서 기술사업 아이디어를 찾고, 실제로 써 볼 수 있는 첫 버전(MVP)과{' '}
            <b className="font-bold text-white">벤처기업확인 신청까지 2주 안에</b> 끝냅니다.
          </p>
          <HeroGain tone="dark" className="mt-5 max-w-xl [animation-delay:0.4s] lg:max-w-2xl">
            지금 사업에서 나올 수 있는 <b className="font-bold text-white">기술사업 아이디어</b>를 함께 찾아 드려요.
          </HeroGain>
          {/* 폰은 바로 아래 하단 고정 바에 [상담 신청하기]가 있어 작은 버튼은 숨기고 한 줄만 */}
          {onConsult && <ConsultEase tone="dark" onConsult={onConsult} buttonOnPhone={false} className="mt-5 [animation-delay:0.46s]" />}
        </div>

        {/* PC 오른쪽 — 서비스 선택 01 카드와 같은 그림(벤처기업확인서 + 같은 MVP 를 띄운 폰·PC)을 고화질로.
            누르는 곳이 아니다(대표님 요청). 뒤에서 카드와 같은 금색 궤도가 천천히 돌고, 그림은 살짝 떠 있다.
            폰에서는 숨긴다(lazy 라 폰은 그림을 받지도 않는다). 원본: 대표님 그림 1536×1024 → 투명 배경 1513×981 */}
        <figure data-mvp-hero-visual style={{ animationDelay: '0.3s' }} className="hero-anim mt-10 hidden lg:mt-0 lg:block">
          <div className="relative aspect-[10/7] w-full">
            <Orbit tone="dark" shape="wide" />
            <div className="absolute inset-0 flex items-center justify-center">
              <img
                src="/business/venture-mvp/hero-visual.webp"
                srcSet="/business/venture-mvp/hero-visual-1000.webp 1000w, /business/venture-mvp/hero-visual.webp 1513w"
                sizes="(min-width: 1024px) 540px, 1px"
                width={1513}
                height={981}
                loading="lazy"
                decoding="async"
                draggable={false}
                alt="벤처기업확인서 예시와, 같은 MVP 를 띄운 스마트폰·PC 화면(미래AI랩 자체 데모)"
                className="card-float block w-full select-none drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
              />
            </div>
          </div>
          <figcaption className="mt-2 text-center text-[0.85rem] text-slate-400 lg:text-[1rem]">
            확인서와 화면은 예시예요 · 화면은 미래AI랩이 직접 만든 MVP 데모예요
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
