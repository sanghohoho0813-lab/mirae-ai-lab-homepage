// 실제 프로젝트 1편 사례 기록 — /business-services/cases/medical-waste
// AX 페이지 '실제 프로젝트 1편' 결과 상자의 [자세히 보기]에서 온다.
// 색: 미래AI랩 브랜드(먹색 · 아이보리 · 샴페인 골드). 번호는 먹색 바탕에 골드 숫자. 대화만 카카오톡 색.
// 순서: 결론(+ 쉬운 비유) → 출발점·근거·결과 세 칸(①② 번호 줄바꿈) → 3분 요약(229일의 여정) → 선정 확인 자료(선정서는 따로 없음 · IR 직후 메일 · 양식 미리 보기) → '자세히 보기' 여섯 칸(눌러서 펼침) → 최종 선정.
// 글자는 다른 페이지보다 1.1배(머리띠·본문에 zoom) · 글꼴은 노토산스(Noto Sans KR). 펼친 칸은 제목 줄이 먹색으로 바뀌어 칸마다 확실히 구분된다.
// 뒤로 가기: 칸을 펼치거나 서류를 크게 볼 때 · 양식 미리 보기를 열 때 표시 칸(miraeFold · miraeZoom · miraeForm)을 하나 쌓아, 뒤로 가면 페이지를 떠나지 않고 방금 연 것만 닫힌다.
// 내용은 data/caseMedwaste.ts — 회사·사람 이름, 연락처, 번호, 금액, 저장소 주소는 넣지 않는다. 내려받기 없음.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import HeaderAccount from '../components/account/HeaderAccount'
import KakaoFloat from '../components/KakaoFloat'
import LegalFooter from '../components/LegalFooter'
import {
  CASE_FLOW,
  CASE_KODIT,
  CASE_MADE,
  CASE_MEDWASTE_PATH,
  CASE_PLAN,
  CASE_RULES,
  CASE_SCENES,
  CASE_SPECIAL,
  CASE_STATS as S,
  CASE_STEPS,
  CASE_TIMELINE,
  type ChatMsg,
} from '../data/caseMedwaste'
import { AX_START_PATH } from '../lib/businessRoutes'
import { usePageMeta } from '../lib/pageMeta'

// 브랜드 색(index.css @theme 와 같은 값)
const LINE = 'border-[#E7E1D8]'
const card = `rounded-2xl border ${LINE} bg-white`
const BRONZE = 'text-[#8B5A2B]' // 밝은 바탕 위 골드 글자(읽히는 진한 골드)
const TL_COUNT = CASE_TIMELINE.reduce((n, g) => n + g.rows.length, 0)
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥']
// 결론 아래 세 칸 — 가운뎃점으로 잇지 않고 ①② 번호를 붙여 한 줄에 하나씩
const STATUS = [
  { t: '출발점', tag: 'bg-[#E9EDF1] text-[#3B4654]', items: ['부채비율 6,925%', '업력 4년차', '매출 5억대', '자본잠식 막 해소', '정책자금 2회 거절'] },
  { t: '쌓은 근거', tag: 'bg-[#F3E3CC] text-[#7A4B1E]', items: ['연구전담부서(4.20)', '특허 출원(6.4)', '운영 시스템(6.30~)', '벤처기업확인(8.5)'] },
  { t: '결과', tag: 'bg-[#171B20] text-[#E6C396]', items: ['뉴본펭귄 최종 선정(11.19)', '보증 약정(11.24)', '보증 100%', '보증료 0.7%'] },
]
// 신보가 IR 직후 보낸 사업계획서 양식(혁신스타트업용) — 작성 전 빈 양식. 미리 보기만(내려받기 링크 없음)
const pad2 = (n: number) => String(n).padStart(2, '0')
type DocKey = 'form'
type Memo = { page: number; ring: string; note: string; text: string; jump: string }
const DOCS: Record<DocKey, { title: string; sub: string; pages: number; src: (n: number) => string; memo: Memo }> = {
  form: {
    title: '신보 사업계획서 양식(혁신스타트업용)',
    sub: '작성 전 빈 양식',
    pages: 21,
    src: (n) => `/business/ax/case-medwaste-form/p${pad2(n)}.webp`,
    memo: {
      page: 15,
      ring: 'left-[13.5%] top-[9.3%] h-[4.6%] w-[73%]',
      note: 'left-[26%] top-[19.5%]',
      text: "처음 받은 양식이라 '리틀펭귄 / 퍼스트펭귄 / Pre-ICON 보증용'으로 적혀 있어요. 신보에서 착오로 잘못 보내 주셨던 양식이고, 다시 받은 뉴본펭귄용 양식으로 쓴 실제 제출본 26쪽에는 '뉴본펭귄 보증용'으로 적혀 있습니다.",
      jump: '메모 쪽 보기',
    },
  },
}

function Num({ v, label, strong = false }: { v: string; label: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl px-3.5 py-3 ${strong ? 'bg-[#171B20] text-white' : 'bg-[#F7F4EF]'}`}>
      <b className={`block text-[1.34rem] font-extrabold leading-tight tabular-nums ${strong ? 'text-[#E6C396]' : 'text-[#171B20]'}`}>{v}</b>
      <span className={`mt-0.5 block break-keep text-[0.86rem] leading-snug ${strong ? 'text-slate-300' : 'text-[#4A535D]'}`}>{label}</span>
    </div>
  )
}

/** 먹색 바탕 · 골드 숫자 번호 */
function Badge({ n, size = 'md' }: { n: number | string; size?: 'md' | 'sm' }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-lg bg-[#171B20] font-extrabold tabular-nums text-[#E6C396] ${size === 'md' ? 'h-10 w-10 text-[1rem]' : 'h-[30px] w-[30px] rounded-full text-[0.9rem]'}`}>
      {n}
    </span>
  )
}

