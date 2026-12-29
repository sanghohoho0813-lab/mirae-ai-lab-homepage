// 1분 AX Fit — 단일 흐름 오케스트레이터.
// 화면: start → question(최대 12, 예비창업 7) → report → gate(상담 신청) → report(접수됨)
// 빠른 전환(단일선택 자동 진행), 답변은 localStorage 즉시 저장, 서버 동기화는 완료·제출 시점.
import { type MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import HeaderAccount from '../components/account/HeaderAccount'
import LegalFooter from '../components/LegalFooter'
import DiagnosisStart from '../components/diagnosis/DiagnosisStart'
import DiagnosisQuestion from '../components/diagnosis/DiagnosisQuestion'
import DiagnosisProgress from '../components/diagnosis/DiagnosisProgress'
import AxFitReportView from '../components/diagnosis/AxFitReport'
import LeadGate from '../components/diagnosis/LeadGate'
import SubmitDoneOverlay from '../components/diagnosis/SubmitDoneOverlay'
import { AX_FIT_INFO, getInlineFeedback, stageQuestions } from '../data/businessDiagnosisQuestions'
import { computeAxFit } from '../lib/businessDiagnosisEngine'
import { usePageMeta } from '../lib/pageMeta'
import { DIAGNOSIS_META } from '../data/routeMeta'
import { GROWTH_INTEREST_KEY, submitLead, syncSession, trackEvent } from '../lib/businessDiagnosisApi'
import { CONSULT_INTEREST_AREAS } from '../lib/consultApi'
import { captureUtmOnce, clearSession, loadSession, newSession, saveResultToHistory, saveSession } from '../lib/businessDiagnosisStorage'
import { AX_START_PATH, BUSINESS_CHOOSER_PATH, VENTURE_MVP_PATH } from '../lib/businessRoutes'
import { syncInterestFromUrl } from '../lib/interestTrack'
import { isPrerenderedView, useHydrated } from '../lib/prerendered'
import type { AxFitReport, DiagnosisSession, InlineFeedback, LeadFormData } from '../types/businessDiagnosis'

type Screen = 'start' | 'question' | 'report' | 'gate'
const AUTO_MS = 180 // 단일선택 자동 전환 (빠르게)
// 서버의 '너무 빠른 제출' 차단(2.5초)보다 조금 길게
const MIN_FORM_ELAPSED_MS = 2700

export default function BusinessDiagnosisPage() {
  const [session, setSession] = useState<DiagnosisSession>(() => loadSession() ?? newSession())
  const [screen, setScreen] = useState<Screen>('start')
  const [qIdx, setQIdx] = useState(0)
  const [feedback, setFeedback] = useState<InlineFeedback | null>(null)
  const [report, setReport] = useState<AxFitReport | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [consultationConsented, setConsultationConsented] = useState(false)
  // 제출 직후 한 번만 뜨는 접수 완료 알림
  const [submitDone, setSubmitDone] = useState(false)
  // 신청 폼을 한 번 열면 결과로 돌아가도 숨겨 둔 채 남겨, 다시 열 때 쓰던 내용이 그대로 있게 한다
  const [gateMounted, setGateMounted] = useState(false)
  const [hasSaved, setHasSaved] = useState<boolean>(() => {
    const s = loadSession()
    return Boolean(s && !s.completed && Object.keys(s.answers).length > 0)
  })

  // 최신 상태 미러 (자동전환 타이머 stale closure 방지)
  const sRef = useRef(session)
  const qRef = useRef(qIdx)
  const advancingRef = useRef(false)
  const autoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const homeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navigate = useNavigate()
  const [homeConfirm, setHomeConfirm] = useState(false)

  // 유입 트랙 — 주소의 ?interest= 를 우선 적용해 기억한다. "홈으로" 는 온 트랙으로 되돌려 보낸다.
  const [storedTrack] = useState(() => (typeof window === 'undefined' ? null : syncInterestFromUrl(window.location.search)))
  // 미리 그린 화면은 '처음 온 사람' 상태 — 기억해 둔 트랙 · 이어하기는 이어받은 뒤에 반영한다
  const hydrated = useHydrated()
  const track = hydrated ? storedTrack : null
  const backHref = track === 'venture-mvp' ? VENTURE_MVP_PATH : track === 'ax' ? AX_START_PATH : BUSINESS_CHOOSER_PATH

  // 결과 화면 폰 하단 고정 CTA — 결과가 길어(약 4천px) 상담 버튼이 맨 아래에만 있으면 읽는 동안 행동할 곳이 없다.
  // 첫 화면(등급)은 그대로 보여주고 조금 내린 뒤에 띄우며, 원래 CTA 카드가 보이면 숨긴다.
  const submitted = Boolean(session.leadId)
  const [reportScrolled, setReportScrolled] = useState(false)
  const [closingCtaInView, setClosingCtaInView] = useState(false)
  useEffect(() => {
    if (screen !== 'report' || submitted) return
    const onScroll = () => setReportScrolled(window.scrollY > 240)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const el = document.querySelector('[data-closing-cta]')
    const io =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => setClosingCtaInView(entries[0]?.isIntersecting ?? false), { rootMargin: '0px 0px -48px 0px' })
        : null
    if (el && io) io.observe(el)
    return () => {
      window.removeEventListener('scroll', onScroll)
      io?.disconnect()
      setReportScrolled(false)
      setClosingCtaInView(false)
    }
  }, [screen, submitted])

  // 진단 중 좌상단 로고 → 실수로 홈 이탈 방지: 첫 탭은 안내, 두 번째 탭에 이동.
  const handleBrandClick = (e: MouseEvent) => {
    if (screen === 'start') return
    e.preventDefault()
    if (homeConfirm) {
      navigate('/')
      return
    }
    setHomeConfirm(true)
    if (homeTimer.current) clearTimeout(homeTimer.current)
    homeTimer.current = setTimeout(() => setHomeConfirm(false), 3000)
  }

  usePageMeta(DIAGNOSIS_META.title, DIAGNOSIS_META.desc, DIAGNOSIS_META.path)
  useEffect(() => {
    if (!isPrerenderedView()) window.scrollTo(0, 0)
    captureUtmOnce()
    return () => {
      if (autoTimer.current) clearTimeout(autoTimer.current)
      if (homeTimer.current) clearTimeout(homeTimer.current)
    }
  }, [])

  // 저장된 진행 상태가 있으면 시작 화면 없이 바로 이어하기
  useEffect(() => {
    if (hasSaved) handleResume()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const persist = useCallback((next: DiagnosisSession) => {
    sRef.current = next
    setSession(next)
    saveSession(next)
  }, [])

  const setIdx = useCallback((i: number) => {
    qRef.current = i
    setQIdx(i)
  }, [])

  const visibleQs = useMemo(() => stageQuestions(1, session.answers), [session.answers])
  const current = visibleQs[qIdx]
  const percent = visibleQs.length ? Math.min(100, (qIdx / visibleQs.length) * 100) : 0

  // ── 시작/이어하기/다시하기 ──
  function enter(sess: DiagnosisSession, idx = 0) {
    persist({ ...sess, currentStage: 1, currentQuestionId: stageQuestions(1, sess.answers)[idx]?.id ?? null, stageStartedAt: { 1: sess.stageStartedAt[1] ?? Date.now() } })
    setIdx(idx)
    setFeedback(null)
    setReport(null)
    setScreen('question')
    window.scrollTo(0, 0)
  }

  function handleStart() {
    const fresh = newSession()
    fresh.utm = captureUtmOnce()
    // 유입 트랙을 세션 행(utm_content)에도 남긴다 — 실제 캠페인 값이 이미 있으면 덮지 않는다
    if (track && !fresh.utm.utmContent) fresh.utm = { ...fresh.utm, utmContent: `interest=${track}` }
    trackEvent(fresh.sessionId, 'diagnosis_started')
    void syncSession(fresh, { status: 'in_progress', currentStage: 1 })
    enter(fresh)
  }

  function handleResume() {
    const saved = loadSession()
    if (!saved || saved.completed) return handleStart()
    const qs = stageQuestions(1, saved.answers)
    const at = saved.currentQuestionId ? qs.findIndex((q) => q.id === saved.currentQuestionId) : 0
    // 문항이 늘어난 뒤 이어하는 경우 — 보던 질문보다 앞에 안 푼 질문이 있으면 거기부터 연다
    const firstEmpty = qs.findIndex((q) => saved.answers[q.id] === undefined)
    const idx = firstEmpty >= 0 && (at < 0 || firstEmpty < at) ? firstEmpty : at
    enter(saved, idx < 0 ? 0 : idx)
  }

  function handleRestart() {
    trackEvent(sRef.current.sessionId, 'diagnosis_restarted')
    clearSession()
    const fresh = newSession()
    persist(fresh)
    setIdx(0)
    setFeedback(null)
    setReport(null)
    setHasSaved(false)
    setConsultationConsented(false)
    setSubmitError(null)
    setGateMounted(false)
    setScreen('start')
    window.scrollTo(0, 0)
  }

  // ── 답변 저장 ──
  function handleSelect(value: string | string[]) {
    if (!current) return
    const s = sRef.current
    persist({ ...s, answers: { ...s.answers, [current.id]: value }, currentQuestionId: current.id })
    if (current.type === 'single') {
      if (autoTimer.current) clearTimeout(autoTimer.current)
      autoTimer.current = setTimeout(() => advance(), AUTO_MS)
    }
  }

  // 다음 질문 / 완료
  const advance = useCallback(() => {
    if (advancingRef.current) return
    advancingRef.current = true
    const s = sRef.current
    const qs = stageQuestions(1, s.answers)
    const cur = qs[qRef.current]
    const next = qs[qRef.current + 1]
    setFeedback(cur ? getInlineFeedback(cur.id, s.answers) : null)

    if (next) {
      setIdx(qRef.current + 1)
      persist({ ...s, currentQuestionId: next.id })
      setScreen('question')
      window.scrollTo(0, 0)
      setTimeout(() => (advancingRef.current = false), 60)
      return
    }

    // 완료 → 결과
    const dur = s.stageStartedAt[1] ? Math.round((Date.now() - (s.stageStartedAt[1] as number)) / 1000) : undefined
    const nextSession: DiagnosisSession = {
      ...s,
      completedStages: [1],
      stageDurations: dur ? { 1: dur } : s.stageDurations,
      completed: true,
      completedAt: new Date().toISOString(),
    }
    persist(nextSession)
    const rep = computeAxFit(nextSession.answers)
    setReport(rep)
    saveResultToHistory({
      sessionId: nextSession.sessionId,
      completedStage: 1,
      diagnosisDepth: 'comprehensive',
      answers: nextSession.answers,
      interests: nextSession.interests,
      foundAdvantages: [],
      snapshot: rep,
      leadId: nextSession.leadId,
    })
    setScreen('report')
    window.scrollTo(0, 0)
    trackEvent(s.sessionId, 'stage_completed', '1')
    void syncSession(nextSession, {
      status: 'completed',
      currentStage: 1,
      result: rep,
      stageMeta: { completedStage: 1, completedStages: [1], diagnosisDepth: 'comprehensive', stageDurations: nextSession.stageDurations },
    })
    setTimeout(() => (advancingRef.current = false), 60)
  }, [persist, setIdx])

  function handlePrev() {
    if (qRef.current > 0) {
      setIdx(qRef.current - 1)
      setFeedback(null)
      window.scrollTo(0, 0)
      return
    }
    setScreen('start')
  }

  // ── 폰 뒤로가기 ──
  // 이 페이지는 주소 하나에서 화면(시작·질문·결과·신청)만 바꾼다. 그대로 두면 뒤로가기 한 번에 진단 밖으로 나가
  // (예: 신청 폼에서 결과를 다시 보려다 이탈) 돌아와도 결과 대신 시작 화면이 뜬다.
  // 시작 화면이 아닐 땐 기록을 하나 쌓아 두고, 뒤로가기가 오면 진단 안에서 한 단계 되돌린다.
  //   질문 → 이전 질문(첫 질문이면 시작 화면) · 신청 폼 → 결과 · 접수 완료 알림 → 닫기 · 결과·시작 → 진단 밖으로
  const pagePathRef = useRef(typeof window === 'undefined' ? '' : window.location.pathname)
  const leavingRef = useRef(false)
  const isDiagEntry = () => Boolean((window.history.state as { miraeDiag?: boolean } | null)?.miraeDiag)
  const armBack = () => {
    if (!isDiagEntry()) window.history.pushState({ ...(window.history.state ?? {}), miraeDiag: true }, '')
  }
  useEffect(() => {
    if (screen !== 'start') armBack()
  }, [screen])
  // popstate 는 한 번만 붙이고, 그때그때 최신 화면 상태로 판단한다
  const onBackRef = useRef<() => void>(() => {})
  onBackRef.current = () => {
    if (screen === 'question') {
      if (qRef.current > 0) {
        handlePrev()
        armBack()
      } else {
        setScreen('start')
        window.scrollTo(0, 0)
      }
      return
    }
    if (screen === 'gate') {
      setScreen('report')
      window.scrollTo(0, 0)
      armBack()
      return
    }
    if (screen === 'report' && submitDone) {
      setSubmitDone(false)
      armBack()
      return
    }
    leavingRef.current = true
    window.history.back()
  }
  useEffect(() => {
    const onPop = () => {
      // 진단 밖으로 나가려고 우리가 부른 뒤로가기
      if (leavingRef.current) {
        leavingRef.current = false
        return
      }
      // 메뉴 같은 다른 창의 기록이 빠진 것 — 진단 기록은 그대로 남아 있다
      if (isDiagEntry()) return
      // 이미 다른 페이지로 나갔다
      if (window.location.pathname !== pagePathRef.current) return
      onBackRef.current()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // 함께 검토하고 싶은 분야 — 상담 신청 폼의 선택 항목(상담 이유는 진단 질문에서 이미 받는다).
  // interests 에 분야 이름으로 저장해 상담 메일에 그대로 전달한다. 하나라도 고르면 예전 단일 키도 같이 남겨 서버 플래그와 호환시킨다.
  const AREAS = CONSULT_INTEREST_AREAS as readonly string[]
  const growthInterests = session.interests.filter((k) => AREAS.includes(k))
  function setGrowthInterests(v: string[]) {
    const s = sRef.current
    const rest = s.interests.filter((k) => k !== GROWTH_INTEREST_KEY && !AREAS.includes(k))
    persist({ ...s, interests: v.length ? [...rest, ...v, GROWTH_INTEREST_KEY] : rest })
  }

  // 상담 신청 폼(게이트)으로 이동
  function openGate() {
    trackEvent(sRef.current.sessionId, 'lead_form_viewed')
    setSubmitError(null)
    setGateMounted(true)
    setScreen('gate')
    window.scrollTo(0, 0)
  }

  async function handleSubmitLead(input: LeadFormData & { privacyConsentVersion: string; honeypot?: string; formElapsedMs: number }) {
    if (!report || submitting) return
    setSubmitting(true)
    setSubmitError(null)
    // 서버는 폼을 연 지 2.5초 안에 온 제출을 봇으로 보고 거절한다. 자동완성으로 빨리 채운 사람이
    // "다시 제출해주세요" 에 막히지 않게, 모자란 시간만큼 '보내는 중' 으로 실제로 기다렸다가 보낸다.
    let form = input
    if (form.formElapsedMs > 0 && form.formElapsedMs < MIN_FORM_ELAPSED_MS) {
      await new Promise((r) => setTimeout(r, MIN_FORM_ELAPSED_MS - form.formElapsedMs))
      form = { ...form, formElapsedMs: MIN_FORM_ELAPSED_MS }
    }
    const s = sRef.current
    try {
      const { leadId } = await submitLead(s, form, report, {
        completedStage: 1,
        diagnosisDepth: 'comprehensive',
        stoppedAfterStage: false,
        nextStageInterest: false,
        stageDurations: s.stageDurations,
      })
      setConsultationConsented(form.consultationConsent)
      persist({ ...sRef.current, leadId, leadSubmittedAt: new Date().toISOString() })
      saveResultToHistory({
        sessionId: s.sessionId,
        completedStage: 1,
        diagnosisDepth: 'comprehensive',
        answers: s.answers,
        interests: s.interests,
        foundAdvantages: [],
        snapshot: report,
        leadId,
      })
      trackEvent(sRef.current.sessionId, 'result_unlocked', leadId)
      setScreen('report')
      window.scrollTo(0, 0)
      setSubmitDone(true)
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : '신청을 보내지 못했어요. 잠시 후 다시 눌러 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white text-slate-900 antialiased [word-break:keep-all]">
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#FBFAF7]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <BrandLogo to={backHref} onClick={handleBrandClick} tagline={AX_FIT_INFO.name} imgClassName="h-9 max-w-[150px] sm:h-10 sm:max-w-[180px]" />
            {homeConfirm && screen !== 'start' && (
              <span className="animate-fade-in whitespace-nowrap text-[0.7rem] font-bold leading-tight text-amber-600">
                한 번 더 누르면<br className="sm:hidden" /> 홈으로 이동
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {screen === 'start' && (
              <Link
                to={backHref}
                className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:inline"
              >
                홈으로
              </Link>
            )}
            {screen !== 'start' && (
              <button
                type="button"
                onClick={handleRestart}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C99257]"
              >
                처음부터
              </button>
            )}
            <HeaderAccount variant="business" />
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {screen === 'question' && current && (
          <DiagnosisProgress questionNumber={qIdx + 1} total={visibleQs.length} percent={percent} onBack={handlePrev} />
        )}
        {screen === 'start' && <DiagnosisStart hasSaved={hydrated && hasSaved} onStart={handleStart} onResume={handleResume} />}

        {screen === 'question' && current && (
          <>
            {qIdx === 0 && (
              <p className="animate-rise-in mx-auto mt-6 w-full max-w-[720px] px-5 text-sm font-bold text-[#94602F]">{AX_FIT_INFO.copy}</p>
            )}
            <DiagnosisQuestion
              question={current}
              value={session.answers[current.id]}
              feedback={feedback}
              onSelect={handleSelect}
              onNext={advance}
              onPrev={handlePrev}
              canPrev
            />
          </>
        )}

        {screen === 'report' && report && (
          <AxFitReportView
            report={report}
            submitted={submitted}
            consultationConsented={consultationConsented}
            onWantConsult={openGate}
            onRestart={handleRestart}
            onPrint={() => trackEvent(sRef.current.sessionId, 'report_printed', '1')}
          />
        )}

        {report && (screen === 'gate' || (gateMounted && !submitted && screen === 'report')) && (
          <div className={`mx-auto w-full max-w-[860px] px-5 pb-20 pt-6 ${screen === 'gate' ? '' : 'hidden'}`}>
            <button type="button" onClick={() => setScreen('report')} className="mb-1 inline-flex min-h-11 items-center text-sm font-semibold text-slate-500 hover:text-slate-900">
              ← 결과로 돌아가기
            </button>
            <LeadGate
              submitting={submitting}
              errorMessage={submitError}
              interests={growthInterests}
              onInterestsChange={setGrowthInterests}
              onSubmit={handleSubmitLead}
            />
          </div>
        )}
      </main>

      {screen === 'start' && <LegalFooter />}

      {screen === 'report' && report && !submitted && reportScrolled && !closingCtaInView && !submitDone && (
        <div
          data-report-sticky
          className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-100 bg-white/95 px-5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md sm:hidden print:hidden"
        >
          <button
            type="button"
            onClick={openGate}
            className="flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[#171B20] px-5 text-[1rem] font-black text-white shadow-sm transition-colors hover:bg-[#0B0E12]"
          >
            AX Fit 상담 신청하기 <span aria-hidden>→</span>
          </button>
        </div>
      )}

      <SubmitDoneOverlay open={submitDone} onClose={() => setSubmitDone(false)} consultationConsented={consultationConsented} />
    </div>
  )
}
