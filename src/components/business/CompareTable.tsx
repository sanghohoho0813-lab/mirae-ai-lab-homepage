// 보통의 컨설팅 회사 · 보통의 개발사 · 미래AI랩 비교표 — /business-services 첫 화면 바로 아래.
// 대표님 방향(2026-12-06): 컨설팅만 하는 곳도, 개발만 하는 곳도 아니라 둘을 한 팀이 처음부터 끝까지 한다는 점을 먼저 보여 준다.
// ⚠️ '유일 · 업계 최초 · 이런 곳은 없다' 같은 단정은 쓰지 않는다 — '보통의'와 맨 아래 한 줄(회사마다 다를 수 있음)로 일반적인 경우의 비교임을 밝힌다.
// 폰(390px)에서도 네 칸이 한 줄에 들어가게 머리글은 짧게, 표시는 ○ · △ · ✕ 그림 + 짧은 말.

type Mark = 'o' | 'tri' | 'x'
const COLS = [
  { name: '보통의\n컨설팅 회사', key: 'consult' },
  { name: '보통의\n개발사', key: 'dev' },
  { name: '미래AI랩', key: 'us' },
] as const

const ROWS: { t: string; v: [Mark, Mark, Mark]; note?: [string, string, string] }[] = [
  { t: '정책자금 · 인증 · 세무 전략', v: ['o', 'x', 'o'] },
  { t: '시스템 · 서비스 직접 개발', v: ['x', 'o', 'o'], note: ['외주', '', ''] },
  { t: '회사 사정(재무 · 인증 · 자금)을 알고 하는 설계', v: ['tri', 'x', 'o'] },
  { t: '새로운 사업 만들기', v: ['x', 'tri', 'o'], note: ['', '만들기만', '벤처기업확인까지'] },
  { t: '끝난 뒤에도 관리(사후관리 · 다음 자금)', v: ['tri', 'x', 'o'] },
  { t: '처음부터 끝까지 한 곳에서', v: ['x', 'x', 'o'] },
]

const SR: Record<Mark, string> = { o: '함', tri: '일부만', x: '안 함' }

function MarkIcon({ m, us }: { m: Mark; us: boolean }) {
  if (m === 'o')
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden>
        <circle cx="12" cy="12" r="9" fill="none" stroke={us ? '#E6C396' : '#3B4654'} strokeWidth="2.6" />
      </svg>
    )
  if (m === 'tri')
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden>
        <path d="M12 4.5 20.5 19h-17z" fill="none" stroke="#8A939D" strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
    )
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" stroke="#B4BAC2" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export default function CompareTable() {
  return (
    <section id="compare" data-compare aria-labelledby="compare-title" className="border-t border-[#E7E1D8] bg-white py-14 sm:py-20">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <h2 id="compare-title" className="break-keep text-center text-[1.7rem] font-black leading-[1.3] tracking-tight text-[#171B20] sm:text-[2.4rem]">
          컨설팅 회사와도, 개발사와도 다릅니다
        </h2>
        <p className="mx-auto mt-3 max-w-2xl break-keep text-center text-[1.08rem] leading-relaxed text-[#4B5563] sm:text-[1.2rem]">
          컨설팅과 개발을 한 팀이 함께하니, 계획이 서류로 끝나지 않고 실제 결과가 됩니다.
        </p>

        <div className="mt-8 overflow-x-auto sm:mt-10">
          <table data-compare-table className="w-full min-w-[22rem] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th scope="col" className="w-[40%] pb-3 sm:w-[46%]">
                  <span className="sr-only">항목</span>
                </th>
                {COLS.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    className={`whitespace-pre-line px-1 pb-3 pt-4 text-center align-bottom text-[0.92rem] font-black leading-tight sm:text-[1.08rem] ${
                      c.key === 'us' ? 'rounded-t-2xl bg-[#171B20] text-[#E6C396]' : 'text-[#5B636D]'
                    }`}
                  >
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r.t}>
                  <th scope="row" className={`break-keep py-3.5 pr-2 text-[0.98rem] font-bold leading-snug text-[#171B20] sm:py-4 sm:text-[1.12rem] ${i ? 'border-t border-[#EFE7DB]' : ''}`}>
                    {r.t}
                  </th>
                  {r.v.map((m, j) => {
                    const us = j === 2
                    const note = r.note?.[j]
                    return (
                      <td
                        key={j}
                        data-mark={m}
                        className={`px-1 py-3 text-center align-middle sm:py-4 ${us ? 'bg-[#171B20]' : ''} ${i && !us ? 'border-t border-[#EFE7DB]' : ''} ${us && i ? 'border-t border-white/10' : ''} ${
                          us && i === ROWS.length - 1 ? 'rounded-b-2xl' : ''
                        }`}
                      >
                        <span className="inline-flex flex-col items-center gap-0.5">
                          <MarkIcon m={m} us={us} />
                          <span className="sr-only">{SR[m]}</span>
                          {note && <span className={`break-keep text-[0.74rem] font-semibold leading-tight sm:text-[0.84rem] ${us ? 'text-[#E6C396]' : 'text-[#6B7280]'}`}>{note}</span>}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-[0.9rem] text-[#5B636D]">○ 함 · △ 일부만 · ✕ 안 함 — 일반적인 경우를 비교한 것으로, 회사마다 다를 수 있습니다.</p>
      </div>
    </section>
  )
}
