// 고객사 카카오톡 말씀 카드 — 가로 한 줄(AutoStrip)에 나란히 놓여 아주 천천히 왼쪽으로 흐른다(대표님 방향 2026-12-06).
// 카드: 뉴본펭귄 고객사 대화(날짜별 3장, 금색 테두리) + 다른 고객사 메시지 17장을 섞어서 20장. 내용은 data/clientStories.ts(받은 메시지 그대로).
import { KAKAO_THANKS, PENGUIN_CHAT, type ChatMsg } from '../../data/clientStories'
import LineIcon, { KakaoAvatar } from './LineIcon'

const KAKAO_BG = 'bg-[#B2C7DA]'

type Msg = ChatMsg & { noTime?: boolean }
type Slide = { id: string; note: string; icon: string; penguin?: boolean; friend?: boolean; msgs: Msg[] }

/** 카카오톡처럼 — 같은 사람이 같은 분에 이어 보낸 말은 마지막 말풍선에만 시각을 붙인다 */
function withTimes(msgs: Msg[]): Msg[] {
  return msgs.map((m, i) => {
    const n = msgs[i + 1]
    return { ...m, noTime: !!n && !!n.me === !!m.me && n.who === m.who && n.hm === m.hm }
  })
}
const PENGUIN: Slide[] = PENGUIN_CHAT.map((d, i) => ({
  id: `penguin-${i + 1}`,
  note: d.date,
  icon: '🚛',
  penguin: true,
  msgs: withTimes(d.msgs.map((m) => (m.me ? m : { ...m, who: `의료폐기물 기업 ${m.who}` }))),
}))
// 고객사 말씀 앞뒤로 김 팀장이 보낸 말(me)과 이어진 대화(after) — 카드는 늘 김 팀장 답장으로 끝난다(대표님 방향 2026-12-07)
const THANKS: Record<string, Slide> = Object.fromEntries(
  KAKAO_THANKS.map((k) => [
    k.id,
    {
      id: k.id,
      note: k.note,
      icon: k.icon,
      friend: k.friend,
      msgs: withTimes([
        ...(k.me ? [{ me: true, hm: k.me.hm, text: k.me.text }] : []),
        ...k.lines.map((l) => ({ who: k.who, hm: k.hm, text: l })),
        ...k.after.map((a) => (a.me ? { me: true, hm: a.hm, text: a.text, file: a.file } : { who: k.who, hm: a.hm, text: a.text })),
      ]),
    },
  ]),
)
// 같은 고객사가 이웃하지 않게 섞는다(뉴본펭귄 대화는 8.5 · 10.28 · 11.24 세 장을 사이사이에)
const ORDER = [
  'P0', 'crane-mainbiz', 'sign-grow', 'telecom-patent', 'special-mainbiz', 'mugwort-ax', 'distribution-registry', 'P1', 'sign-newyear', 'uniform',
  'special-articles', 'pre-founder-patent', 'telecom-venture', 'sign-patent', 'distribution', 'P2', 'pre-founder', 'sign-holiday', 'construction-extend', 'mugwort-done',
]
export const SLIDES: Slide[] = ORDER.map((id) => (id.startsWith('P') ? PENGUIN[Number(id.slice(1))] : THANKS[id])).filter(Boolean)

/** 17:02 → 오후 5:02 (카카오톡 표기) */
function ampm(hm: string) {
  const [h, m] = hm.split(':').map(Number)
  return `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')}`
}

function Time({ hm }: { hm: string }) {
  return <time className="shrink-0 pb-0.5 text-[0.74rem] leading-none text-[#3A4855]">{ampm(hm)}</time>
}

export function KakaoCard({ s, real }: { s: Slide; real: boolean }) {
  return (
    <>
      <figure
        {...(real ? { 'data-kakao-card': s.id } : {})}
        {...(s.penguin ? { 'data-penguin': '' } : {})}
        className={`flex w-full flex-col gap-2.5 rounded-[1.5rem] ${KAKAO_BG} px-3.5 pb-4 pt-3.5 sm:px-4 shadow-[0_10px_26px_rgba(23,27,32,0.16)] ${s.penguin ? 'ring-[2.5px] ring-[#D8A871]' : 'ring-1 ring-black/5'}`}>
        {s.penguin && (
          <p className="flex justify-center">
            <span className="glint inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-full bg-gradient-to-r from-[#E6C396] to-[#C99257] px-3 py-1 text-[0.78rem] font-black text-[#15110C] sm:text-[0.84rem]">
              <span className="whitespace-nowrap">
                <LineIcon name="award" className="mr-0.5 inline h-[1em] w-[1em] align-[-0.12em]" />신용보증기금 뉴본펭귄 최종 선정
              </span>
              <b data-penguin-max className="whitespace-nowrap rounded-md bg-[#15110C] px-1.5 py-px text-[0.76rem] font-black text-[#F1D3A6] sm:text-[0.8rem]">
                최대 10억
              </b>
            </span>
          </p>
        )}
        <p className="flex justify-center">
          <span className="rounded-full bg-[#5A6F82] px-3.5 py-1 text-[0.82rem] font-medium text-white sm:text-[0.86rem]">{s.note}</span>
        </p>
        <blockquote className="flex flex-col gap-1.5">
          {s.msgs.map((m, i) => {
            const prev = s.msgs[i - 1]
            if (m.me) {
              const firstMe = !prev || !prev.me
              return (
                <div key={i} data-chat-me className={`${firstMe && i > 0 ? 'mt-1' : ''} flex items-end justify-end gap-1.5`}>
                  {!m.noTime && <Time hm={m.hm} />}
                  {m.file ? (
                    <p className={`flex items-center gap-2.5 rounded-[18px] bg-white px-3 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.06)] ${firstMe ? 'rounded-tr-[5px]' : ''}`}>
                      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#3B82C4] text-white">
                        <LineIcon name="file" className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="text-[1rem] font-semibold text-[#191919]">{m.text}</span>
                    </p>
                  ) : (
                    <p className={`max-w-[15rem] whitespace-pre-line break-keep rounded-[18px] bg-[#FEE500] px-3.5 py-2.5 text-[1.03rem] leading-[1.55] text-[#191919] sm:text-[1.08rem] ${firstMe ? 'rounded-tr-[5px]' : ''}`}>{m.text}</p>
                  )}
                </div>
              )
            }
            const first = !prev || prev.me || prev.who !== m.who
            return (
              <div key={i} className={first && i > 0 ? 'mt-1' : ''}>
                {first && (
                  <p className="mb-1 flex items-center gap-1.5 break-keep text-[0.88rem] font-semibold text-[#253341]">
                    <KakaoAvatar />
                    {m.who}
                    {/* 반말로 주고받는 지인 회사 — '왜 반말하지?' 싶지 않게(대표님 방향 2026-12-08) */}
                    {s.friend && (
                      <span data-friend className="font-medium text-[#34465A]">
                        (지인 회사)
                      </span>
                    )}
                  </p>
                )}
                <div className="flex items-end gap-1.5">
                  <p
                    data-bubble
                    className={`whitespace-pre-line break-keep rounded-[18px] bg-white px-3.5 py-2.5 text-[1.03rem] leading-[1.55] text-[#191919] shadow-[0_1px_1px_rgba(0,0,0,0.06)] sm:text-[1.08rem] ${first ? 'rounded-tl-[5px]' : ''}`}
                  >
                    {m.text}
                  </p>
                  {!m.noTime && <Time hm={m.hm} />}
                </div>
              </div>
            )
          })}
        </blockquote>
      </figure>
    </>
  )
}
