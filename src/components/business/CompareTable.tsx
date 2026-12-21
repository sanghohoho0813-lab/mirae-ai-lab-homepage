// 보통의 컨설팅 회사 · 보통의 개발사 · 미래AI랩 비교표 — /business-services 첫 화면 바로 아래.
// 대표님 방향(2026-12-06): 컨설팅만 하는 곳도, 개발만 하는 곳도 아니라 둘을 한 팀이 처음부터 끝까지 한다는 점을 먼저 보여 준다.
// 2차(2026-12-06): 칸이 또렷한 깔끔한 표로 — 바깥 테두리 · 머리글 줄 바탕 · 칸 사이 세로줄. 왼쪽 항목 칸은 좁게(긴 설명은 작은 둘째 줄로).
// ⚠️ '유일 · 업계 최초 · 이런 곳은 없다' 같은 단정은 쓰지 않는다 — '보통의'와 맨 아래 한 줄(회사마다 다를 수 있음)로 일반적인 경우의 비교임을 밝힌다.
// 폰(390px)에서도 네 칸이 한 줄에 들어가게 머리글은 짧게, 표시는 ○ · △ · ✕ 그림 + 짧은 말.

import LineIcon from './LineIcon'

type Mark = 'o' | 'tri' | 'x'
const COLS = [
  { name: '보통의\n컨설팅 회사', key: 'consult' },
  { name: '보통의\n개발사', key: 'dev' },
  { name: '미래AI랩', key: 'us' },
] as const

const ROWS: { t: string; sub?: string; v: [Mark, Mark, Mark]; note?: [string, string, string] }[] = [
  { t: '정책자금 · 인증 · 세무 전략', v: ['o', 'x', 'o'] },
  { t: '시스템 · 서비스 직접 개발', v: ['x', 'o', 'o'], note: ['외주', '', ''] },
  { t: '회사 사정을 알고 하는 설계', sub: '재무 · 인증 · 자금까지 보고', v: ['tri', 'x', 'o'] },
  { t: '새로운 사업 만들기', v: ['x', 'tri', 'o'], note: ['', '만들기만', ''] },
  { t: '끝난 뒤에도 관리', sub: '사후관리 · 다음 자금', v: ['tri', 'x', 'o'] },
  { t: '처음부터 끝까지 한 곳에서', v: ['x', 'x', 'o'] },
]

const SR: Record<Mark, string> = { o: '함', tri: '일부만', x: '안 함' }

function MarkIcon({ m, us }: { m: Mark; us: boolean }) {
  if (m === 'o')
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden>
        <circle cx="12" cy="12" r="8.6" fill="none" stroke={us ? '#E6C396' : '#2F3A47'} strokeWidth="2.8" />
      </svg>
    )
  if (m === 'tri')
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden>
        <path d="M12 4.5 20.5 19h-17z" fill="none" stroke="#7D8792" strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
    )
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="#B4BAC2" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

const LINE = 'border-[#E4DDD2]'

export default function CompareTable() {
  return (
    <section id="compare" data-compare aria-labelledby="compare-title" className="border-t border-[#E7E1D8] bg-white py-14 sm:py-20">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <h2 id="compare-title" className="break-keep text-center text-[1.7rem] font-black leading-[1.3] tracking-tight text-[#171B20] sm:text-[2.4rem]">
          컨설팅 회사와도, 개발사와도 다릅니다
        </h2>
        <p className="mx-auto mt-3 max-w-2xl break-keep text-center text-[1.08rem] leading-relaxed text-[#4B5563] sm:text-[1.2rem]">
          컨설팅과 개발을 한 팀이 함께하니, 계획이 서류로 끝나지 않고 실제 결과가 됩니다.
        </p>
        {/* 첫 화면에 있던 세 알약 — 첫 화면은 핵심만 두고 여기로 내렸다(2026-12-21) */}
        <ul data-hero-points className="mt-5 flex flex-wrap justify-center gap-2.5">
          {[
            ['chart', '경영 컨설팅 9년'],
            ['code', '개발까지 직접'],
            ['route', '처음부터 끝까지'],
          ].map(([i, t]) => (
            <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF8F3] px-4 py-2 text-[1rem] font-semibold text-[#343B44] ring-1 ring-inset ring-[#E4DCCF] sm:text-[1.08rem]">
              <span aria-hidden className="text-[#8A6534]">
                <LineIcon name={i} className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.8} />
              </span>
              {t}
            </li>
          ))}
        </ul>

        <div className={`mt-8 overflow-x-auto rounded-2xl border ${LINE} shadow-[0_6px_24px_rgba(23,27,32,0.06)] sm:mt-10`}>
          <table data-compare-table className="w-full min-w-[21rem] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[40%] sm:w-[36%]" />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="bg-[#F4EFE7]">
                <th scope="col" className={`border-b ${LINE} px-3 py-3 text-[0.86rem] font-bold text-[#5B636D] sm:px-5 sm:text-[0.95rem]`}>
                  항목
                </th>
                {COLS.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    className={`whitespace-pre-line border-b border-l px-1 py-3 text-center align-middle text-[0.9rem] font-black leading-tight sm:py-4 sm:text-[1.06rem] ${
                      c.key === 'us' ? 'border-[#171B20] bg-[#171B20] text-[#E6C396]' : `${LINE} text-[#343B44]`
                    }`}
                  >
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => {
                const last = i === ROWS.length - 1
                return (
                  <tr key={r.t} className={i % 2 ? 'bg-[#FCFAF7]' : 'bg-white'}>
                    <th scope="row" className={`break-keep px-3 py-3.5 align-middle sm:px-5 sm:py-4 ${last ? '' : `border-b ${LINE}`}`}>
                      <span className="block text-[0.95rem] font-bold leading-snug text-[#171B20] sm:text-[1.08rem]">{r.t}</span>
                      {r.sub && <span className="mt-0.5 block text-[0.8rem] font-medium leading-snug text-[#5B636D] sm:text-[0.9rem]">{r.sub}</span>}
                    </th>
                    {r.v.map((m, j) => {
                      const us = j === 2
                      const note = r.note?.[j]
                      return (
                        <td
                          key={j}
                          data-mark={m}
                          className={`border-l px-1 py-3 text-center align-middle sm:py-4 ${us ? 'border-[#171B20] bg-[#171B20]' : LINE} ${last ? '' : us ? 'border-b border-b-white/10' : `border-b ${LINE}`}`}
                        >
                          <span className="inline-flex flex-col items-center gap-0.5">
                            <MarkIcon m={m} us={us} />
                            <span className="sr-only">{SR[m]}</span>
                            {note && <span className={`break-keep text-[0.76rem] font-semibold leading-tight sm:text-[0.86rem] ${us ? 'text-[#E6C396]' : 'text-[#5B636D]'}`}>{note}</span>}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 break-keep text-center text-[0.9rem] text-[#5B636D]">○ 함 · △ 일부만 · ✕ 안 함 — 일반적인 경우를 비교한 것으로, 회사마다 다를 수 있습니다.</p>
      </div>
    </section>
  )
}
