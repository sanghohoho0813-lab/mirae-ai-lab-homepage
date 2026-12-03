// 고객사 이야기 — /business-services 두 상품 카드 아래.
// 처음 온 대표님이 "정책자금 하나만 하는 곳이 아니라, 인증·세무·노무·주총·특허까지 실제로 해 온 곳"이라는 걸 느끼게 한다.
// 대표님 방향(2026-12-03): 말풍선 X · 회사별로 나누지 않고 분야별로 쭉 풀어 쓰기 · 고객사 수·기간 숫자 X · 글자 크게.
// 순서: 머리말 → 뉴본펭귄 사례 띠 → 하는 일 8가지(분야 · 한 줄 머리 · 실제로 해 드린 일 3문장)
//       → 실제 서류 자리 → 계약 전에도 솔직하게 · 한 번에 안 된 일 → 상담.
// 데이터·표현 규칙은 data/clientStories.ts 머리말 참고.
import { Link } from 'react-router-dom'
import { AREAS, HONEST, PROOFS } from '../../data/clientStories'

const CASE_PATH = '/business-services/cases/medical-waste'
/** 대표님이 실제 파일을 넣기 전까지 '자료 준비 중' 빈칸을 보여 준다. 메인에 합치기 전에 빈칸이 남아 있으면 false 로 숨긴다 */
const SHOW_PROOF_SLOTS = true

export default function ClientStories() {
  const proofs = SHOW_PROOF_SLOTS ? PROOFS : PROOFS.filter((p) => p.src)
  return (
    <section id="stories" data-client-stories aria-labelledby="stories-title" className="relative border-t border-[#E7E1D8] bg-[#FBF8F3]">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        {/* 머리말 */}
        <p className="inline-flex items-center gap-2.5 text-[1.05rem] font-bold text-[#8B5A2B]">
          <span aria-hidden className="h-px w-8 bg-[#C99257]/70" />
          이런 일을 해 왔습니다
        </p>
        <h2 id="stories-title" className="mt-2 break-keep text-[1.85rem] font-black leading-[1.22] tracking-[-0.03em] text-[#0B0E12] sm:text-[2.6rem]">
          정책자금만 하는 곳이 아닙니다
        </h2>
        <p className="mt-4 max-w-3xl break-keep text-[1.1rem] leading-relaxed text-[#3F4752] sm:text-[1.2rem]">
          9년 동안 중소기업 대표님 곁에서 인증·세무·노무·주주총회·특허까지 함께 챙겨 왔습니다. 실제로 해 드린 일만 분야별로 옮겼고, 회사 이름은 가렸습니다.
        </p>

        {/* 뉴본펭귄 사례 — 자세한 기록은 따로 */}
        <Link
          to={CASE_PATH}
          data-story-penguin
          className="group mt-8 flex flex-col gap-2 rounded-2xl bg-gradient-to-br from-[#12161B] via-[#1B2027] to-[#2C3138] px-5 py-5 text-white ring-1 ring-inset ring-[#E6C396]/20 transition hover:ring-[#E6C396]/60 sm:flex-row sm:items-center sm:justify-between sm:px-7"
        >
          <span className="min-w-0 break-keep">
            <span className="block text-[0.92rem] font-bold text-[#E6C396]">자세한 기록 하나</span>
            <span className="mt-0.5 block text-[1.15rem] font-black leading-snug sm:text-[1.3rem]">의료폐기물 수집·운반 기업, 신용보증기금 뉴본펭귄 최종 선정</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[1.05rem] font-black text-[#E6C396]">
            사례 보기 <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </Link>

        {/* 하는 일 8가지 — 분야별로 쭉 */}
        <ol data-tag-board className="mt-8 divide-y divide-[#EFE7DB] overflow-hidden rounded-3xl border border-[#E7E1D8] bg-white">
          {AREAS.map((a, i) => (
            <li key={a.tag} data-tag-tile={a.tag} className="grid gap-3 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
              <div className="min-w-0">
                <p className="flex items-baseline gap-2.5">
                  <span aria-hidden className="text-[1.05rem] font-black tabular-nums text-[#C99257]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="break-keep text-[1.4rem] font-black leading-snug tracking-tight text-[#171B20] sm:text-[1.55rem]">{a.tag}</span>
                </p>
                <p className="mt-1 break-keep pl-[2.1rem] text-[1.05rem] font-bold text-[#A84F26] sm:text-[1.1rem]">{a.lead}</p>
              </div>
              <ul className="flex flex-col gap-3 lg:pt-1">
                {a.items.map((t) => (
                  <li key={t} className="flex items-start gap-3 break-keep text-[1.1rem] leading-relaxed text-[#2F3640] sm:text-[1.15rem]">
                    <span aria-hidden className="mt-[0.2em] grid h-[1.3em] w-[1.3em] shrink-0 place-items-center rounded-full bg-[#F3E3CC] text-[0.78em] font-black text-[#8B5A2B]">
                      ✓
                    </span>
                    <span className="min-w-0">{t}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        {/* 실제 서류 자리 */}
        {proofs.length > 0 && (
          <div data-story-proofs className="mt-10">
            <p className="text-[1.3rem] font-black text-[#171B20] sm:text-[1.45rem]">실제 서류</p>
            <p className="mt-1 text-[1rem] text-[#646E78]">회사 이름은 가리고 올립니다.</p>
            <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
              {proofs.map((p) => (
                <li key={p.label} data-proof-slot={p.src ? 'filled' : 'empty'}>
                  {p.src ? (
                    <img src={p.src} width={p.w} height={p.h} alt={p.label} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-lg object-cover object-top ring-1 ring-black/10" />
                  ) : (
                    <div className="grid aspect-[3/4] w-full place-items-center rounded-lg border-2 border-dashed border-[#D9CBB5] bg-white px-2 text-center text-[0.86rem] font-semibold leading-snug text-[#8B5A2B]">
                      자료
                      <br />
                      준비 중
                    </div>
                  )}
                  <p className="mt-2 break-keep text-[0.95rem] font-semibold leading-snug text-[#343B44]">{p.label}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 계약 전에도 솔직하게 · 한 번에 안 된 일 */}
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {HONEST.map((h, i) => (
            <div key={h.title} data-story-honest className={`rounded-2xl p-5 sm:p-6 ${i === 0 ? 'border border-[#E7E1D8] bg-white' : 'bg-[#F3E3CC]/45'}`}>
              <p className={`text-[1.2rem] font-black ${i === 0 ? 'text-[#171B20]' : 'text-[#5A3A17]'}`}>{h.title}</p>
              <p className={`mt-2 break-keep text-[1.04rem] leading-relaxed ${i === 0 ? 'text-[#3F4752]' : 'text-[#5F4B32]'}`}>{h.body}</p>
            </div>
          ))}
        </div>

        {/* 상담 */}
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <p className="break-keep text-[1.3rem] font-black text-[#171B20] sm:text-[1.5rem]">대표님 회사 이야기도 들려주세요</p>
          <Link
            to="/business-diagnosis"
            data-story-cta
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl bg-[#171B20] px-8 text-[1.12rem] font-black text-white transition-colors hover:bg-[#343B44]"
          >
            3분 진단 시작하기 <span aria-hidden className="text-[#E8B89A]">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
