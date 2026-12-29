import type { MouseEventHandler } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

// 화면에는 최대 230px 폭으로만 보이므로 480px WebP(약 20KB)를 쓴다 — 원본 PNG(828px · 85~106KB)는 메일·외부용으로 남겨 둔다
const LOGO_SRC = '/brand/mirae-ai-lab-logo-transparent-480.webp'
/** 어두운 배경용 — 원본 로고에서 글자(무채색)만 아이보리로 바꾼 버전. M 마크 색은 그대로 */
const LOGO_SRC_LIGHT = '/brand/mirae-ai-lab-logo-light-480.webp'
const DEFAULT_TAGLINE = 'MIRAE AI LAB · Business AX Company'
// 폰에서는 헤더 폭이 모자라 긴 태그라인이 'Business A…' 로 잘린다. 로고 그림에 이미 MIRAE AI LAB 이 있으니
// 폰(sm 미만)에서는 뒷부분만 온전히 보여 준다.
const DEFAULT_TAGLINE_SHORT = 'Business AX Company'

export default function BrandLogo({
  to = '/',
  className = '',
  imgClassName = '',
  taglineClassName = '',
  tagline = DEFAULT_TAGLINE,
  taglineShort = tagline === DEFAULT_TAGLINE ? DEFAULT_TAGLINE_SHORT : undefined,
  showTagline = true,
  ariaLabel = '미래에이아이랩 홈으로',
  onClick,
  tone = 'light',
  lazy = false,
}: {
  to?: string
  className?: string
  imgClassName?: string
  taglineClassName?: string
  tagline?: string
  /** 폰(sm 미만)에서 대신 보여 줄 짧은 태그라인. 기본 태그라인이면 자동으로 짧은 판을 쓴다 */
  taglineShort?: string
  showTagline?: boolean
  ariaLabel?: string
  onClick?: MouseEventHandler<HTMLAnchorElement>
  /** 'light' = 밝은 배경(기본), 'dark' = 어두운 배경 */
  tone?: 'light' | 'dark'
  /** 화면 맨 아래 로고 — 가까이 내려갔을 때 받는다 */
  lazy?: boolean
}) {
  const [logoFailed, setLogoFailed] = useState(false)
  // 한글 이름(대표님 서비스 선택 · 1분 AX Fit …)은 폰에서 더 크게, 대신 자간을 좁혀 같은 폭에 들어가게 한다
  const size = tagline === DEFAULT_TAGLINE ? 'text-[0.65rem] tracking-[0.16em]' : 'text-[0.76rem] tracking-[0.02em]'

  return (
    <Link to={to} onClick={onClick} aria-label={ariaLabel} className={`inline-flex min-w-0 shrink-0 flex-col items-start ${className}`}>
      <span className="inline-flex min-w-0 items-center">
        <img
          src={tone === 'dark' ? LOGO_SRC_LIGHT : LOGO_SRC}
          alt="미래에이아이랩"
          width={480}
          height={145}
          decoding="async"
          loading={lazy ? 'lazy' : undefined}
          onError={() => setLogoFailed(true)}
          className={`${logoFailed ? 'hidden' : 'block'} h-10 w-auto max-w-[190px] object-contain sm:h-12 sm:max-w-[230px] ${imgClassName}`}
        />
        {logoFailed && (
          <span className="flex items-center gap-2">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[0.82rem] font-black ${tone === 'dark' ? 'bg-white/10 text-[#E8B89A]' : 'bg-[#171B20] text-[#D47A4A]'}`}>
              AI
            </span>
            <span className={`whitespace-nowrap text-[1.0rem] font-black leading-tight sm:text-[1.08rem] ${tone === 'dark' ? 'text-white' : 'text-[#171B20]'}`}>
              미래 AI 랩
            </span>
          </span>
        )}
      </span>
      {showTagline && (
        <span className={`mt-0.5 block max-w-full truncate font-black ${size} sm:text-[0.7rem] sm:tracking-[0.16em] ${tone === 'dark' ? 'text-slate-400' : 'text-slate-600'} ${taglineClassName}`}>
          {taglineShort ? (
            <>
              <span className="sm:hidden">{taglineShort}</span>
              <span className="hidden sm:inline">{tagline}</span>
            </>
          ) : (
            tagline
          )}
        </span>
      )}
    </Link>
  )
}
