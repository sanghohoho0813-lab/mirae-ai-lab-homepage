// 고객사 이야기 — /business-services 두 상품 카드 아래.
// 처음 온 대표님이 "정책자금 하나만 하는 곳이 아니라, 9년 동안 인증·세무·노무·주총·특허까지 실제로 해 온 곳"이라는 걸
// 고객사와 나눈 실제 카카오톡 대화로 느끼게 한다. 순서: 머리말 → 어떤 일을 해 왔나(분야 9칸) → 이렇게 일해 왔습니다(3가지)
// → 뉴본펭귄 사례 띠 → 고객사 카드(처음 3개, 나머지는 '더 보기') → 전문가와 함께 관리하는 곳(가볍게) → 한 번에 안 된 일 → 상담.
// 데이터·표현 규칙은 data/clientStories.ts 머리말 참고(회사명·이름 가림, 금액 가림, 결과 미확인은 '결과 확인 중').
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CLIENT_STORIES,
  PARTNER_STORIES,
  PRE_CONSULT,
  STORY_STATS,
  STORY_TAGS,
  WORK_WAYS,
  type ClientStory,
  type StoryChat,
  type StoryTag,
} from '../../data/clientStories'

const KIM_PHOTO = '/assets/profile/ceo-avatar.webp'
const CASE_PATH = '/business-services/cases/medical-waste'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = true
/** 처음에 펼쳐 두는 카드 수 — 나머지는 '더 보기' */
const FIRST = 3
/** 뉴본펭귄 사례(별도 페이지)가 다룬 분야 — 분야별 고객사 수에 함께 센다 */
const PENGUIN_TAGS: StoryTag[] = ['정책자금', '인증', '특허 출원', 'AI 업무 도구', '정관·주총·등기']

const TAG_COUNT = STORY_TAGS.map(({ tag, hint }) => ({
  tag,
  hint,
  n:
    CLIENT_STORIES.filter((s) => s.tags.includes(tag)).length +
    PARTNER_STORIES.filter((s) => s.tags.includes(tag)).length +
    (PENGUIN_TAGS.includes(tag) ? 1 : 0),
}))

/** 카카오톡 프로필 — 김 팀장은 실제 사진, 고객사는 실제 얼굴 대신 그림 아이콘(직함별 색) */
function Avatar({ me, who, hidden }: { me: boolean; who?: string; hidden: boolean }) {
  if (hidden) return <span aria-hidden className="h-8 w-8 shrink-0" />
  if (me) return <img src={KIM_PHOTO} width={200} height={200} alt="" aria-hidden loading="lazy" className="h-8 w-8 shrink-0 rounded-[12px] object-cover ring-1 ring-black/5" />
  const bg = who === '대표' ? '#8FA9C2' : who === '이사' ? '#C7A497' : '#A7B79A'
  return (
    <svg aria-hidden viewBox="0 0 36 36" className="h-8 w-8 shrink-0 rounded-[12px]">
      <rect width="36" height="36" fill={bg} />
      <circle cx="18" cy="14" r="6.4" fill="#fff" fillOpacity="0.92" />
      <path d="M5.5 34c1.4-7.6 6.5-11.6 12.5-11.6S29.1 26.4 30.5 34z" fill="#fff" fillOpacity="0.92" />
    </svg>
  )
}