function SubHead({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-[1.04rem] font-bold text-[#171B20]">
      <span aria-hidden className="h-4 w-1.5 rounded-full bg-[#C99257]" />
      {children}
    </h3>
  )
}

/** 자세히 보기 한 칸 — 눌러서 펼친다(기본은 접힘). 펼치면 제목 줄이 먹색으로 바뀐다 */
function Fold({ no, title, sub, children, id, open, onToggle }: { no: number; title: string; sub: string; children: ReactNode; id: string; open: boolean; onToggle: (id: string) => void }) {
  return (
    <details id={id} data-case-fold open={open} className={`group overflow-hidden ${card} scroll-mt-20 shadow-sm open:shadow-[0_10px_28px_rgba(23,27,32,0.10)]`}>
      <summary
        onClick={(e) => {
          e.preventDefault()
          onToggle(id)
        }}
        className="flex cursor-pointer list-none items-center gap-3.5 px-4 py-4 transition-colors hover:bg-[#FBF7F0] group-open:bg-[#171B20] group-open:hover:bg-[#171B20] sm:px-5 [&::-webkit-details-marker]:hidden">
        <Badge n={String(no).padStart(2, '0')} />
        <span className="min-w-0 flex-1">
          <span className="block break-keep text-[1.1rem] font-extrabold leading-snug text-[#171B20] group-open:text-white">{title}</span>
          <span className="mt-0.5 block break-keep text-[0.88rem] leading-snug text-[#646E78] group-open:text-slate-300">{sub}</span>
        </span>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-[#D8A871] px-3 py-1.5 text-[0.84rem] font-bold text-[#8B5A2B] group-open:border-transparent group-open:bg-[#D8A871] group-open:text-[#171B20]">
          <span className="group-open:hidden">자세히 보기</span>
          <span className="hidden group-open:inline">접기</span>
          <span aria-hidden className="ml-1 inline-block transition-transform group-open:rotate-180">▾</span>
        </span>
      </summary>
      <div className="flex flex-col gap-5 px-4 pb-6 pt-5 sm:px-6">{children}</div>
    </details>
  )
}

const KIM_PHOTO = '/assets/profile/ceo-avatar.webp'
/** 카카오톡 프로필 — 김 팀장은 실제 사진, 고객사 대표님·이사님은 실제 얼굴 대신 그림 아이콘 */
function Avatar({ who, hidden = false }: { who: 'me' | '대표' | '이사' | undefined; hidden?: boolean }) {
  if (hidden) return <span aria-hidden className="h-9 w-9 shrink-0" />
  if (who === 'me') return <img src={KIM_PHOTO} width={200} height={200} alt="" aria-hidden loading="lazy" data-avatar="kim" className="h-9 w-9 shrink-0 rounded-[13px] object-cover ring-1 ring-black/5" />
  const bg = who === '대표' ? '#8FA9C2' : '#C7A497'
  return (
    <svg aria-hidden viewBox="0 0 36 36" data-avatar={who ?? 'client'} className="h-9 w-9 shrink-0 rounded-[13px]">
      <rect width="36" height="36" fill={bg} />
      <circle cx="18" cy="14" r="6.4" fill="#fff" fillOpacity="0.92" />
      <path d="M5.5 34c1.4-7.6 6.5-11.6 12.5-11.6S29.1 26.4 30.5 34z" fill="#fff" fillOpacity="0.92" />
      {who === '대표' ? <path d="M18 23.4l-1.7 2.3L18 32l1.7-6.3z" fill={bg} /> : <path d="M13.6 23.6L18 28l4.4-4.4" fill="none" stroke={bg} strokeWidth="1.6" />}
    </svg>
  )
}

/** 카카오톡 모양 말풍선 — 노란색 김 팀장(오른쪽), 흰색 고객사(왼쪽). 시각은 말풍선 옆 */
function Bubble({ m, first = true }: { m: ChatMsg; first?: boolean }) {
  const me = m.r === 'me'
  const time = <span className="shrink-0 pb-0.5 text-[0.7rem] tabular-nums text-[#4E5968]">{m.hm}</span>
  return (
    <div className={`flex items-start gap-2 ${me ? 'flex-row-reverse' : ''}`}>
      <Avatar who={me ? 'me' : m.who} hidden={!first} />
      <div className={`flex min-w-0 flex-1 flex-col ${me ? 'items-end' : 'items-start'}`}>
      {first && <p className="mb-1 text-[0.76rem] font-semibold text-[#3B4654]">{me ? '김 팀장' : m.who ? `고객사 ${m.who}님` : '고객사'}</p>}
      <div className={`flex max-w-[94%] items-end gap-1.5 ${me ? 'flex-row' : 'flex-row-reverse'}`}>
        {time}
        <div className={`rounded-[14px] px-3 py-2 text-[0.92rem] leading-relaxed text-[#191919] shadow-[0_1px_1px_rgba(0,0,0,0.06)] ${me ? 'rounded-tr-[4px] bg-[#FEE500]' : 'rounded-tl-[4px] bg-white'}`}>
          {m.file ? (
            <span className="flex items-center gap-1.5 font-semibold">
              <span aria-hidden>📎</span>
              {m.text}
            </span>
          ) : (
            <p className="whitespace-pre-line break-keep">{m.text}</p>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}

type Zoom = { src: string; alt: string } | null

// 뉴본펭귄 용어 풀이 — 신보 공식 누리집에는 설명이 없어, 선정 기사에 실린 정의 문장을 그대로 옮기고 출처를 밝힌다
const NEWBORN_DEF = {
  body: [
    '신용보증기금이 유망 스타트업을 조기에 발굴해 보증과 투자를 연계 지원하는 프로그램입니다.',
    "창업 5년 이하 연구·개발(R&D) 단계 기업을 대상으로 하며, 이후 초기사업화 단계의 '리틀펭귄', 본격성장 단계의 '퍼스트펭귄'으로 이어지는 단계별 성장 지원 체계의 첫 관문입니다.",
  ],
  facts: '이 사례: 최대 10억원(딥테크형 20억원) · 보증 비율 100% · 보증료 0.7%',
  source: '정의 출처: 머니투데이 2026년 8월 5일 보도',
}

// 4월 10일에 한 일 풀이 — '왜 했나요?'(대표님 설명 2026-12-03). 중학생도 읽히게 짧게, 법 근거는 맨 아래 작은 글씨로.
//   의사록은 '소급 작성'이라고 쓰지 않는다(서류를 꾸민 것으로 읽힐 수 있어서) — '그동안 있었던 결정을 확인해 빠짐없이 정리'.
type TermKey = 'newborn' | 'articles' | 'minutes' | 'audit'
type TermDef = { title: string; tag: string; body: readonly string[]; facts?: string; source?: string }
const TERMS: Record<TermKey, TermDef> = {
  newborn: { title: '뉴본펭귄이란?', tag: '용어 풀이', ...NEWBORN_DEF },
  articles: {
    title: '정관은 왜 바꿨나요?',
    tag: '왜 했나요?',
    body: [
      '정관은 회사의 ‘헌법’ 같은 기본 규칙입니다. 나중에 필요한 일도 정관에 근거가 있어야 법에 맞게 진행할 수 있어, 미리 넣어 두었습니다.',
      '중간배당, 대표님 퇴직금 지급 기준처럼 앞으로 절세와 대표님 권리 보호에 쓰일 조항을 갖췄습니다.',
      '‘자본금 10억 원 미만 회사는 감사를 두지 않을 수 있다’는 상법 규정도 반영해, 감사 자리를 정리할 수 있게 했습니다.',
    ],
    source: '근거: 상법 제462조의3(중간배당은 정관에 정해야 가능) · 법인세법 시행령 제44조(임원 퇴직금은 정관 기준 안에서 비용 인정) · 상법 제409조 제4항',
  },
  audit: {
    title: '감사는 왜 사임했나요?',
    tag: '왜 했나요?',
    body: [
      '연구개발전담부서를 만들려면 연구만 맡는 ‘연구전담요원’이 있어야 합니다. 그런데 회사의 감사는 직무상 연구만 전담할 수 없다고 보아 연구전담요원으로 인정되지 않습니다.',
      '자본금 10억 원 미만 회사는 감사를 꼭 두지 않아도 되므로, 정관을 고친 뒤 감사 사임 등기를 마쳐 걸림돌을 없앴습니다. 그 결과 그분을 연구전담요원으로 올릴 수 있었습니다.',
    ],
    facts: '결과: 4월 20일, 보완 요청 없이 연구개발전담부서 인정',
    source: '근거: 상법 제409조 제4항(자본금 10억 원 미만 회사는 감사를 선임하지 않을 수 있음)',
  },
  minutes: {
    title: '의사록은 왜 정리했나요?',
    tag: '왜 했나요?',
    body: [
      '회사는 해마다 정기주주총회를 열어 결산을 승인하고 임원 보수를 정합니다. 본점 이전, 자본금 증자, 감사 사임, 대표이사 변경처럼 중요한 일은 임시주주총회로 결정하고 그 기록(의사록)을 남겨야 합니다.',
      '그동안 이런 기록이 거의 남아 있지 않아, 있었던 결정을 하나하나 확인해 정기·임시 주주총회 의사록을 빠짐없이 정리해 드렸습니다.',
      '임원 보수의 근거가 없으면 대표님 급여·상여가 근거 없이 나간 돈으로 보여, 세무조사 때 비용으로 인정받지 못하거나 가지급금 문제로 번질 수 있습니다. 그래서 보수 지급 규정과 보수 계약서도 함께 만들었고, 앞으로도 해마다 챙겨 드립니다.',
    ],
    facts: '목표: 정기 세무조사가 나와도 서류로 설명할 수 있는 체계',
    source: '근거: 상법 제388조(이사의 보수는 정관이나 주주총회 결의로 정함)',
  },
}

/** 글 속 용어에 풀이 붙이기 — 3분 요약·타임라인 문장에서 아래 낱말을 찾아 밑줄 + 물음표로 바꾼다 */
const TERM_WORDS: [string, TermKey][] = [
  ['감사 사임 등기', 'audit'],
  ['정관 개정', 'articles'],
  ['의사록', 'minutes'],
]
function withTerms(text: string): ReactNode {
  const re = new RegExp(`(${TERM_WORDS.map(([w]) => w).join('|')})`, 'g')
  const parts = text.split(re)
  if (parts.length === 1) return text
  return parts.map((part, i) => {
    const hit = TERM_WORDS.find(([w]) => w === part)
    return hit ? (
      <TermHint key={i} tone="light" term={hit[1]} small>
        {part}
      </TermHint>
    ) : (
      part
    )
  })
}

/** 밑줄 + 작은 ⓘ(물음표) — 마우스를 올리거나 누르면 풀이가 뜬다(뉴본펭귄 정의 · 4월 10일에 한 일의 이유). 창은 본문 밖(body)에 띄워 1.1배 확대와 상관없이 화면 안에 둔다 */
function TermHint({ children, tone, term = 'newborn', small = false }: { children: ReactNode; tone: 'dark' | 'light'; term?: TermKey; small?: boolean }) {
  const def = TERMS[term]
  const popId = `term-${term}-${useId().replace(/:/g, '')}`
  const btn = useRef<HTMLButtonElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [mode, setMode] = useState<null | 'hover' | 'click'>(null)
  const [pos, setPos] = useState<{ left: number; top: number; w: number; above: boolean } | null>(null)
  const place = () => {
    const r = btn.current?.getBoundingClientRect()
    if (!r) return
    const w = Math.min(term === 'newborn' ? 340 : 360, window.innerWidth - 24)
    const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12))
    // 아래 공간이 모자라면 위로 — 뉴본펭귄은 예전 기준(260px) 그대로, 긴 풀이는 위·아래 중 넓은 쪽
    const below = window.innerHeight - r.bottom
    const above = term === 'newborn' ? r.bottom + 260 > window.innerHeight && r.top > 260 : below < 340 && r.top > below
    setPos({ left, top: above ? r.top - 10 : r.bottom + 10, w, above })
  }
  const show = (m: 'hover' | 'click') => {
    window.clearTimeout(timer.current)
    place()
    setMode(m)
  }
  const hideSoon = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMode((m) => (m === 'hover' ? null : m)), 160)
  }
  useEffect(() => {
    if (!mode) return
    const close = () => setMode(null)
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!btn.current?.contains(t) && !pop.current?.contains(t)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
    }
  }, [mode])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  // 창이 뜬 뒤 실제 높이를 재서 화면 밖으로 넘치면 위로 올리거나 화면 안에 맞춘다(긴 풀이 대비)
  const [fit, setFit] = useState<number | null>(null)
  useLayoutEffect(() => {
    if (!mode || !pos || !pop.current || !btn.current) return setFit(null)
    const h = pop.current.offsetHeight
    const r = btn.current.getBoundingClientRect()
    const vh = window.innerHeight
    const top = pos.above ? r.top - 10 - h : r.bottom + 10
    if (top >= 8 && top + h <= vh - 8) return setFit(null)
    const up = r.top - 10 - h
    setFit(up >= 8 && !(top + h <= vh - 8) ? up : Math.max(8, Math.min(r.bottom + 10, vh - h - 8)))
  }, [mode, pos])
  const dark = tone === 'dark'
  return (
    <>
      <button
        ref={btn}
        type="button"
        data-term={term}
        aria-expanded={!!mode}
        aria-describedby={mode ? popId : undefined}
        onClick={() => (mode === 'click' ? setMode(null) : show('click'))}
        onPointerEnter={(e) => e.pointerType === 'mouse' && !mode && show('hover')}
        onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
        className={`inline cursor-help appearance-none border-0 bg-transparent p-0 text-left [color:inherit] [font:inherit] [letter-spacing:inherit] underline decoration-2 underline-offset-[0.2em] ${dark ? 'decoration-[#D8A871]/80 hover:decoration-[#E6C396]' : 'decoration-[#C99257] hover:decoration-[#8B5A2B]'}`}
      >
        {children}
        <span
          aria-hidden
          data-term-icon
          className={`ml-[0.12em] inline-grid place-items-center rounded-full border font-black leading-none no-underline [text-decoration:none] after:content-['?'] ${
            small ? 'h-[14px] w-[14px] -translate-y-[0.4em] text-[9px]' : 'h-[0.5em] min-h-[11px] w-[0.5em] min-w-[11px] -translate-y-[0.55em] text-[0.34em]'
          } ${dark ? 'border-[#E6C396]/80 text-[#E6C396]' : 'border-[#C99257] text-[#8B5A2B]'}`}
        />
      </button>
      {mode &&
        pos &&
        createPortal(
          <div
            ref={pop}
            id={popId}
            role="tooltip"
            data-term-pop={term}
            onPointerEnter={() => window.clearTimeout(timer.current)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
            style={{ left: pos.left, top: fit ?? pos.top, width: pos.w }}
            className={`fixed z-[60] max-h-[min(78vh,520px)] overflow-y-auto overscroll-contain rounded-xl bg-white px-4 py-3.5 text-left text-[#343B44] shadow-[0_12px_32px_rgba(11,14,18,0.28)] ring-1 ring-[#E7E1D8] [font-family:'Noto_Sans_KR','Apple_SD_Gothic_Neo','Malgun_Gothic',sans-serif] [word-break:keep-all] ${pos.above && fit === null ? '-translate-y-full' : ''}`}
          >
            <div className="flex items-center gap-2">
              <p className="text-[0.98rem] font-extrabold text-[#171B20]">{def.title}</p>
              <span className="shrink-0 rounded-full bg-[#FBF6EE] px-2 py-px text-[0.7rem] font-bold text-[#8B5A2B] ring-1 ring-[#EADBC4]">{def.tag}</span>
              {mode === 'click' && (
                <button type="button" onClick={() => setMode(null)} className="ml-auto min-h-8 rounded-full px-2 text-[0.8rem] font-bold text-[#646E78] hover:bg-[#F7F4EF]" aria-label="용어 풀이 닫기">
                  닫기 ✕
                </button>
              )}
            </div>
            {def.body.map((t) => (
              <p key={t} className="mt-1.5 text-[0.88rem] leading-relaxed">
                {t}
              </p>
            ))}
            {def.facts && <p className="mt-2 rounded-lg bg-[#F7F4EF] px-2.5 py-1.5 text-[0.8rem] font-semibold text-[#171B20]">{def.facts}</p>}
            {def.source && <p className="mt-1.5 text-[0.74rem] leading-snug text-[#8A939D]">{def.source}</p>}
          </div>,
          document.body,
        )}
    </>
  )
}

function ProofHead({ n, title }: { n: number; title: string }) {
  return (
    <h3 className="grid grid-cols-[30px_minmax(0,1fr)] items-center gap-2.5 text-[1.06rem] font-extrabold text-[#171B20]">
      <span aria-hidden className="grid h-[30px] w-[30px] place-items-center rounded-full bg-[#171B20] text-[1rem] font-extrabold text-[#E6C396]">
        {CIRCLED[n]}
      </span>
      <span className="break-keep">{title}</span>
    </h3>
  )
}

/** 신보 양식 미리 보기 — 스크롤(마우스 휠·손가락)로 쭉 내리면 한 쪽씩 넘어간다. 이전·다음 단추도 있다.
 *  내려받기 링크 없음 · 길게 눌러 저장·끌어 놓기 막음. 리틀펭귄 표시 쪽에는 김 팀장 메모 */
function FormViewer({ doc, page, onClose }: { doc: DocKey; page: number; onClose: () => void }) {
  const D = DOCS[doc]
  const FORM_PAGES = D.pages
  const formSrc = D.src
  const FORM_MEMO_PAGE = D.memo.page
  const box = useRef<HTMLDivElement>(null)
  const [cur, setCur] = useState(page)
  const [h, setH] = useState(0)
  const pages = Array.from({ length: FORM_PAGES }, (_, i) => i + 1)
  const goto = (n: number, smooth = true) => {
    const t = Math.min(FORM_PAGES, Math.max(1, n))
    box.current?.querySelector(`[data-form-sheet="${t}"]`)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' })
    setCur(t)
  }
  // 쪽 높이 = 보는 칸 높이(한 화면에 한 쪽)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setH(el.clientHeight)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // 처음 연 쪽으로
  useEffect(() => {
    if (h) goto(page, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h > 0])
  // 지금 보이는 쪽 번호
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setCur(Number((e.target as HTMLElement).dataset.formSheet))
      },
      { root: el, threshold: 0.55 },
    )
    el.querySelectorAll('[data-form-sheet]').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        goto(cur + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        goto(cur - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  const sheetH = Math.max(240, h - 28)
  return (
    <div role="dialog" aria-modal="true" aria-label={`${D.title} 미리 보기`} data-case-form-view={doc} className="fixed inset-0 z-50 flex flex-col bg-[#0B0E12] text-white [font-family:'Noto_Sans_KR','Apple_SD_Gothic_Neo','Malgun_Gothic',sans-serif]">
      <div className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
        <p className="min-w-0 flex-1 break-keep text-[0.92rem] font-bold leading-snug text-slate-200">
          {D.title} <span className="font-normal text-slate-400">· {D.sub} · 스크롤하면 넘어가요</span>
        </p>
        <button type="button" onClick={onClose} className="min-h-11 shrink-0 rounded-full bg-white/15 px-4 font-bold text-white ring-1 ring-white/30 hover:bg-white/25">
          닫기 ✕
        </button>
      </div>
      <div
        ref={box}
        data-case-form-scroll
        className="min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain select-none [-webkit-touch-callout:none]"
        onContextMenu={(e) => e.preventDefault()}
      >
        {pages.map((n) => (
          <div key={n} data-form-sheet={n} className="flex snap-center justify-center px-3 py-3.5">
            <div className="relative max-w-full">
              <img
                src={formSrc(n)}
                width={910}
                height={1287}
                loading={Math.abs(n - page) <= 1 ? 'eager' : 'lazy'}
                alt={`양식 ${n}쪽`}
                draggable={false}
                data-case-form-page={n}
                style={{ maxHeight: sheetH }}
                className="block h-auto w-auto max-w-full rounded-md bg-white shadow-2xl"
              />
              {n === FORM_MEMO_PAGE && (
                <>
                  <span aria-hidden className={`pointer-events-none absolute ${D.memo.ring} rounded-md ring-[3px] ring-[#E0A53C]`} />
                  <div data-case-form-memo className={`absolute ${D.memo.note} w-[min(72%,400px)] -rotate-1 rounded-md bg-[#FFF1A8] px-3.5 py-2.5 text-[#3A2E12] shadow-[0_6px_18px_rgba(0,0,0,0.35)] sm:py-3`}>
                    <p className="flex items-center gap-1.5 text-[0.86rem] font-extrabold sm:text-[0.95rem]">
                      <img src={KIM_PHOTO} width={200} height={200} alt="" aria-hidden className="h-5 w-5 rounded-full object-cover sm:h-6 sm:w-6" />
                      메모 · 김 팀장
                    </p>
                    <p className="mt-1 break-keep text-[0.86rem] leading-snug sm:text-[0.98rem]">
                      {D.memo.text}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-white/10 bg-[#0B0E12] px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={() => goto(cur - 1)} disabled={cur <= 1} aria-label="이전 쪽" className="min-h-11 rounded-full bg-white/15 px-4 font-bold ring-1 ring-white/25 disabled:opacity-35">
          ‹ 이전
        </button>
        <span data-case-form-count className="min-w-[4.5em] text-center font-bold tabular-nums">
          {cur} / {FORM_PAGES}
        </span>
        <button type="button" onClick={() => goto(cur + 1)} disabled={cur >= FORM_PAGES} aria-label="다음 쪽" className="min-h-11 rounded-full bg-white/15 px-4 font-bold ring-1 ring-white/25 disabled:opacity-35">
          다음 ›
        </button>
        {cur !== FORM_MEMO_PAGE && (
          <button type="button" data-case-form-jump onClick={() => goto(FORM_MEMO_PAGE)} className="min-h-11 rounded-full bg-[#D8A871] px-4 font-bold text-[#171B20]">
            {D.memo.jump}
          </button>
        )}
        <p className="w-full text-center text-[0.76rem] text-slate-400">
          미리 보기 전용 · 한글 파일을 화면용으로 바꾼 것이라 글꼴·줄 간격은 원본과 조금 다를 수 있습니다
        </p>
      </div>
    </div>
  )
}

function ZoomFigure({ src, w, h, alt, caption, onOpen }: { src: string; w: number; h: number; alt: string; caption: string; onOpen: (z: Zoom) => void }) {
  return (
    <figure className="flex flex-col gap-2">
      <button type="button" data-case-zoom onClick={() => onOpen({ src, alt })} className="group/z block rounded-xl bg-[#ECE6DC] p-2 text-left transition-shadow hover:shadow-md" aria-label={`${alt} 크게 보기`}>
        <img src={src} width={w} height={h} loading="lazy" alt={alt} className="block h-auto w-full rounded-lg" />
      </button>
      <figcaption className="text-[0.86rem] text-[#646E78]">
        {caption} <span className={`font-semibold ${BRONZE}`}>· 누르면 크게 볼 수 있어요</span>
      </figcaption>
    </figure>
  )
}

type HistoryMark = { miraeFold?: string; miraeZoom?: boolean; miraeForm?: boolean } | null

/** 자세히 보기 칸 열림 — 펼칠 때마다 표시 칸을 쌓고, 뒤로 가면 마지막에 연 칸부터 닫는다 */
function useFolds() {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set())
  const stack = useRef<string[]>([])
  const without = (ids: string[]) => (s: ReadonlySet<string>) => {
    const n = new Set(s)
    ids.forEach((id) => n.delete(id))
    return n
  }
  useEffect(() => {
    // 새로고침으로 돌아왔을 때 — 펼쳐 두었던 칸을 다시 연다
    const cur = (window.history.state as HistoryMark)?.miraeFold
    if (cur) {
      stack.current = [cur]
      setOpen(new Set([cur]))
    }
    const onPop = () => {
      const now = (window.history.state as HistoryMark)?.miraeFold
      const st = stack.current
      const keep = now ? st.lastIndexOf(now) + 1 : 0
      const closing = st.slice(keep)
      if (!closing.length) return
      stack.current = st.slice(0, keep)
      setOpen(without(closing))
      // 닫힌 칸의 제목 줄이 화면 위로 지나가 있으면 다시 보이게
      requestAnimationFrame(() => {
        const el = document.getElementById(closing[0])
        if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
      })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const toggle = (id: string) => {
    if (stack.current.includes(id) || open.has(id)) {
      const top = stack.current[stack.current.length - 1] === id
      stack.current = stack.current.filter((x) => x !== id)
      setOpen(without([id]))
      if (top && (window.history.state as HistoryMark)?.miraeFold === id) window.history.back()
      return
    }
    stack.current = [...stack.current, id]
    setOpen((s) => new Set(s).add(id))
    window.history.pushState({ ...(window.history.state ?? {}), miraeFold: id }, '')
  }
  return { open, toggle }
}

export default function CaseMedwastePage() {
  usePageMeta(
    '부채비율 6,925% 회사가 신용보증기금 뉴본펭귄(최대 10억)에 선정되기까지 | 미래 AI 랩 고객 사례',
    '의료폐기물 수거·운반 기업과 함께한 229일. 정책자금 두 번 거절 뒤 연구전담부서·특허 출원·벤처기업확인·직접 만든 운영 시스템으로 근거를 쌓아 신보 뉴본펭귄에 최종 선정됐습니다.',
    CASE_MEDWASTE_PATH,
  )
  const back = `${AX_START_PATH}#real-project-1`
  const { open, toggle } = useFolds()
  const [zoom, setZoomState] = useState<Zoom>(null)
  const openZoom = (z: Zoom) => {
    if (!z) return
    window.history.pushState({ ...(window.history.state ?? {}), miraeZoom: true }, '')
    setZoomState(z)
  }
  const closeZoom = () => {
    setZoomState(null)
    if ((window.history.state as HistoryMark)?.miraeZoom) window.history.back()
  }
  useEffect(() => {
    const onPop = () => {
      if (!(window.history.state as HistoryMark)?.miraeZoom) setZoomState(null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeZoom()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])
  // 양식 미리 보기 — 열 때 표시 칸(miraeForm)을 하나 쌓아, 뒤로 가면 미리 보기만 닫힌다
  const [formView, setFormView] = useState<{ doc: DocKey; page: number } | null>(null)
  const openDoc = (doc: DocKey, page: number) => {
    if (!(window.history.state as HistoryMark)?.miraeForm) window.history.pushState({ ...(window.history.state ?? {}), miraeForm: true }, '')
    setFormView({ doc, page })
  }
  const openForm = (n: number) => openDoc('form', n)
  const closeForm = () => {
    setFormView(null)
    if ((window.history.state as HistoryMark)?.miraeForm) window.history.back()
  }
  useEffect(() => {
    const onPop = () => {
      if (!(window.history.state as HistoryMark)?.miraeForm) setFormView(null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  // 노토산스 — 이 페이지에서만 불러온다
  useEffect(() => {
    if (document.getElementById('font-noto-sans-kr')) return
    const l = document.createElement('link')
    l.id = 'font-noto-sans-kr'
    l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;800;900&display=swap'
    document.head.appendChild(l)
  }, [])

  return (
    <div data-case-page className="min-h-screen bg-[#F7F4EF] text-[#171B20] [font-family:'Noto_Sans_KR','Apple_SD_Gothic_Neo','Malgun_Gothic',sans-serif] [word-break:keep-all]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0E12]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[860px] items-center justify-between gap-3 px-4 py-3">
          <Link to={back} className="flex items-center gap-1.5 text-[1.05rem] font-bold text-slate-300 transition-colors hover:text-white">
            <span aria-hidden>←</span> 실제 프로젝트로
          </Link>
          <HeaderAccount />
        </div>
      </header>

      {/* 글자 1.1배 — 머리띠와 본문만 */}
      <div className="[zoom:1.1]">
        {/* 머리 — 먹색 띠 + 골드 */}
        <section className="relative overflow-hidden bg-[#0B0E12] text-white">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D8A871]/15 blur-3xl" />
          <div className="relative mx-auto flex max-w-[780px] flex-col gap-3 px-4 pb-20 pt-10">
            <p className="flex items-center gap-2 text-[0.8rem] font-bold tracking-[0.08em] text-[#E6C396]">
              <span aria-hidden className="h-px w-6 bg-[#D8A871]" />
              MIRAE AI LAB · 고객 사례
            </p>
            <h1 className="break-keep text-[1.7rem] font-extrabold leading-[1.32] tracking-tight sm:text-[2.15rem]">
              부채비율 6,925% 회사가 신용보증기금 <TermHint tone="dark">뉴본펭귄</TermHint>(최대 10억)에 선정되기까지
            </h1>
            <p className="max-w-[60ch] break-keep text-[1rem] leading-relaxed text-slate-300">
              의료폐기물 수거·운반 기업과 4월 10일부터 11월 24일 보증 약정까지 함께한 {S.spanDays}일의 기록입니다.
            </p>
            <p data-case-byline className="flex items-center gap-2 text-[0.88rem] font-semibold text-slate-300">
              <img src={KIM_PHOTO} width={200} height={200} alt="김 팀장 프로필 사진" className="h-8 w-8 rounded-full object-cover ring-2 ring-[#D8A871]/60" />
              기록·정리 <span className="text-white">김 팀장</span> <span className="font-normal text-slate-400">· 미래AI랩</span>
            </p>
          </div>
        </section>

        <main className="mx-auto flex max-w-[780px] flex-col gap-5 px-4 pb-14">
          {/* 결론 */}
          <div data-case-answer className="relative z-10 -mt-10 flex flex-col gap-3.5 rounded-2xl bg-white px-5 pb-6 pt-8 shadow-[0_1px_2px_rgba(23,27,32,0.06),0_14px_34px_rgba(23,27,32,0.12)] sm:px-7 sm:pb-7 sm:pt-9">
            <p className="flex items-center gap-2.5 text-[1.24rem] font-extrabold leading-snug text-[#171B20]">
              <span aria-hidden className="grid h-[32px] w-[32px] shrink-0 place-items-center rounded-full bg-[#171B20] text-[1rem] text-[#E6C396]">
                ✓
              </span>
              <span>
                11월 19일, 신보 <TermHint tone="light">뉴본펭귄</TermHint>에 최종 선정됐습니다.
              </span>
            </p>
            <div data-case-analogy className="rounded-xl border border-[#EADBC4] bg-[#FBF6EE] px-4 py-3">
              <p className={`text-[0.84rem] font-bold ${BRONZE}`}>쉽게 말하면</p>
              <p className="mt-1 break-keep leading-relaxed text-[#171B20]">
                지역 대회에서 뛰던 평범한 선수가 <b>성장 잠재력을 인정받아 처음으로 국가대표 선발 명단에 이름을 올린 셈</b>입니다.
              </p>
              <p className="mt-2 break-keep leading-relaxed text-[#343B44]">
                이제 이 기업을 대표님 내외와 함께 국가대표 주전에 비유할 수 있는 <b className="text-[#171B20]">리틀펭귄·퍼스트펭귄</b> 기업으로 성장시키는 것이 저희의 다음 목표이며, 나아가 세계 무대에서 활약하는 <b className="text-[#171B20]">유니콘</b> 기업으로 성장시키는 것이 저희의 최종 목표입니다. <span aria-hidden>🐧</span>
              </p>
            </div>
            <p className="leading-[1.8] text-[#343B44]">
              업력 4년차, 2023·2024년 자본잠식, 작년 매출 5억대, 부채비율 6,925%. 봄에는 정책자금 두 곳에서 모두 거절됐습니다. 그 뒤 <b className="text-[#171B20]">연구개발전담부서, 특허 출원, 벤처기업확인, 직접 만든 운영 시스템</b>으로 기술 기업이라는 근거를 하나씩 쌓아, 신용보증기금 스타트업지점의 <b className="text-[#171B20]">뉴본펭귄(최대 10억원 프로그램)</b>에 선정됐습니다.
            </p>
            <div data-case-special className="rounded-xl bg-[#171B20] px-4 py-4 text-white sm:px-5">
              <p className="text-[0.86rem] font-bold text-[#E6C396]">이 사례가 특별한 이유</p>
              <ul className="mt-3 flex flex-col gap-4">
                {CASE_SPECIAL.map(([t, b]) => (
                  <li key={t} className="grid grid-cols-[22px_minmax(0,1fr)] items-start gap-2.5">
                    <span aria-hidden className="mt-[0.18em] grid h-[22px] w-[22px] place-items-center rounded-full bg-[#D8A871] text-[0.72rem] font-black text-[#171B20]">
                      ✓
                    </span>
                    {/* 소제목 한 줄 → 본문은 다음 줄부터 */}
                    <div className="min-w-0">
                      <p data-case-special-title className="break-keep font-bold leading-snug text-white">
                        {t}
                      </p>
                      <p className="mt-1.5 break-keep leading-relaxed text-slate-300">{b}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div data-case-guarantee className="rounded-xl bg-[#F7F4EF] px-4 py-3.5">
                <p className={`text-[0.88rem] font-bold ${BRONZE}`}>11월 24일 보증 약정</p>
                <ol className="mt-1.5 flex flex-col gap-1.5 text-[1rem] leading-snug text-[#171B20]">
                  {[
                    ['보증 비율 ', '100%', '일반 보증은 보통 90% 내외'],
                    ['보증료 ', '0.7%', '일반보다 0.5%p 낮음'],
                    ['1년마다 재평가', '', ''],
                  ].map(([a, b, c], i) => (
                    <li key={a} className="grid grid-cols-[1.4em_minmax(0,1fr)] gap-1">
                      <span aria-hidden className={`font-bold ${BRONZE}`}>
                        {CIRCLED[i]}
                      </span>
                      <span className="break-keep">
                        {a}
                        {b && <b>{b}</b>}
                        {c && <span className="text-[0.9rem] text-[#646E78]"> ({c})</span>}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="rounded-xl bg-[#F7F4EF] px-4 py-3.5 leading-relaxed">
                <span className={`block text-[0.88rem] font-bold ${BRONZE}`}>선정을 가른 것</span>
                재무제표가 아니라 <b>기술성·사업성 평가</b>였습니다. 결과는 기업마다 다릅니다.
              </p>
            </div>
          </div>

          {/* 출발점 · 근거 · 결과 */}
          <div data-case-status className="grid gap-2.5 sm:grid-cols-3">
            {STATUS.map(({ t, tag, items }) => (
              <div key={t} className={`${card} rounded-xl px-4 pb-4 pt-3.5`}>
                <p className={`inline-flex rounded-lg px-3 py-1 text-[1.06rem] font-extrabold leading-snug ${tag}`}>{t}</p>
                <ol className="mt-3 flex flex-col gap-2 text-[1.02rem] leading-snug text-[#343B44]">
                  {items.map((x, i) => (
                    <li key={x} className="grid grid-cols-[1.4em_minmax(0,1fr)] gap-1">
                      <span aria-hidden className={`font-bold ${BRONZE}`}>
                        {CIRCLED[i]}
                      </span>
                      <span className="break-keep">{x}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>

          {/* 3분 요약 — 늘 보인다 */}
          <section data-case-brief aria-labelledby="case-brief-h" className={`${card} overflow-hidden`}>
            <div className="flex items-center gap-2.5 bg-[#171B20] px-5 py-3.5 sm:px-6">
              <h2 id="case-brief-h" className="text-[1.16rem] font-extrabold text-white">
                3분 요약
              </h2>
              <span className="rounded-full bg-[#D8A871] px-2.5 py-px text-[0.76rem] font-bold text-[#171B20]">요약본</span>
            </div>
            <div className="flex flex-col gap-5 p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Num v="6,925%" label="선정 당시 부채비율" strong />
                <Num v="5억대" label="2025년 매출 · 업력 4년차" />
                <Num v="최대 10억" label="뉴본펭귄 한도 (딥테크형 20억)" strong />
                <Num v={`${S.spanDays}일`} label="첫 대화부터 보증 약정까지" />
                <Num v={`${S.chatTotal}건`} label={`단체 대화 (${S.chatDays}일)`} />
                <Num v={`${S.devCommits}건`} label={`운영 시스템 개발 기록, 그중 밤 ${S.devLate}건`} />
              </div>
              <SubHead>{S.spanDays}일의 여정 한눈에 보기</SubHead>
              <ol className="flex flex-col gap-5 sm:pl-2">
                {CASE_STEPS.map((s, i) => (
                  <li key={s.title} className="relative grid grid-cols-[30px_minmax(0,1fr)] items-start gap-3">
                    {s.done ? (
                      <span aria-hidden className="grid h-[30px] w-[30px] place-items-center rounded-full bg-[#D8A871] text-[0.95rem] font-extrabold text-[#171B20]">
                        ✓
                      </span>
                    ) : (
                      <Badge n={i + 1} size="sm" />
                    )}
                    {i < CASE_STEPS.length - 1 && <span aria-hidden className="absolute bottom-[-14px] left-[14.5px] top-[34px] w-px bg-[#E2D3BC]" />}
                    <div className="min-w-0 pt-0.5">
                      <p data-case-step-title className="break-keep font-bold leading-snug text-[#171B20]">
                        {s.title.replace(/\.$/, '')}
                      </p>
                      {s.body && <p className="mt-1 break-keep leading-relaxed text-[#4A535D]">{withTerms(s.body)}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* 선정 확인 자료 — 처음엔 접혀 있다. 따로 나온 선정서가 없어서, 일반 지점 보증과 다른 길이었다는 자료를 모았다 */}
          <details data-case-proof id="proof" open={open.has('proof')} className={`group ${card} scroll-mt-20 overflow-hidden`}>
            <summary
              onClick={(e) => {
                e.preventDefault()
                toggle('proof')
              }}
              className="flex cursor-pointer list-none items-center gap-3 bg-[#171B20] px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden"
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2.5">
                  <h2 id="case-proof-h" className="text-[1.16rem] font-extrabold text-white">
                    선정서는 따로 있나요?
                  </h2>
                  <span className="rounded-full bg-[#D8A871] px-2.5 py-px text-[0.76rem] font-bold text-[#171B20]">확인 자료</span>
                </span>
                <span className="mt-1 block break-keep text-[0.9rem] leading-snug text-slate-300">따로 발급된 선정서는 없습니다. 대신 확인할 수 있는 자료 4가지를 모았어요.</span>
              </span>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[#D8A871] px-3 py-1.5 text-[0.84rem] font-bold text-[#E6C396] group-open:bg-[#D8A871] group-open:text-[#171B20]">
                <span className="group-open:hidden">펼쳐 보기</span>
                <span className="hidden group-open:inline">접기</span>
                <span aria-hidden className="ml-1 inline-block transition-transform group-open:rotate-180">
                  ▾
                </span>
              </span>
            </summary>
            <div className="flex flex-col gap-5 p-5 sm:p-6">
              <p className="break-keep rounded-xl border border-[#EADBC4] bg-[#FBF6EE] px-4 py-3.5 leading-[1.75] text-[#343B44]">
                <b className="text-[#171B20]">따로 발급된 선정서는 없습니다.</b> 보증 내역에도 '뉴본펭귄'이라는 이름은 적혀 있지 않습니다. 그래서 일반 지점 보증과 다른 길이었다는 것을 확인할 수 있는 자료를 남아 있는 그대로 모았습니다.
              </p>
              <ol className="flex flex-col gap-6">
                <li className="flex flex-col gap-3">
                  <ProofHead n={0} title="IR 직후 신보 스타트업지점에서 온 서류 안내 메일" />
                  <p className="break-keep leading-relaxed text-[#4A535D]">
                    10월 16일(금) 10시 53분, IR 발표·시연을 마치고 10~15분 만에 보증심사 서류 안내 메일이 왔습니다. 첨부는 <b className="text-[#171B20]">혁신스타트업용 사업계획서 양식</b>, 채권·채무 현황, 자료제출 매뉴얼, 제출서류 안내 4종입니다. 메일은 이사님이 받아 김 팀장에게 전달해 주신 한 통입니다.
                  </p>
                  <ZoomFigure
                    src="/business/ax/case-medwaste-kodit-mail.webp"
                    w={890}
                    h={1088}
                    alt="신용보증기금 보증심사 서류 안내 메일과 첨부 4종(보낸 사람·받는 사람 이름과 연락처, 회사명, 지점 지역명 가림)"
                    caption="보낸 사람·받는 사람 이름과 연락처, 회사명, 지점 지역명은 가렸습니다"
                    onOpen={openZoom}
                  />
                </li>
                <li className="flex flex-col gap-3">
                  <ProofHead n={1} title="신보가 보낸 사업계획서 양식(혁신스타트업용)" />
                  <p className="break-keep leading-relaxed text-[#4A535D]">
                    일반 보증 신청 서류와는 다른 혁신스타트업용 양식입니다. 핵심기술, 기술개발 과정, 독창성, 매출 전망과 근거까지 쓰게 되어 있습니다. 저희가 채우기 전의 빈 양식을 1쪽부터 그대로 넘겨 볼 수 있습니다.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-case-form-open
                      onClick={() => openForm(1)}
                      className="min-h-11 rounded-full bg-[#171B20] px-5 text-[0.98rem] font-bold text-[#E6C396] ring-1 ring-[#D8A871]/50 transition hover:bg-[#2C3138]"
                    >
                      양식 미리 보기 · {DOCS.form.pages}쪽
                    </button>
                    <span className="text-[0.86rem] text-[#646E78]">미리 보기 전용이에요. 파일은 받을 수 없습니다</span>
                  </div>
                </li>
                <li className="flex flex-col gap-3">
                  <ProofHead n={2} title="처음 받은 양식과 실제 제출본의 머리말" />
                  <p className="break-keep leading-relaxed text-[#4A535D]">
                    처음에는 신보에서 착오로 다른 펭귄 프로그램용 양식을 잘못 보내 주셔서, 추정매출액·고용창출·소요자금 계획서 쪽 위에 <b className="text-[#171B20]">'리틀펭귄 / 퍼스트펭귄 / Pre-ICON 보증용'</b>이라고 적혀 있었습니다. 그 뒤 뉴본펭귄용 양식을 다시 보내 주셨고, 실제 제출한 사업계획서 26쪽 위에는 <b className="text-[#171B20]">'뉴본펭귄 보증용 (사업계획서 별첨)'</b>이라고 적혀 있습니다.
                  </p>
                  <div data-case-form-heads className="grid gap-3 sm:grid-cols-2">
                    <button type="button" onClick={() => openForm(DOCS.form.memo.page)} className="flex flex-col gap-1.5 rounded-xl bg-[#ECE6DC] p-2 text-left transition-shadow hover:shadow-md" aria-label="처음 받은 양식의 리틀펭귄 표시 쪽을 미리 보기로 열기">
                      <img src="/business/ax/case-medwaste-form-p16-head.webp" width={830} height={168} loading="lazy" alt="처음 받은 양식 머리말: 리틀펭귄 / 퍼스트펭귄 / Pre-ICON 보증용 (사업계획서 별첨)" className="block h-auto w-full rounded-lg bg-white" />
                      <span className="px-1 text-[0.86rem] text-[#646E78]">
                        처음 받은 양식(착오로 받은 양식) <span className={`font-semibold ${BRONZE}`}>· 눌러서 양식 보기</span>
                      </span>
                    </button>
                    <figure className="flex flex-col gap-1.5 rounded-xl bg-[#ECE6DC] p-2">
                      <img src="/business/ax/case-medwaste-final-p26-head.webp" width={830} height={168} loading="lazy" alt="실제 제출한 사업계획서 26쪽 머리말: 뉴본펭귄 보증용 (사업계획서 별첨)" className="block h-auto w-full rounded-lg bg-white" />
                      <figcaption className="px-1 text-[0.86rem] text-[#646E78]">실제 제출본 · 26쪽 (최종 제출본, 머리말만)</figcaption>
                    </figure>
                  </div>
                </li>
                <li className="flex flex-col gap-3">
                  <ProofHead n={3} title="선정 소식과 보증 약정" />
                  <p className="break-keep leading-relaxed text-[#4A535D]">
                    11월 19일 오전, 결재가 진행 중이고 지점장 최종 결재만 남아 있다는 소식을 들었고, 그날 오후 선정됐습니다. 11월 24일 보증 약정을 맺었고, 보증 비율 100%·보증료 0.7%로 일반 보증(보통 90% 내외)과 조건이 다릅니다.
                  </p>
                </li>
              </ol>
              <p className="text-[0.86rem] text-[#646E78]">자료는 이름·연락처·번호를 가린 것 말고는 손대지 않았습니다.</p>
            </div>
          </details>

          {/* 자세히 보기 — 구분선 */}
          <div className="mt-3 flex items-center gap-3">
            <span aria-hidden className="h-px flex-1 bg-[#D8C8AE]" />
            <h2 className="text-[1.12rem] font-extrabold text-[#171B20]">자세히 보기</h2>
            <span aria-hidden className="h-px flex-1 bg-[#D8C8AE]" />
          </div>
          <p className="-mt-3 text-center text-[0.88rem] text-[#646E78]">궁금한 칸을 눌러 펼쳐 보세요</p>

          <div className="flex flex-col gap-3.5">
            <Fold id="timeline" open={open.has('timeline')} onToggle={toggle} no={1} title="날짜별로 한 일" sub={`법인 설립부터 보증 약정까지, 주요 날짜 ${TL_COUNT}개`}>
              <ul className="flex flex-col gap-4">
                {CASE_TIMELINE.map((g) => (
                  <li key={g.m}>
                    <p className="mb-1.5 inline-flex rounded-md bg-[#171B20] px-2.5 py-0.5 text-[0.86rem] font-extrabold text-[#E6C396]">{g.m}</p>
                    <ul>
                      {g.rows.map((r) => (
                        <li
                          key={r.d + r.t}
                          data-case-tl
                          className={`grid grid-cols-[4.8em_minmax(0,1fr)] gap-3 border-b ${LINE} py-2.5 ${r.win ? 'rounded-lg border-transparent bg-[#FBF6EE] px-2 font-bold text-[#171B20]' : 'text-[#4A535D]'}`}
                        >
                          <span className="whitespace-nowrap font-bold tabular-nums text-[#171B20]">
                            {r.d}
                            {r.wd && <small className={`ml-1 text-[0.78rem] font-semibold ${r.wd === '토' || r.wd === '일' ? BRONZE : 'text-[#8A939D]'}`}>{r.wd}</small>}
                          </span>
                          <span className="break-keep">
                            {r.win && <span aria-hidden>🎉 </span>}
                            {withTerms(r.t)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </Fold>

            <Fold id="work" open={open.has('work')} onToggle={toggle} no={2} title="평일·주말, 낮·밤을 가리지 않았습니다" sub={`개발 기록 ${S.devCommits}건 · 밤 ${S.devLate}건 · 주말 ${S.devWeekend}건`}>
              <p className="leading-relaxed text-[#4A535D]">운영 시스템은 6월 30일부터 11월 10일까지 김 팀장이 직접 만들었습니다.</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Num v={`${S.devCommits}건`} label={`개발 기록 (${S.devDays}일)`} />
                <Num v={`${S.devLate}건`} label={`밤 10시~새벽 6시 개발 (${S.devLateDays}일)`} strong />
                <Num v={`${S.devWeekend}건`} label={`주말 개발 (${S.devWeekendDays}일)`} />
                <Num v="05:52" label="가장 늦은 기록 (8월 26일 새벽)" strong />
                <Num v={`${S.chatMine}건`} label="김 팀장이 보낸 메시지" />
                <Num v={`${S.chatDays}일`} label={`대화가 오간 날 (전체 ${S.chatTotal}건)`} />
              </div>
            </Fold>

            <Fold id="scenes" open={open.has('scenes')} onToggle={toggle} no={3} title={`그날의 대화 ${CASE_SCENES.length}장면`} sub="거절을 미리 예상한 날부터 약정 소식까지">
              <p className="text-[0.92rem] text-[#646E78]">노란 말풍선이 김 팀장, 흰 말풍선이 고객사(대표님·이사님)입니다.</p>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                {CASE_SCENES.map((s) => (
                  <article key={s.date} data-case-scene className="flex flex-col gap-3 rounded-xl bg-[#B2C7D9] p-3.5">
                    <header className="flex flex-col items-center gap-1 text-center">
                      <p className="rounded-full bg-black/15 px-3 py-0.5 text-[0.76rem] font-semibold text-white">
                        2026년 {s.date} ({s.wd})
                        {s.night && ' · 밤'}
                        {s.weekend && ' · 주말'}
                      </p>
                      <h3 className="text-[1rem] font-extrabold text-[#191919]">{s.title}</h3>
                    </header>
                    <div className="flex flex-col gap-2.5">
                      {s.msgs.map((m, i) => (
                        <Bubble key={m.hm + m.text.slice(0, 8)} m={m} first={i === 0 || s.msgs[i - 1].r !== m.r || s.msgs[i - 1].who !== m.who} />
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </Fold>

            <Fold id="kodit" open={open.has('kodit')} onToggle={toggle} no={4} title="신보 스타트업지점: 상담부터 IR까지" sub="사업계획서 33쪽, 그중 24쪽이 사업 추진계획">
              <ul className="flex flex-col gap-4">
                {CASE_KODIT.map((k) => (
                  <li key={k.d} className="grid grid-cols-[3.6em_minmax(0,1fr)] gap-3 text-[#4A535D]">
                    <span className="whitespace-nowrap pt-px font-extrabold tabular-nums text-[#171B20]">{k.d}</span>
                    <div className="min-w-0">
                      <p className="break-keep font-bold leading-snug text-[#171B20]">{k.t}</p>
                      {k.b && <p className="mt-1 break-keep leading-relaxed">{k.b}</p>}
                    </div>
                  </li>
                ))}
              </ul>
              <SubHead>사업계획서 33쪽, 그중 24쪽이 사업 추진계획</SubHead>
              <p className="leading-relaxed text-[#4A535D]">
                혁신스타트업용 사업계획서는 기업 현황 표를 채우는 신청서로 끝나지 않습니다. 핵심기술과 개발 과정, 독창성, 시장과 경쟁, 매출 전망, 연차별 R&amp;D 계획과 소요자금까지 씁니다.
              </p>
              <ul className="text-[0.94rem]">
                {CASE_PLAN.map(([p, t]) => (
                  <li key={p} className={`grid grid-cols-[5.4em_minmax(0,1fr)] gap-3 border-b ${LINE} py-2.5 text-[#4A535D]`}>
                    <span className={`whitespace-nowrap font-extrabold ${BRONZE}`}>{p}</span>
                    <span className="break-keep">{t}</span>
                  </li>
                ))}
              </ul>
              <div data-case-plan className="flex flex-col gap-2">
                <p className="text-[0.92rem] leading-relaxed text-[#4A535D]">
                  양식에 원래 있는 칸 이름과 안내문은 그대로 보이고, 저희가 쓴 내용과 회사·사람 이름, 번호, 금액은 흐리게 가렸습니다.
                </p>
                <ZoomFigure
                  src="/business/ax/case-medwaste-plan-grid.webp"
                  w={1412}
                  h={1390}
                  alt="신보에 낸 사업계획서 33쪽 한눈에 보기(양식 글자만 보이고 작성 내용은 흐림)"
                  caption="사업계획서 33쪽 한눈에 보기(작성 내용 흐림)"
                  onOpen={openZoom}
                />
              </div>
              <ZoomFigure
                src="/business/ax/case-medwaste-certs.webp"
                w={1848}
                h={872}
                alt="연구개발전담부서 인정서 · 특허 출원번호통지서 · 벤처기업확인서(번호·회사명·대표자·발명자 가림, 주소는 경기도까지만)"
                caption="연구개발전담부서 인정서 · 특허 출원번호통지서(아래 안내문만 흐림) · 벤처기업확인서. 번호·회사명·대표자·발명자는 가렸고, 주소는 경기도까지만 보이게 했습니다"
                onOpen={openZoom}
              />
            </Fold>

            <Fold id="system" open={open.has('system')} onToggle={toggle} no={5} title="직접 만든 운영 시스템(AX·플랫폼)" sub="사무 업무 하루 3~4시간 → 약 1시간">
              <p className="leading-relaxed text-[#4A535D]">심사에서 설명할 근거가 필요했고, 무엇보다 현장의 반복 업무가 많았습니다. 김 팀장이 설계부터 개발·검증까지 직접 맡았습니다.</p>
              <div data-case-motto className="rounded-xl bg-[#171B20] px-5 py-4 text-white">
                <p className="text-[0.82rem] font-bold text-[#E6C396]">이 시스템을 만든 이유</p>
                <p className="mt-1.5 break-keep text-[1.12rem] font-extrabold leading-snug">현장에서 한 번 입력한 정보가 회사의 다음 업무까지 이어지게.</p>
              </div>
              <SubHead>실제 화면</SubHead>
              <p className="leading-relaxed text-[#4A535D]">
                화면은 실제 운영 시스템 그대로이고, 숫자는 예시 데이터로 띄웠습니다. 회사·병원 이름과 금액, 로고는 흐리게 가렸습니다.
              </p>
              <div data-case-ops className="flex flex-col gap-4">
                <ZoomFigure
                  src="/business/ax/case-medwaste-ops-pc.webp"
                  w={2000}
                  h={1000}
                  alt="대표님·직원이 쓰는 운영 대시보드 — PC 화면과 휴대전화 화면을 나란히 보는 모습(이름·금액 가림)"
                  caption="대표님·직원이 쓰는 운영 화면. PC와 휴대전화 화면을 나란히 띄워, 한쪽에서 옮기면 다른 쪽도 따라갑니다"
                  onOpen={openZoom}
                />
                <div className="flex flex-col gap-4 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-center">
                  <div className="w-[13rem] max-w-full self-center sm:w-auto">
                    <ZoomFigure src="/business/ax/case-medwaste-ops-hospital.webp" w={880} h={2000} alt="병원 담당자가 보는 휴대전화 화면(병원 이름 가림)" caption="병원 담당자 화면" onOpen={openZoom} />
                  </div>
                  <div className="flex min-w-0 flex-col gap-2 rounded-xl bg-[#F7F4EF] px-4 py-4 sm:px-5">
                    <p className="break-keep font-extrabold text-[#171B20]">병원 담당자는 휴대전화로 봅니다</p>
                    <ul className="flex flex-col gap-1.5 text-[0.94rem] leading-relaxed text-[#4A535D]">
                      <li className="break-keep">· 다음 수거일을 지난 수거일과 수거 주기로 계산해 먼저 보여 줍니다</li>
                      <li className="break-keep">· 긴급수거·추가수거·자재 요청을 전화 대신 바로 보냅니다</li>
                      <li className="break-keep">· 수거 이력, 정산·청구, 증빙자료를 병원이 직접 찾아봅니다</li>
                      <li className="break-keep">· 병원에서 보낸 요청은 회사 PC 요청함에 바로 뜹니다</li>
                    </ul>
                  </div>
                </div>
              </div>
              <SubHead>업무가 이어지는 순서</SubHead>
              <ol className="flex flex-wrap items-center gap-1.5" aria-label="업무 흐름">
                {CASE_FLOW.map((f, i) => (
                  <li key={f} className="flex items-center gap-1.5">
                    <span className="rounded-lg border border-[#E7E1D8] bg-[#F7F4EF] px-2.5 py-1 text-[0.88rem] font-semibold">{f}</span>
                    {i < CASE_FLOW.length - 1 && (
                      <span aria-hidden className="text-[#C99257]">
                        →
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Num v="약 9.6만 줄" label="앱 코드 (파일 348개)" />
                <Num v="35 · 97" label="데이터 표 · 접근 정책" />
                <Num v="8,287" label="자동 점검 통과 (11월 10일)" />
              </div>
              <SubHead>사무 업무 시간</SubHead>
              <div data-case-time className="flex flex-col gap-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5">
                  <div className="rounded-xl bg-[#F7F4EF] px-4 py-3 text-center">
                    <p className="text-[0.84rem] font-bold text-[#646E78]">시스템 전</p>
                    <p className="mt-0.5 text-[1.3rem] font-extrabold tabular-nums text-[#646E78]">하루 3~4시간</p>
                  </div>
                  <span aria-hidden className="text-[1.4rem] font-black text-[#C99257]">
                    →
                  </span>
                  <div className="rounded-xl bg-[#171B20] px-4 py-3 text-center">
                    <p className="text-[0.84rem] font-bold text-slate-300">지금</p>
                    <p className="mt-0.5 text-[1.3rem] font-extrabold tabular-nums text-[#E6C396]">약 1시간</p>
                  </div>
                </div>
                <div className="rounded-xl border border-[#EADBC4] bg-[#FBF6EE] px-4 py-3.5">
                  <p className={`text-[0.84rem] font-bold ${BRONZE}`}>고객사가 직접 전한 말 · 10월 28일</p>
                  <p className="mt-1 break-keep leading-relaxed text-[#171B20]">
                    “제 사무업무는 하루에 약 3~4시간 걸리던 것이 지금 현재는 약 1시간 정도 걸린다고 하면 될 것 같고, 향후에 프로그램 고도화시키면 30분으로 줄어들 것 같아요.”
                  </p>
                </div>
              </div>
              <SubHead>만들 때 지킨 원칙</SubHead>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {CASE_RULES.map(([t, b]) => (
                  <li key={t} className={`rounded-xl border ${LINE} bg-white px-4 py-3`}>
                    <p className="flex items-start gap-2 font-extrabold text-[#171B20]">
                      <span aria-hidden className="mt-[0.2em] grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#171B20] text-[0.7rem] text-[#E6C396]">
                        ✓
                      </span>
                      <span className="break-keep">{t}</span>
                    </p>
                    <p className="mt-1 break-keep pl-7 text-[0.92rem] leading-relaxed text-[#4A535D]">{b}</p>
                  </li>
                ))}
              </ul>
            </Fold>

            <Fold id="made" open={open.has('made')} onToggle={toggle} no={6} title={`이 기간에 만든 자료 ${CASE_MADE.length}건`} sub="정관·등기 서류부터 사업계획서 최종본까지">
              <ul className="text-[0.94rem] sm:columns-2 sm:gap-6">
                {CASE_MADE.map(([d, t]) => (
                  <li key={d + t} className={`grid break-inside-avoid grid-cols-[4.8em_minmax(0,1fr)] gap-2 border-b ${LINE} py-2 text-[#4A535D]`}>
                    <span className="whitespace-nowrap font-bold tabular-nums text-[#171B20]">{d}</span>
                    <span className="break-keep">{t}</span>
                  </li>
                ))}
              </ul>
            </Fold>
          </div>

          {/* 마무리 — 최종 선정 */}
          <section data-case-final className="relative mt-4 flex flex-col gap-3 overflow-hidden rounded-2xl bg-[#0B0E12] p-5 text-white sm:p-6">
            <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-[#D8A871]/15 blur-3xl" />
            <p className="relative flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#D8A871] px-2.5 py-0.5 text-[0.86rem] font-black text-[#171B20]">
                <span aria-hidden>🎉 </span>최종 선정
              </span>
              <span className="text-[0.88rem] font-bold text-slate-300">2026년 11월 19일</span>
            </p>
            <p className="relative break-keep text-[1.32rem] font-black leading-snug">
              신용보증기금 뉴본펭귄 <span className="text-[#E6C396]">최대 10억원 프로그램</span>
            </p>
            <p className="relative break-keep leading-relaxed text-slate-300">
              11월 24일 보증 약정까지 마쳤습니다. 다음은 사업계획서에 쓴 R&amp;D를 그대로 이어서 개발하는 일입니다. 1년마다 재평가를 받고, 컨설팅과 개발을 한 팀이 계속 맡습니다.
            </p>
            <div className="relative mt-1 flex flex-wrap gap-2">
              <Link to="/business-diagnosis" className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-[#D8A871] px-4 font-black text-[#171B20] transition-colors hover:bg-[#E6C396]">
                3분 AX Fit 진단 받기 <span aria-hidden>→</span>
              </Link>
              <Link to={back} className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-white/10 px-4 font-bold text-white ring-1 ring-white/25 transition-colors hover:bg-white/20">
                실제 프로젝트 영상 보기
              </Link>
            </div>
          </section>
          <p className="px-1 text-center text-[0.82rem] text-[#8A939D]">심사 결과는 기업마다 다릅니다.</p>
        </main>
      </div>

      <LegalFooter />
      <KakaoFloat />

      {formView && <FormViewer key={formView.doc} doc={formView.doc} page={formView.page} onClose={closeForm} />}

      {/* 서류 크게 보기 */}
      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={zoom.alt} data-case-zoom-view className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3" onClick={closeZoom}>
          <img src={zoom.src} alt={zoom.alt} className="max-h-[90vh] max-w-[96vw] rounded-lg object-contain" />
          <button type="button" onClick={closeZoom} className="absolute right-3 top-3 min-h-11 rounded-full bg-white/15 px-4 font-bold text-white ring-1 ring-white/30 hover:bg-white/25">
            닫기 ✕
          </button>
        </div>
      )}
    </div>
  )
}
