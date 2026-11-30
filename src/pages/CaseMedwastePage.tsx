// 실제 프로젝트 1편 사례 기록 — /business-services/cases/medical-waste
// AX 페이지 '실제 프로젝트 1편' 결과 상자의 [자세히 보기]에서 온다.
// 모양: 미래AI랩 고객 안내서와 같은 한 장 문서(회청 바탕 · 흰 카드 · 주황 머리띠).
//  결론 → 출발점·근거·결과 세 칸 → 3분 요약(늘 보임) → '자세히 보기' 여섯 칸(눌러서 펼침) → 최종 선정 마무리.
// 내용은 data/caseMedwaste.ts — 회사·사람 이름, 연락처, 번호, 금액, 저장소 주소는 넣지 않는다. 내려받기 없음.
import type { ReactNode } from 'react'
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
  CASE_STATS as S,
  CASE_STEPS,
  CASE_TIMELINE,
  type ChatMsg,
} from '../data/caseMedwaste'
import { AX_START_PATH } from '../lib/businessRoutes'
import { usePageMeta } from '../lib/pageMeta'

const card = 'rounded-2xl border border-[#E2E6EB] bg-white'
const TL_COUNT = CASE_TIMELINE.reduce((n, g) => n + g.rows.length, 0)
const dot = "relative pl-[18px] before:absolute before:left-[2px] before:top-[0.72em] before:h-[7px] before:w-[7px] before:rounded-full before:bg-[#C4541B] before:content-['']"

function Num({ v, label, accent = false }: { v: string; label: string; accent?: boolean }) {
  return (
    <div className="rounded-xl bg-[#F1F3F6] px-3.5 py-3">
      <b className={`block text-[1.32rem] font-bold leading-tight tabular-nums ${accent ? 'text-[#9A3F12]' : 'text-[#1D2733]'}`}>{v}</b>
      <span className="mt-0.5 block break-keep text-[0.84rem] leading-snug text-[#4A5462]">{label}</span>
    </div>
  )
}