/** 카카오톡 대화 한 묶음 — 노란 말풍선 김 팀장(오른쪽), 흰 말풍선 고객사(왼쪽), 날짜 구분선 */
function ChatPanel({ chat, note, prefix = '고객사 ' }: { chat: StoryChat[]; note?: string; prefix?: string }) {
  return (
    <div data-story-chat className="rounded-2xl bg-[#BACEE0] p-3 sm:p-4">
      {note && <p className="mb-2 text-center text-[0.74rem] font-semibold text-[#3B4654]">{note}</p>}
      <div className="flex flex-col gap-1.5">
        {chat.map((m, i) => {
          if ('day' in m)
            return (
              <p key={i} className="my-1.5 flex justify-center">
                <span className="rounded-full bg-black/[0.12] px-3 py-0.5 text-[0.72rem] font-medium text-white">{m.day}</span>
              </p>
            )
          const me = m.r === 'me'
          const prev = chat[i - 1]
          const first = !prev || 'day' in prev || prev.r !== m.r || (prev.who ?? '') !== (m.who ?? '')
          return (
            <div key={i} className={`flex items-start gap-2 ${me ? 'flex-row-reverse' : ''}`}>
              <Avatar me={me} who={m.who} hidden={!first} />
              <div className={`flex min-w-0 flex-1 flex-col ${me ? 'items-end' : 'items-start'}`}>
                {first && <p className="mb-0.5 text-[0.72rem] font-semibold text-[#3B4654]">{me ? '김 팀장' : `${prefix}${m.who}님`}</p>}
                <div className={`flex max-w-[92%] items-end gap-1.5 ${me ? 'flex-row' : 'flex-row-reverse'}`}>
                  {m.hm && <span className="shrink-0 pb-0.5 text-[0.66rem] tabular-nums text-[#4E5968]">{m.hm}</span>}
                  <div
                    className={`rounded-[14px] px-3 py-2 text-[0.88rem] leading-relaxed text-[#191919] shadow-[0_1px_1px_rgba(0,0,0,0.06)] ${
                      me ? 'rounded-tr-[4px] bg-[#FEE500]' : 'rounded-tl-[4px] bg-white'
                    }`}
                  >
                    {m.fwd ? (
                      <p className="whitespace-pre-line break-keep border-l-2 border-[#C9D3DD] pl-2 text-[0.8rem] text-[#4E5968]">{m.text}</p>
                    ) : (
                      <p className="whitespace-pre-line break-keep">{m.text}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** 증빙 자리 — 파일이 오면 이미지, 없으면 '자료 준비 중' 빈칸 */
function ProofSlot({ label, src, w, h }: { label: string; src?: string; w?: number; h?: number }) {
  if (!src && !SHOW_PROOF_SLOTS) return null
  return (
    <figure data-proof-slot={src ? 'filled' : 'empty'} className="w-[6.6rem] shrink-0 sm:w-[7.2rem]">
      {src ? (
        <img src={src} width={w} height={h} alt={label} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-lg object-cover object-top ring-1 ring-black/10" />
      ) : (
        <div className="grid aspect-[3/4] w-full place-items-center rounded-lg border-2 border-dashed border-[#D9CBB5] bg-[#FBF7F0] px-2 text-center text-[0.72rem] font-semibold leading-snug text-[#8B5A2B]">
          자료
          <br />
          준비 중
        </div>
      )}
      <figcaption className="mt-1.5 break-keep text-[0.74rem] font-medium leading-snug text-[#4B5563]">{label}</figcaption>
    </figure>
  )
}

function StoryCard({ s, no }: { s: ClientStory; no: number }) {
  return (
    <article data-story-card={s.id} className="rounded-3xl border border-[#E7E1D8] bg-white p-4 shadow-sm shadow-[#171B20]/[0.04] sm:p-6 lg:p-7">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span aria-hidden className="text-[1.5rem] font-black leading-none tracking-tighter text-[#C99257]">{String(no).padStart(2, '0')}</span>
            <span className="rounded-full bg-[#171B20] px-2.5 py-1 text-[0.78rem] font-bold leading-none text-[#E6C396]">{s.industry}</span>
            <span className="text-[0.82rem] font-medium text-[#646E78]">
              {s.region ? `${s.region} · ` : ''}
              {s.since}
            </span>
          </p>
          <h3 className="mt-3 break-keep text-[1.18rem] font-black leading-[1.35] tracking-tight text-[#171B20] sm:text-[1.36rem]">{s.title}</h3>
          <p className="mt-2.5 break-keep text-[0.95rem] leading-relaxed text-[#4B5563] sm:text-[1rem]">{s.lead}</p>

          <p className="mt-4 text-[0.84rem] font-black text-[#8B5A2B]">함께한 일</p>
          <ol className="mt-1.5 divide-y divide-[#F0EBE3] border-y border-[#F0EBE3]">
            {s.steps.map((st, i) => (
              <li key={i} data-story-step={st.st} className="flex items-start gap-3 py-2">
                <span className="w-11 shrink-0 pt-px text-[0.8rem] font-bold tabular-nums text-[#8B5A2B]">{st.d}</span>
                <span className="min-w-0 flex-1 break-keep text-[0.9rem] leading-snug text-[#171B20]">
                  {st.t}
                  {st.st === 'ing' && <span className="ml-1.5 inline-block rounded-full bg-[#D47A4A]/15 px-2 py-0.5 align-[1px] text-[0.7rem] font-bold text-[#A84F26]">진행 중</span>}
                  {st.st === 'done' && st.result === '' && (
                    <span data-result-pending className="ml-1.5 inline-block rounded-full border border-dashed border-[#C9BBA5] px-2 py-0.5 align-[1px] text-[0.7rem] font-semibold text-[#8B7A63]">
                      결과 확인 중
                    </span>
                  )}
                  {st.result && <span className="ml-1.5 font-bold text-[#8B5A2B]">{st.result}</span>}
                </span>
              </li>
            ))}
          </ol>

          <p className="mt-3 flex flex-wrap gap-1.5">
            {s.tags.map((t) => (
              <span key={t} className="rounded-md bg-[#F3E3CC]/70 px-2 py-0.5 text-[0.74rem] font-bold text-[#7A4B1E]">
                {t}
              </span>
            ))}
          </p>
        </div>

        {/* 오른쪽: 실제 대화 + 증빙 자리 (페이지 바탕이 overflow-hidden 이라 sticky 는 쓰지 않는다) */}
        <div className="min-w-0 lg:self-start lg:pt-1">
          <ChatPanel chat={s.chat} note={s.chatNote} />
          {s.proofs.length > 0 && (SHOW_PROOF_SLOTS || s.proofs.some((p) => p.src)) && (
            <div className="mt-4">
              <p className="text-[0.84rem] font-black text-[#8B5A2B]">증빙 자료</p>
              <div className="mt-1.5 flex gap-2.5 overflow-x-auto pb-1">
                {s.proofs.map((p) => (
                  <ProofSlot key={p.label} {...p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default function ClientStories() {
  const [all, setAll] = useState(false)
  const shown = all ? CLIENT_STORIES : CLIENT_STORIES.slice(0, FIRST)
  const rest = CLIENT_STORIES.length - FIRST

  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8] bg-[#FBF8F3]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* 머리말 */}
        <p className="inline-flex items-center gap-2.5 text-[0.95rem] font-bold text-[#8B5A2B]">
          <span aria-hidden className="h-px w-8 bg-[#C99257]/70" />
          고객사 이야기
        </p>
        <h2 id="stories-title" className="mt-2 break-keep text-[1.6rem] font-black leading-[1.25] tracking-[-0.03em] text-[#0B0E12] sm:text-[2.3rem]">
          정책자금만 하는 곳이 아닙니다
        </h2>
        <p className="mt-3 max-w-3xl break-keep text-[1rem] leading-relaxed text-[#4B5563] sm:text-[1.08rem]">
          9년 동안 중소기업 대표님 곁에서 인증·세무·노무·주주총회·특허까지 함께 챙겨 왔습니다. 고객사와 실제로 나눈 카카오톡 대화로 보여드릴게요.
        </p>
        <p className="mt-2 text-[0.84rem] text-[#646E78]">
          {STORY_STATS.span} · 고객사 {STORY_STATS.companies}곳과 나눈 대화 {STORY_STATS.messages}에서 골랐습니다. 회사 이름과 개인정보는 가렸습니다.
        </p>

        {/* 어떤 일을 해 왔나 — 분야별 고객사 수 */}
        <ul data-tag-board className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {TAG_COUNT.map((c) => (
            <li key={c.tag} data-tag-tile={c.tag} className="rounded-2xl bg-white p-3.5 ring-1 ring-inset ring-[#E7E1D8] sm:p-4">
              <p className="flex items-baseline justify-between gap-2">
                <span className="break-keep text-[0.98rem] font-black leading-snug text-[#171B20]">{c.tag}</span>
                <span className="shrink-0 text-[0.86rem] font-black tabular-nums text-[#A84F26]">{c.n}곳</span>
              </p>
              <p className="mt-1 break-keep text-[0.76rem] leading-snug text-[#646E78]">{c.hint}</p>
            </li>
          ))}
        </ul>

        {/* 이렇게 일해 왔습니다 */}
        <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {WORK_WAYS.map((w, i) => (
            <div key={w.t} className="rounded-2xl border border-[#E7E1D8] bg-white/70 p-4 sm:p-5">
              <p className="text-[0.8rem] font-black tabular-nums text-[#C99257]">0{i + 1}</p>
              <p className="mt-1 break-keep text-[1.04rem] font-black leading-snug text-[#171B20]">{w.t}</p>
              <p className="mt-1.5 break-keep text-[0.9rem] leading-relaxed text-[#4B5563]">{w.d}</p>
            </div>
          ))}
        </div>

        {/* 뉴본펭귄 사례 — 여러 사례 가운데 하나로, 자세한 기록은 따로 */}
        <Link
          to={CASE_PATH}
          data-story-penguin
          className="group mt-8 flex flex-col gap-2 rounded-3xl bg-gradient-to-br from-[#12161B] via-[#1B2027] to-[#2C3138] p-5 text-white ring-1 ring-inset ring-[#E6C396]/20 transition hover:ring-[#E6C396]/60 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <span className="min-w-0">
            <span className="text-[0.8rem] font-bold text-[#E6C396]">가장 최근 사례 · 의료폐기물 수집·운반 기업</span>
            <span className="mt-1 block break-keep text-[1.12rem] font-black leading-snug sm:text-[1.25rem]">신용보증기금 뉴본펭귄 최종 선정 — 전 과정을 기록으로 남겼습니다</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[0.95rem] font-black text-[#E6C396]">
            사례 자세히 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </Link>

        {/* 고객사 카드 */}
        <div className="mt-5 flex flex-col gap-4 sm:gap-5">
          {shown.map((s, i) => (
            <StoryCard key={s.id} s={s} no={i + 1} />
          ))}
        </div>
        {!all && rest > 0 && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              data-story-more
              onClick={() => setAll(true)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#171B20]/15 bg-white px-6 text-[1rem] font-black text-[#171B20] shadow-sm transition hover:border-[#D47A4A]/60 hover:bg-[#FFFDF9]"
            >
              고객사 이야기 {rest}개 더 보기
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 8l5 5 5-5" />
              </svg>
            </button>
          </div>
        )}

        {/* 계약 전 상담 — 비즈니스 카카오톡으로 들어온 예비창업자 상담을 줄여 옮김 */}
        <article data-story-preconsult className="mt-10 rounded-3xl border border-[#E7E1D8] bg-white p-4 shadow-sm shadow-[#171B20]/[0.04] sm:p-6 lg:p-7">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="rounded-full bg-[#D47A4A] px-2.5 py-1 text-[0.78rem] font-black leading-none text-[#171B20]">계약 전 상담</span>
                <span className="text-[0.82rem] font-medium text-[#646E78]">{PRE_CONSULT.who} · 비즈니스 카카오톡</span>
              </p>
              <h3 className="mt-3 break-keep text-[1.18rem] font-black leading-[1.35] tracking-tight text-[#171B20] sm:text-[1.36rem]">{PRE_CONSULT.title}</h3>
              <p className="mt-2.5 break-keep text-[0.95rem] leading-relaxed text-[#4B5563] sm:text-[1rem]">{PRE_CONSULT.lead}</p>
              <p className="mt-4 text-[0.84rem] font-black text-[#8B5A2B]">계약 전에 알려 드린 것</p>
              <ul className="mt-1.5 divide-y divide-[#F0EBE3] border-y border-[#F0EBE3]">
                {PRE_CONSULT.points.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 py-2 text-[0.9rem] leading-snug text-[#171B20]">
                    <span aria-hidden className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D47A4A]" />
                    <span className="min-w-0 break-keep">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 lg:self-start lg:pt-1">
              <ChatPanel chat={PRE_CONSULT.chat} note={PRE_CONSULT.note} prefix="" />
            </div>
          </div>
        </article>

        {/* 전문가와 함께 관리하는 곳 — 가볍게 */}
        <div data-story-partners className="mt-10 rounded-3xl border border-[#E7E1D8] bg-white p-4 sm:p-6">
          <p className="break-keep text-[1.08rem] font-black text-[#171B20]">세무사·노무사와 한 팀으로</p>
          <p className="mt-1 break-keep text-[0.92rem] leading-relaxed text-[#4B5563]">
            장부·급여처럼 전문 자격이 필요한 일은 믿을 수 있는 세무법인·노무법인을 연결하고, 김 팀장이 그 사이에서 일정과 서류를 조율합니다.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {PARTNER_STORIES.map((p) => (
              <li key={p.industry} className="rounded-2xl bg-[#FAFAF8] p-4 ring-1 ring-inset ring-[#EFEAE2]">
                <p className="text-[0.8rem] font-bold text-[#8B5A2B]">{p.industry}</p>
                <p className="mt-1 break-keep text-[0.9rem] leading-relaxed text-[#343B44]">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* 한 번에 안 된 일도 있었습니다 — 가볍게, 넘어선 쪽으로 */}
        <div className="mt-5 rounded-2xl bg-[#F3E3CC]/45 px-4 py-4 sm:px-6">
          <p className="break-keep text-[0.98rem] font-black text-[#5A3A17]">모든 신청이 한 번에 된 것은 아닙니다</p>
          <p className="mt-1 break-keep text-[0.92rem] leading-relaxed text-[#5F4B32]">
            지역 예산이 바닥나 다음 달로 미뤄지거나, 첫 심사에서 보완 의견을 받은 적도 있습니다. 그럴 때마다 이유를 정리해 다음 신청을 다시 설계했고, 대표님들과의 인연은 지금도 이어지고 있습니다.
          </p>
        </div>

        {/* 상담 */}
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <p className="break-keep text-[1.15rem] font-black text-[#171B20] sm:text-[1.3rem]">대표님 회사 이야기도 들려주세요</p>
          <Link
            to="/business-diagnosis"
            data-story-cta
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#171B20] px-7 text-[1.05rem] font-black text-white transition-colors hover:bg-[#343B44]"
          >
            3분 진단 시작하기 <span aria-hidden className="text-[#E8B89A]">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