/** 자세히 보기 한 칸 — 눌러서 펼친다(기본은 접힘) */
function Fold({ no, title, sub, children, id }: { no: number; title: string; sub: string; children: ReactNode; id: string }) {
  return (
    <details id={id} data-case-fold className={`group ${card} scroll-mt-20 open:shadow-[0_8px_24px_rgba(20,30,45,0.06)]`}>
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-4 transition-colors hover:bg-[#FCF0E8]/60 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FCF0E8] text-[0.9rem] font-bold tabular-nums text-[#9A3F12] ring-1 ring-[#F1D2BF]">
          {no}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-keep text-[1.06rem] font-bold leading-snug text-[#1D2733]">{title}</span>
          <span className="mt-0.5 block break-keep text-[0.86rem] leading-snug text-[#727C89]">{sub}</span>
        </span>
        <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F1F3F6] px-3 py-1.5 text-[0.82rem] font-bold text-[#9A3F12]">
          <span className="group-open:hidden">자세히 보기</span>
          <span className="hidden group-open:inline">접기</span>
          <span aria-hidden className="ml-1 inline-block transition-transform group-open:rotate-180">▾</span>
        </span>
      </summary>
      <div className="flex flex-col gap-4 border-t border-[#E2E6EB] px-5 pb-6 pt-5 sm:px-6">{children}</div>
    </details>
  )
}

function Bubble({ m }: { m: ChatMsg }) {
  const me = m.r === 'me'
  return (
    <div className={`max-w-[94%] rounded-xl border px-3 py-2 text-[0.9rem] leading-relaxed ${me ? 'justify-self-end border-[#F1D2BF] bg-[#FCF0E8]' : 'justify-self-start border-[#E2E6EB] bg-white'}`}>
      <p className="text-[0.72rem] font-bold text-[#727C89]">{me ? '미래AI랩 컨설턴트' : '고객사'}</p>
      {m.file ? (
        <p className="mt-0.5 font-semibold text-[#1D2733]">
          <span aria-hidden>📎 </span>
          {m.text}
        </p>
      ) : (
        <p className="mt-0.5 whitespace-pre-line break-keep text-[#1D2733]">{m.text}</p>
      )}
      <p className="mt-1 text-right text-[0.72rem] tabular-nums text-[#727C89]">
        {m.hm}
        {m.cut && <span className="ml-1.5">일부 발췌</span>}
      </p>
    </div>
  )
}

export default function CaseMedwastePage() {
  usePageMeta(
    '부채비율 6,925% 회사가 신용보증기금 뉴본펭귄에 선정되기까지 | 미래 AI 랩 고객 사례',
    '의료폐기물 수거·운반 기업과 함께한 229일. 정책자금 두 번 거절 뒤 연구전담부서·특허 출원·벤처기업확인·직접 만든 운영 시스템으로 근거를 쌓아 신보 뉴본펭귄에 최종 선정됐습니다.',
    CASE_MEDWASTE_PATH,
  )
  const back = `${AX_START_PATH}#real-project-1`

  return (
    <div data-case-page className="min-h-screen bg-[#F1F3F6] text-[#1D2733] [word-break:keep-all]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-[780px] items-center justify-between gap-3 px-4 py-3">
          <Link to={back} className="flex items-center gap-1.5 text-[1.02rem] font-bold text-slate-300 transition-colors hover:text-white">
            <span aria-hidden>←</span> 실제 프로젝트로
          </Link>
          <HeaderAccount />
        </div>
      </header>

      {/* 머리 — 주황 띠 */}
      <section className="bg-[#C4541B] text-white">
        <div className="mx-auto flex max-w-[780px] flex-col gap-2.5 px-4 pb-10 pt-8">
          <p className="flex items-center gap-2 text-[0.8rem] font-bold tracking-[0.08em] opacity-90">
            <span aria-hidden className="inline-flex h-3.5 items-end gap-[2px]">
              <i className="block h-3.5 w-[3px] rounded-[1px] bg-white" />
              <i className="block h-2.5 w-[3px] rounded-[1px] bg-white/80" />
              <i className="block h-1.5 w-[3px] rounded-[1px] bg-white/60" />
            </span>
            MIRAE AI LAB · 고객 사례
          </p>
          <h1 className="break-keep text-[1.7rem] font-extrabold leading-[1.32] tracking-tight sm:text-[2.15rem]">부채비율 6,925% 회사가 신용보증기금 뉴본펭귄에 선정되기까지</h1>
          <p className="max-w-[62ch] break-keep text-[1rem] leading-relaxed text-white/90">
            의료폐기물 수거·운반 기업 한 곳과 2026년 4월 10일부터 11월 24일 보증 약정까지 함께한 {S.spanDays}일의 핵심만 정리했습니다. 회사 이름은 밝히지 않고 업종만 소개해요.
          </p>
          <p className="text-[0.82rem] text-white/80">실제 프로젝트 1편 · 미래AI랩 · 2026년 11월 기준</p>
        </div>
      </section>

      <main className="mx-auto flex max-w-[780px] flex-col gap-[18px] px-4 pb-14">
        {/* 결론 */}
        <div data-case-answer className="-mt-4 flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(20,30,45,0.06),0_8px_24px_rgba(20,30,45,0.06)] sm:p-6">
          <p className="flex items-center gap-2.5 text-[1.24rem] font-bold leading-snug text-[#9A3F12]">
            <span aria-hidden className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-[#C4541B] text-[1rem] text-white">
              ✓
            </span>
            11월 19일, 신보 뉴본펭귄에 최종 선정됐습니다.
          </p>
          <p className="text-[1rem] leading-[1.75] text-[#1D2733]">
            업력 4년차, 2023·2024년 자본잠식, 작년 매출 5억대, 부채비율 6,925%. 봄에는 정책자금 두 곳에서 모두 거절됐습니다. 그 뒤 <b>연구개발전담부서, 특허 출원, 벤처기업확인, 직접 만든 운영 시스템</b>으로 기술 기업이라는 근거를 하나씩 쌓아, 신용보증기금 스타트업지점의 <b>뉴본펭귄(최대 10억원 프로그램)</b>에 선정됐습니다.
          </p>
          <p className="rounded-xl bg-[#E8F3EC] px-4 py-2.5 text-[0.98rem] leading-relaxed">
            11월 24일 <b>보증 약정 체결</b>. 보증 비율 <b>100%</b>(일반 보증은 보통 90% 내외), 보증료 <b>0.7%</b>(일반보다 0.5%p 낮음), 1년마다 재평가입니다.
          </p>
          <p className="rounded-xl bg-[#FCF0E8] px-4 py-2.5 text-[0.95rem] leading-relaxed text-[#4A5462]">
            선정을 가른 것은 재무제표가 아니라 <b className="text-[#1D2733]">기술성·사업성 평가</b>였습니다. 결과는 기업마다 다르며, 실제 보증 금액은 공개하지 않습니다.
          </p>
        </div>

        {/* 출발점 · 근거 · 결과 */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          {[
            ['출발점', 'bg-[#9C6614]', '부채비율 6,925% · 업력 4년차 · 매출 5억대 · 자본잠식 막 해소 · 정책자금 2회 거절'],
            ['쌓은 근거', 'bg-[#C4541B]', '연구전담부서(4.20) · 특허 출원(6.4) · 운영 시스템(6.30~) · 벤처기업확인(8.5)'],
            ['결과', 'bg-[#2F7A55]', '뉴본펭귄 최종 선정(11.19) · 보증 약정(11.24) · 보증 100% · 보증료 0.7%'],
          ].map(([t, c, b]) => (
            <div key={t} className={`${card} rounded-xl px-3.5 py-3`}>
              <p className="flex items-center gap-2 text-[0.96rem] font-bold">
                <span aria-hidden className={`h-[9px] w-[9px] rounded-full ${c}`} />
                {t}
              </p>
              <p className="mt-1 break-keep text-[0.88rem] leading-relaxed text-[#4A5462]">{b}</p>
            </div>
          ))}
        </div>

        {/* 3분 요약 — 늘 보인다 */}
        <section data-case-brief aria-labelledby="case-brief-h" className="flex flex-col gap-4 rounded-2xl border border-[#F1D2BF] bg-[#FCF0E8] p-5 sm:p-6">
          <h2 id="case-brief-h" className="flex items-center gap-2.5 text-[1.18rem] font-bold">
            3분 요약
            <span className="rounded-full border border-[#F1D2BF] bg-white px-2.5 py-px text-[0.74rem] font-bold text-[#9A3F12]">요약본</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Num v="6,925%" label="선정 당시 부채비율" accent />
            <Num v="5억대" label="2025년 매출 · 업력 4년차" />
            <Num v="최대 10억" label="뉴본펭귄 한도 (딥테크형 20억)" accent />
            <Num v={`${S.spanDays}일`} label="첫 대화부터 보증 약정까지" />
            <Num v={`${S.chatTotal}건`} label={`단체 대화 (${S.chatDays}일)`} />
            <Num v={`${S.devCommits}건`} label={`운영 시스템 개발 기록, 그중 밤 ${S.devLate}건`} />
          </div>
          <h3 className="ml-1 text-[1rem] font-bold">
            <span className="text-[#C4541B]">1)</span> {S.spanDays}일을 일곱 걸음으로
          </h3>
          <ol className="ml-1 flex flex-col gap-3.5 sm:ml-4">
            {CASE_STEPS.map((s, i) => (
              <li key={s.title} className="relative grid grid-cols-[30px_minmax(0,1fr)] items-start gap-3">
                <span aria-hidden className={`grid h-[30px] w-[30px] place-items-center rounded-full text-[0.9rem] font-bold text-white ${s.done ? 'bg-[#2F7A55]' : 'bg-[#C4541B]'}`}>
                  {i + 1}
                </span>
                {i < CASE_STEPS.length - 1 && <span aria-hidden className="absolute bottom-[-12px] left-[14.5px] top-[34px] w-px bg-[#F1D2BF]" />}
                <p className="break-keep pt-0.5 leading-relaxed text-[#4A5462]">
                  <b className="text-[#1D2733]">{s.title}</b> {s.body}
                </p>
              </li>
            ))}
          </ol>
          <h3 className="ml-1 text-[1rem] font-bold">
            <span className="text-[#C4541B]">2)</span> 조기축구 선수가 국가대표 엔트리에
          </h3>
          <div className="grid gap-1.5 sm:ml-4" aria-label="펭귄 프로그램 단계 비유">
            <div className="mx-[12%] rounded-xl border border-[#E2E6EB] bg-white/70 px-4 py-2.5">
              <p className="text-[0.96rem] font-bold">베스트 11: 퍼스트펭귄 · 유니콘</p>
              <p className="text-[0.85rem] text-[#4A5462]">주전. 다음 목표</p>
            </div>
            <div className="mx-[5%] rounded-xl bg-[#C4541B] px-4 py-2.5 text-white">
              <p className="text-[0.96rem] font-bold">대표팀 엔트리 교체 명단: 뉴본펭귄</p>
              <p className="text-[0.85rem] text-white/90">11월 19일 최종 선정 · 최대 10억원 프로그램</p>
            </div>
            <p className="text-center text-[0.84rem] text-[#727C89]">↑ {S.spanDays}일</p>
            <div className="rounded-xl border border-[#E2E6EB] bg-white px-4 py-2.5">
              <p className="text-[0.96rem] font-bold">동네 조기축구</p>
              <p className="break-keep text-[0.85rem] text-[#4A5462]">부채비율 6,925% · 업력 4년차 · 매출 5억대 · 자본잠식 막 해소 · 정책자금 2회 거절</p>
            </div>
          </div>
        </section>

        <div className="mt-2 flex items-end justify-between gap-3 px-1">
          <h2 className="text-[1.1rem] font-bold">자세히 보기</h2>
          <p className="text-[0.84rem] text-[#727C89]">궁금한 칸을 눌러 펼쳐 보세요</p>
        </div>

        <Fold id="timeline" no={1} title="날짜별로 한 일" sub={`법인 설립부터 보증 약정까지, 주요 날짜 ${TL_COUNT}개`}>
          <ul className="flex flex-col">
            {CASE_TIMELINE.map((g) => (
              <li key={g.m}>
                <p className="pb-1 pt-3 text-[0.9rem] font-extrabold text-[#9A3F12] first:pt-0">{g.m}</p>
                <ul>
                  {g.rows.map((r) => (
                    <li
                      key={r.d + r.t}
                      data-case-tl
                      className={`grid grid-cols-[4.6em_minmax(0,1fr)] gap-2.5 border-b border-[#E2E6EB] py-2 text-[0.93rem] ${r.win ? 'rounded-md bg-[#E8F3EC] px-1.5 font-bold text-[#2F7A55]' : 'text-[#4A5462]'}`}
                    >
                      <span className="whitespace-nowrap font-bold tabular-nums text-[#1D2733]">
                        {r.d}
                        {r.wd && <small className={`ml-1 text-[0.75rem] font-medium ${r.wd === '토' || r.wd === '일' ? 'text-[#C4541B]' : 'text-[#727C89]'}`}>{r.wd}</small>}
                      </span>
                      <span className="break-keep">{r.t}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="text-[0.82rem] text-[#727C89]">주말은 요일을 주황으로 표시했습니다.</p>
        </Fold>

        <Fold id="work" no={2} title="평일·주말, 낮·밤을 가리지 않았습니다" sub={`개발 기록 ${S.devCommits}건 · 밤 ${S.devLate}건 · 주말 ${S.devWeekend}건`}>
          <p className="leading-relaxed text-[#4A5462]">
            운영 시스템은 {S.devPeriod}까지 컨설턴트가 직접 만들었습니다. 아래는 그 기간의 개발 저장 기록과 단체 대화방 기록을 센 숫자입니다.
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Num v={`${S.devCommits}건`} label={`개발 기록 (${S.devDays}일)`} />
            <Num v={`${S.devLate}건`} label={`밤 10시~새벽 6시 개발 기록 (${S.devLateDays}일)`} accent />
            <Num v={`${S.devWeekend}건`} label={`주말 개발 기록 (${S.devWeekendDays}일)`} />
            <Num v="05:52" label="가장 늦은 기록 (8월 26일 새벽)" accent />
            <Num v={`${S.chatMine}건`} label="컨설턴트가 보낸 메시지" />
            <Num v={`${S.chatDays}일`} label={`대화가 오간 날 (전체 ${S.chatTotal}건)`} />
          </div>
          <p className="text-[0.82rem] leading-relaxed text-[#727C89]">개발 기록은 AI 코딩 도구로 작업하며 남긴 저장 시각입니다.</p>
        </Fold>

        <Fold id="scenes" no={3} title={`대화로 남은 장면 ${CASE_SCENES.length}개`} sub="거절 예측부터 약정 소식까지, 단체 대화방 원문에서 짧게">
          <p className="text-[0.9rem] leading-relaxed text-[#727C89]">오른쪽 주황 말풍선이 미래AI랩, 왼쪽이 고객사입니다. 긴 메시지는 일부만 옮겼습니다.</p>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {CASE_SCENES.map((s) => (
              <article key={s.date} data-case-scene className="flex flex-col gap-2.5 rounded-xl border border-[#E2E6EB] bg-[#F1F3F6] p-3.5">
                <header>
                  <p className="text-[0.84rem] font-bold text-[#9A3F12]">
                    2026년 {s.date} ({s.wd})
                    {s.night && <span className="ml-1.5 rounded-full bg-[#C4541B] px-2 py-px text-[0.7rem] font-bold text-white">밤</span>}
                    {s.weekend && <span className="ml-1.5 rounded-full bg-[#FAF1E0] px-2 py-px text-[0.7rem] font-bold text-[#9C6614]">주말</span>}
                  </p>
                  <h3 className="mt-0.5 text-[0.98rem] font-bold">{s.title}</h3>
                </header>
                <div className="grid gap-2">
                  {s.msgs.map((m) => (
                    <Bubble key={m.hm + m.text.slice(0, 8)} m={m} />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Fold>

        <Fold id="kodit" no={4} title="신보 스타트업지점: 상담부터 IR까지" sub="사업계획서 33쪽, 그중 24쪽이 사업 추진계획">
          <ul className="flex flex-col gap-2.5">
            {CASE_KODIT.map((k) => (
              <li key={k.d} className={`${dot} text-[#4A5462]`}>
                <span className="mr-1 whitespace-nowrap font-bold tabular-nums text-[#9A3F12]">{k.d}</span>
                <b className="text-[#1D2733]">{k.t}.</b> {k.b}
              </li>
            ))}
          </ul>
          <h3 className="mt-1 text-[1rem] font-bold">사업계획서 33쪽, 그중 24쪽이 사업 추진계획</h3>
          <p className="leading-relaxed text-[#4A5462]">
            혁신스타트업용 사업계획서는 기업 현황 표를 채우는 신청서로 끝나지 않습니다. 핵심기술과 개발 과정, 독창성, 시장과 경쟁, 매출 전망, 연차별 R&amp;D 계획과 소요자금까지 씁니다. 일반 보증 신청과는 다른 문서입니다.
          </p>
          <ul className="text-[0.92rem]">
            {CASE_PLAN.map(([p, t]) => (
              <li key={p} className="grid grid-cols-[5.2em_minmax(0,1fr)] gap-2.5 border-b border-[#E2E6EB] py-2 text-[#4A5462]">
                <span className="whitespace-nowrap font-bold text-[#9A3F12]">{p}</span>
                <span className="break-keep">{t}</span>
              </li>
            ))}
          </ul>
          <figure className="flex flex-col gap-1.5">
            <div className="rounded-xl bg-[#ECEFF3] p-2">
              <img src="/business/ax/case-medwaste-docs.webp" width={1136} height={769} loading="lazy" alt="사업계획서 33쪽과 연구개발전담부서 인정서·특허 출원번호통지서·벤처기업확인서(모두 흐림 처리)" className="block h-auto w-full rounded-lg" />
            </div>
            <figcaption className="text-[0.82rem] text-[#727C89]">사업계획서 33쪽과 증빙 서류 3종. 내용은 지우고 흐리게 처리해 읽을 수 없습니다.</figcaption>
          </figure>
        </Fold>

        <Fold id="system" no={5} title="직접 만든 운영 시스템" sub="사무 업무 하루 3~4시간 → 약 1시간(고객사 답변)">
          <p className="leading-relaxed text-[#4A5462]">심사에서 설명할 근거가 필요했고, 무엇보다 현장의 반복 업무가 많았습니다. 컨설턴트가 AI 코딩 도구로 직접 설계·개발·검증했습니다.</p>
          <p className="border-l-[3px] border-[#C4541B] py-1 pl-3.5 text-[#1D2733]">
            현장에서 한 번 입력한 정보가 회사의 다음 업무까지 이어지게 만든다.
            <small className="mt-1 block text-[0.82rem] text-[#727C89]">시스템 안 「이 시스템을 만든 이유」 화면</small>
          </p>
          <ul className="flex flex-wrap gap-1.5" aria-label="업무 흐름">
            {CASE_FLOW.map((f) => (
              <li key={f} className="rounded-lg bg-[#F1F3F6] px-2.5 py-1 text-[0.86rem]">
                {f}
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Num v="약 9.6만 줄" label="앱 코드 (파일 348개)" />
            <Num v="35 · 97" label="데이터 표 · 접근 정책" />
            <Num v="8,287" label="자동 점검 통과 (11월 10일)" />
          </div>
          <p className="border-l-[3px] border-[#C4541B] py-1 pl-3.5 text-[#1D2733]">
            제 사무업무는 하루에 약 3~4시간 걸리던 것이 지금 현재는 약 1시간 정도 걸린다고 하면 될 것 같고, 향후에 프로그램 고도화시키면 30분으로 줄어들 것 같아요.
            <small className="mt-1 block text-[0.82rem] text-[#727C89]">고객사, 10월 28일 11:51 · 월정액 거래처 위주로 시험하던 때의 답변이며 시스템이 잰 값은 아닙니다</small>
          </p>
          <ul className="flex flex-col gap-2.5">
            {CASE_RULES.map(([t, b]) => (
              <li key={t} className={`${dot} text-[#4A5462]`}>
                <b className="text-[#1D2733]">{t}</b> {b}
              </li>
            ))}
          </ul>
        </Fold>

        <Fold id="made" no={6} title={`이 기간에 만든 자료 ${CASE_MADE.length}건`} sub="정관·등기 서류부터 사업계획서 최종본까지">
          <ul className="text-[0.9rem] sm:columns-2 sm:gap-6">
            {CASE_MADE.map(([d, t]) => (
              <li key={d + t} className="grid break-inside-avoid grid-cols-[4.6em_minmax(0,1fr)] gap-2 border-b border-[#E2E6EB] py-1.5 text-[#4A5462]">
                <span className="whitespace-nowrap font-bold tabular-nums text-[#1D2733]">{d}</span>
                <span className="break-keep">{t}</span>
              </li>
            ))}
          </ul>
        </Fold>

        {/* 마무리 — 최종 선정 */}
        <section data-case-final className="mt-2 flex flex-col gap-3 rounded-2xl bg-[#171B20] p-5 text-white sm:p-6">
          <p className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E8894F] px-2.5 py-0.5 text-[0.86rem] font-black text-[#171B20]">
              <span aria-hidden>🎉 </span>최종 선정
            </span>
            <span className="text-[0.86rem] font-bold text-slate-300">2026년 11월 19일</span>
          </p>
          <p className="break-keep text-[1.3rem] font-black leading-snug">
            신용보증기금 뉴본펭귄 <span className="text-[#E8B89A]">최대 10억원 프로그램</span>
          </p>
          <p className="break-keep leading-relaxed text-slate-300">
            11월 24일 보증 약정까지 마쳤습니다. 다음은 사업계획서에 쓴 R&amp;D를 그대로 이어서 개발하는 일입니다. 1년마다 재평가를 받고, 컨설팅과 개발을 한 팀이 계속 맡습니다.
          </p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Link to="/business-diagnosis" className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-[#E8894F] px-4 font-black text-[#171B20] transition-colors hover:bg-[#E8B89A]">
              3분 AX Fit 진단 받기 <span aria-hidden>→</span>
            </Link>
            <Link to={back} className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-white/10 px-4 font-bold text-white ring-1 ring-white/25 transition-colors hover:bg-white/20">
              실제 프로젝트 영상 보기
            </Link>
          </div>
        </section>
        <p className="px-1 text-center text-[0.8rem] leading-relaxed text-[#727C89]">
          회사·사람 이름, 연락처, 각종 번호와 금액은 싣지 않았습니다. 날짜와 시각은 원본 그대로입니다. 심사 결과는 기업마다 다르며 같은 결과를 약속하지 않습니다.
        </p>
      </main>

      <LegalFooter />
      <KakaoFloat />
    </div>
  )
}
