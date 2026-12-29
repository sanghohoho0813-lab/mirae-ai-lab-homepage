// 사이트 공통 "상담 신청 / 문의" 모달 — 어디서 열든 담긴 상품·선택 항목(contextRows)을
// 함께 실어 /api/consult(→ 관리자 지메일 + consult_leads)로 보냅니다. 카드결제 준비 중 상담 우회 CTA 공용.
// programSelect(핵심 프로그램 신청) 모드는 3단계 위저드로, 그 외(상세·장바구니 등)는 기존 단일 화면으로 렌더합니다.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { submitConsult, CONSULT_COMPANY_FIELDS, CONSULT_METHODS, type ConsultContextRow, type ConsultTopicGroup } from '../lib/consultApi'
import InterestPicker from './consult/InterestPicker'
import { INTEREST_LABEL, loadInterest } from '../lib/interestTrack'
import { cleanContact, contactProblem } from '../lib/contact'
import { smallImage } from '../lib/smallImage'
import { consultLinks } from '../config/businessInfo'
import {
  PROGRAM_CHOICES,
  BUILD_LEVEL_CHOICES,
  FUNDING_GOAL_OPTIONS,
  FUNDING_TIMING_OPTIONS,
  ARREARS_OPTIONS,
  PRIOR_FUNDING_OPTIONS,
  BIZ_FORM_OPTIONS,
  AX_FORM,
} from '../data/corePrograms'

const AX_PROGRAM_NAME = 'AX 사업화·자금조달 프로그램'

const CONTACT_EMAIL = 'sanghohoho0813@gmail.com'

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-800'

// ⚠️ 기본값을 인라인 []/{} 로 두면 렌더마다 새 참조가 되어, 아래 "열릴 때 초기화" effect 가
//    매 입력마다 다시 돌면서 폼을 비우고 스크롤을 맨 위로 되돌린다. 반드시 모듈 상수로 둔다.
const NO_TOPIC_GROUPS: ConsultTopicGroup[] = []
const NO_CONTEXT_ROWS: ConsultContextRow[] = []

type Status = 'idle' | 'submitting' | 'success' | 'error'

// 칩 선택 그룹 (단일/복수) — 진행방식·자금 공통질문·AX 문항 공용
function Chips({
  label,
  options,
  single,
  value,
  values,
  onPick,
  onToggle,
}: {
  label: string
  options: readonly string[]
  single?: boolean
  value?: string
  values?: string[]
  onPick?: (v: string) => void
  onToggle?: (v: string) => void
}) {
  return (
    <div>
      <p className="mb-1.5 text-[0.82rem] font-semibold text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const on = single ? value === opt : (values ?? []).includes(opt)
          return (
            <button
              key={opt}
              type="button"
              onClick={() => (single ? onPick?.(opt) : onToggle?.(opt))}
              aria-pressed={on}
              className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-[0.85rem] transition ${
                on ? 'border-blue-500 bg-blue-50 font-bold text-blue-700' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export type ConsultModalProps = {
  open: boolean
  onClose: () => void
  /** 신청 경로(이메일 제목/본문에 표시) 예: '정책자금 컨설팅', '장바구니' */
  source: string
  /** 이 창을 연 버튼(예: '오른쪽 아래 버튼') — 화면에는 안 보이고 메일에만 '누른 버튼'으로 간다 */
  place?: string
  /** 담긴 상품/선택 옵션/체크 항목 등 — 폼 상단에 요약 표시 + 이메일 동봉 */
  contextRows?: ConsultContextRow[]
  heading?: string
  intro?: string
  submitLabel?: string
  /** 상담 희망 분야 — 6개 상황 목차, 각 목차 안에 상품(썸네일) */
  topicGroups?: ConsultTopicGroup[]
  /** 현재 페이지 상품명 — 자동 선택 + 해당 목차 펼침 */
  preselectProduct?: string
  /** 상담 희망 방식(전화/카톡·문자) 노출 여부 */
  showContactMethod?: boolean
  /** 기업 규모 파악용 선택 항목(업력·업종·매출·직원수·지역) 노출 여부 */
  showCompanyFields?: boolean
  /** 진행방식(핵심 프로그램 A/B/C) 선택 + 자금 공통질문 + AX 조건부 문항 노출 → 3단계 위저드 */
  programSelect?: boolean
  /** 진행방식 초기 선택값 (PROGRAM_CHOICES 중 하나) */
  preselectProgram?: string
  /**
   * 신청 서비스 고정 — 방금 그 상품 상세를 다 읽고 온 유입에서, 상품을 다시 고르게 하지 않는다.
   * 주면 상단에 "신청 서비스 ✓ …" 를 이미 선택된 상태로 보여주고, 입력 순서도 그 흐름에 맞춘다.
   * 상품 썸네일 선택(topicGroups)은 이 모드에서 쓰지 않는다.
   */
  presetService?: string
}

export default function ConsultModal({
  open,
  onClose,
  source,
  place,
  contextRows = NO_CONTEXT_ROWS,
  heading = '상담 신청',
  intro = '연락처를 남겨 주시면 빠르게 연락드려요. 고르신 상품과 선택 내용도 같이 전달돼요.',
  submitLabel = '상담 신청하기',
  topicGroups = NO_TOPIC_GROUPS,
  preselectProduct,
  showContactMethod = false,
  showCompanyFields = false,
  programSelect = false,
  preselectProgram,
  presetService,
}: ConsultModalProps) {
  // 부모가 onClose 를 인라인 함수로 넘겨도 초기화 effect 가 다시 돌지 않도록 ref 로 붙잡는다
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  // 같은 버튼으로 다시 열면 쓰던 내용을 그대로 이어서 — 바깥을 잘못 눌러 닫혀도 처음부터 다시 쓰지 않게.
  // 신청을 마쳤거나 다른 상품·경로에서 열면 새로 시작한다.
  const draftKeyRef = useRef('')
  const submittedRef = useRef(false)

  const [status, setStatus] = useState<Status>('idle')
  const [serverMessage, setServerMessage] = useState('')
  const [agree, setAgree] = useState(false)
  const [agreeError, setAgreeError] = useState(false)
  const [topics, setTopics] = useState<string[]>([])
  // 상품 목록이 없는 일반 상담에서는 썸네일 없이 분야 이름만 고르게 한다
  const [areas, setAreas] = useState<string[]>([])
  const [expanded, setExpanded] = useState<string[]>([])
  const [method, setMethod] = useState('')
  const [company, setCompany] = useState<Record<string, string>>({})
  const [industryEtc, setIndustryEtc] = useState('')
  // ── 기본 연락 정보 (제어형 — 단계 이동 후에도 값 유지 + 요약 표시) ──
  const [name, setName] = useState('')
  const [contact, setContact] = useState('010-')
  const [companyName, setCompanyName] = useState('')
  const [message, setMessage] = useState('')
  const [messageExtra, setMessageExtra] = useState('')
  // ── 진행방식(대표 프로그램) + 선택형 구현단계 + 자금 공통질문 ──
  const [program, setProgram] = useState('')
  const [buildLevel, setBuildLevel] = useState('')
  const [bizForm, setBizForm] = useState('')
  const [goal, setGoal] = useState('')
  const [timing, setTiming] = useState('')
  const [arrears, setArrears] = useState('')
  const [priorFunding, setPriorFunding] = useState('')
  // ── AX 결합 성장자금형 조건부 문항 ──
  const [axTasks, setAxTasks] = useState<string[]>([])
  const [axTaskEtc, setAxTaskEtc] = useState('')
  const [axData, setAxData] = useState<string[]>([])
  const [axPart, setAxPart] = useState<string[]>([])
  const [axFeedback, setAxFeedback] = useState<string[]>([])
  const [axConsentAnon, setAxConsentAnon] = useState(false)
  const [axConsentFb, setAxConsentFb] = useState(false)
  const [axConsentError, setAxConsentError] = useState(false)
  const [axDisclosure, setAxDisclosure] = useState<string[]>([])
  const [axModules, setAxModules] = useState<string[]>([])
  // ── 단계형(위저드) 상태 ──
  const [step, setStep] = useState(1)
  const [maxStep, setMaxStep] = useState(1)
  const [stepError, setStepError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const contactRef = useRef<HTMLInputElement>(null)
  const agreeRef = useRef<HTMLInputElement>(null)

  const isAx = programSelect && program === AX_PROGRAM_NAME
  const wizard = programSelect

  const toggleTopic = (t: string) =>
    setTopics((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))
  const toggleGroup = (t: string) =>
    setExpanded((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))
  const pickCompany = (key: string, value: string) =>
    setCompany((cur) => ({ ...cur, [key]: cur[key] === value ? '' : value }))
  const toggleIn = (setter: (fn: (cur: string[]) => string[]) => void) => (v: string) =>
    setter((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]))

  // 진행방식 변경 — AX 가 아니게 되면 AX 전용 입력값을 정리(제출 payload 에 남지 않도록)
  function changeProgram(v: string) {
    const next = program === v ? '' : v
    setProgram(next)
    setStepError('')
    if (next !== AX_PROGRAM_NAME) {
      setBuildLevel('')
      setAxTasks([])
      setAxTaskEtc('')
      setAxData([])
      setAxPart([])
      setAxFeedback([])
      setAxConsentAnon(false)
      setAxConsentFb(false)
      setAxConsentError(false)
      setAxDisclosure([])
      setAxModules([])
    }
  }

  // 열릴 때마다 상태 초기화(이어쓰기면 입력값은 유지) + 스크롤 잠금 + ESC 닫기 + 포커스 트랩
  useEffect(() => {
    if (!open) return
    const draftKey = JSON.stringify([source, preselectProduct ?? '', preselectProgram ?? '', presetService ?? ''])
    const resume = draftKeyRef.current === draftKey && !submittedRef.current
    draftKeyRef.current = draftKey
    submittedRef.current = false
    // 보내는 중에 닫았다 다시 연 경우엔 '보내는 중'을 유지해 두 번 보내지 않게 한다
    setStatus((s) => (resume && s === 'submitting' ? s : 'idle'))
    setServerMessage('')
    setAgreeError(false)
    setStepError('')
    if (!resume) resetFields()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose()
        return
      }
      // 포커스 트랩 — Tab 이 모달 밖으로 나가지 않도록(숨긴 단계 필드는 offsetParent 로 제외)
      const panel = panelRef.current
      if (e.key === 'Tab' && panel) {
        const nodes = panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        const visible = [...nodes].filter((n) => n.offsetParent !== null || n === document.activeElement)
        if (visible.length === 0) return
        const first = visible[0]
        const last = visible[visible.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, preselectProduct, topicGroups, preselectProgram, source, presetService])

  // 폰 뒤로가기 → 페이지를 떠나지 않고 이 팝업만 닫는다 (메뉴 드로어와 같은 히스토리 센티넬 방식).
  // 열 때 기록을 하나 쌓고, 뒤로가기(popstate)가 오면 팝업을 닫는다.
  useEffect(() => {
    if (!open) return
    const onPop = () => onCloseRef.current()
    let armed = false
    const arm = () => {
      if (armed) return
      armed = true
      window.history.pushState({ ...(window.history.state ?? {}), miraeDrawer: undefined, miraeConsult: true }, '')
      window.addEventListener('popstate', onPop)
    }
    // 메뉴 드로어에서 열면, 드로어가 닫히며 부른 history.back() 이 아직 끝나지 않았다 — 그게 끝난 뒤에 쌓는다
    let timer = 0
    const afterDrawer = () => {
      window.clearTimeout(timer)
      window.removeEventListener('popstate', afterDrawer)
      arm()
    }
    if ((window.history.state as { miraeDrawer?: boolean } | null)?.miraeDrawer) {
      window.addEventListener('popstate', afterDrawer)
      timer = window.setTimeout(afterDrawer, 400)
    } else {
      arm()
    }
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('popstate', afterDrawer)
      window.removeEventListener('popstate', onPop)
    }
  }, [open])

  function resetFields() {
    setAgree(false)
    // 현재 상품은 미리 선택하고, 그 상품이 속한 목차를 펼쳐 둠
    const preGroup = preselectProduct ? topicGroups.find((g) => g.products.some((p) => p.name === preselectProduct)) : undefined
    setTopics(preselectProduct ? [preselectProduct] : [])
    setAreas([])
    setExpanded(preGroup ? [preGroup.title] : topicGroups.length ? [topicGroups[0].title] : [])
    setMethod('')
    setCompany({})
    setIndustryEtc('')
    setName('')
    setContact('010-')
    setCompanyName('')
    setMessage('')
    setMessageExtra('')
    setProgram(preselectProgram && (PROGRAM_CHOICES as readonly string[]).includes(preselectProgram) ? preselectProgram : '')
    setBuildLevel('')
    setBizForm('')
    setGoal('')
    setTiming('')
    setArrears('')
    setPriorFunding('')
    setAxTasks([])
    setAxTaskEtc('')
    setAxData([])
    setAxPart([])
    setAxFeedback([])
    setAxConsentAnon(false)
    setAxConsentFb(false)
    setAxConsentError(false)
    setAxDisclosure([])
    setAxModules([])
    setStep(1)
    setMaxStep(1)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  // 닫기 요청 — 쌓아 둔 기록을 뒤로가기로 소비한다(→ popstate → 닫힘). 기록이 없으면 바로 닫는다
  function requestClose() {
    if ((window.history.state as { miraeConsult?: boolean } | null)?.miraeConsult) window.history.back()
    else onCloseRef.current()
  }

  // 단계 전환 시 내부 스크롤 최상단 + 해당 단계 제목으로 포커스 이동(입력창 자동 포커스는 피해 모바일 키보드 방지)
  useEffect(() => {
    if (!open || !wizard) return
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    const h = document.getElementById(`consult-step-h-${step}`)
    h?.focus()
  }, [step, open, wizard])

  if (!open) return null

  /** 성함 · 연락처 확인 — 문제가 있으면 무엇인지 적고 그 칸으로 데려간다 */
  function checkNameContact(): boolean {
    const problem = !name.trim() ? '성함을 적어 주세요.' : contactProblem(contact)
    if (!problem) return true
    setStepError(problem)
    if (wizard) setStep(1)
    setTimeout(() => (!name.trim() ? nameRef.current : contactRef.current)?.focus(), 0)
    return false
  }

  function goNext() {
    setStepError('')
    if (step === 1 && !checkNameContact()) return
    const next = Math.min(3, step + 1)
    setStep(next)
    setMaxStep((m) => Math.max(m, next))
  }

  function goPrev() {
    setStepError('')
    setStep((s) => Math.max(1, s - 1))
  }

  function gotoStep(n: number) {
    if (n <= maxStep) {
      setStepError('')
      setStep(n)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // 위저드 중간 단계에서 Enter → 최종 제출 대신 다음 단계로
    if (wizard && step !== 3) {
      goNext()
      return
    }
    const fullName = name.trim()
    const contactVal = cleanContact(contact)
    if (!checkNameContact()) return
    setStepError('')
    if (!agree) {
      setAgreeError(true)
      agreeRef.current?.focus()
      return
    }
    // AX 결합 성장자금형 — 레퍼런스 필수 동의 2건 확인
    if (isAx && (!axConsentAnon || !axConsentFb)) {
      setAxConsentError(true)
      return
    }
    const companyNameVal = companyName.trim()
    const messageVal = [message.trim(), messageExtra.trim() ? `[추가 문의] ${messageExtra.trim()}` : '']
      .filter(Boolean)
      .join('\n\n')
    setStatus('submitting')
    setServerMessage('')
    // 고른 관심 상품 + 상담 방식 + 기업 정보를 이메일 컨텍스트에 합칩니다.
    const companyRows = CONSULT_COMPANY_FIELDS
      .filter((f) => company[f.key])
      .map((f) => ({
        label: f.key,
        value:
          f.key === '업종' && company[f.key] === '기타' && industryEtc.trim()
            ? `기타 - ${industryEtc.trim()}`
            : company[f.key],
      }))
    const axTasksAll = [...axTasks, ...(axTaskEtc.trim() ? [`기타 - ${axTaskEtc.trim()}`] : [])]
    // 진행방식·자금 공통질문·AX 문항 → 이메일 컨텍스트 행
    const programRows: ConsultContextRow[] = programSelect
      ? [
          ...(program ? [{ label: '진행방식', value: program }] : []),
          ...(buildLevel ? [{ label: '희망 구현단계', value: buildLevel }] : []),
          ...(bizForm ? [{ label: '사업자 형태', value: bizForm }] : []),
          ...(goal ? [{ label: '목표 조달금액', value: goal }] : []),
          ...(timing ? [{ label: '자금 필요 시기', value: timing }] : []),
          ...(arrears ? [{ label: '체납 여부', value: arrears }] : []),
          ...(priorFunding ? [{ label: '정책자금·보증 이용', value: priorFunding }] : []),
        ]
      : []
    const axRows: ConsultContextRow[] = isAx
      ? [
          ...(axTasksAll.length ? [{ label: 'AX 반복업무', value: axTasksAll.join(', ') }] : []),
          ...(axData.length ? [{ label: 'AX 데이터 형태', value: axData.join(', ') }] : []),
          ...(axPart.length ? [{ label: 'AX 참여가능성', value: axPart.join(', ') }] : []),
          { label: 'AX 익명 사례 동의', value: axConsentAnon ? '동의' : '미동의' },
          { label: 'AX 상세 피드백 동의', value: axConsentFb ? '동의' : '미동의' },
          ...(axFeedback.length ? [{ label: 'AX 피드백 방식', value: axFeedback.join(', ') }] : []),
          ...(axDisclosure.length ? [{ label: 'AX 공개범위', value: axDisclosure.join(', ') }] : []),
          ...(axModules.length ? [{ label: '추가 관심 모듈', value: axModules.join(', ') }] : []),
        ]
      : []
    const context = [
      ...contextRows,
      ...programRows,
      ...axRows,
      // 신청 서비스(메인)는 맨 위에 — 추가 관심 분야와 절대 섞이지 않는다
      ...(presetService ? [{ label: '신청 서비스', value: presetService }] : []),
      ...(topics.length ? [{ label: '관심 상품', value: topics.join(', ') }] : []),
      ...(areas.length ? [{ label: presetService ? '추가 관심 항목' : '관심 분야', value: areas.join(', ') }] : []),
      ...(method ? [{ label: '상담 희망 방식', value: method }] : []),
      ...companyRows,
      // 어느 트랙(Full AX / 기술사업·MVP)에서 온 상담인지 — 선택 페이지에서 고른 값이 여기까지 따라온다.
      // 신청 서비스를 고정한 유입에서는 source·신청 서비스가 이미 같은 말을 하므로 생략한다.
      ...((t) => (t && !presetService ? [{ label: '유입 트랙', value: INTEREST_LABEL[t] }] : []))(loadInterest()),
      ...(place ? [{ label: '누른 버튼', value: place }] : []),
    ]
    // 신청 서비스를 고정한 유입 — 기존 jsonb(structured) 안에만 담는다(스키마 변경 없음)
    const presetStructured = presetService
      ? {
          service: presetService,
          entryPoint: source,
          companyProfile: Object.fromEntries(companyRows.map((r) => [r.label, r.value])),
          additionalInterests: areas,
          contactMethod: method || null,
        }
      : undefined
    // Supabase 저장용 구조화 데이터 (다중선택은 배열 그대로)
    const structured = programSelect
      ? {
          program: program || null,
          buildLevel: buildLevel || null,
          bizForm: bizForm || null,
          fundingGoal: goal || null,
          fundingTiming: timing || null,
          arrears: arrears || null,
          priorFunding: priorFunding || null,
          companyProfile: Object.fromEntries(companyRows.map((r) => [r.label, r.value])),
          interestedProducts: topics,
          contactMethod: method || null,
          ...(isAx
            ? {
                ax: {
                  tasks: axTasksAll,
                  dataForms: axData,
                  participation: axPart,
                  consents: { anonymousCase: axConsentAnon, detailedFeedback: axConsentFb },
                  feedbackMethods: axFeedback,
                  disclosureScope: axDisclosure,
                  interestModules: axModules,
                  /** 공개 후기 활용 시 '레퍼런스 구축 참여 혜택 제공' 표시용 */
                  referenceBenefit: true,
                },
              }
            : {}),
        }
      : presetStructured
    try {
      const res = await submitConsult({ name: fullName, contact: contactVal, company: companyNameVal, message: messageVal, source, context, structured })
      setServerMessage(res.message)
      submittedRef.current = true
      setStatus('success')
    } catch (e) {
      setServerMessage(e instanceof Error ? e.message : '')
      setStatus('error')
    }
  }

  const submitting = status === 'submitting'

  // 진행방식별 단계 제목 — 일반과 AX 를 구분해 각 단계 성격을 명확히
  const stepTitles = isAx ? ['기업정보', '업무·AX 적합성', '참여조건·최종확인'] : ['기업정보', '자금계획', '최종확인']
  const stepHeadings = ['회사 기본 정보', isAx ? '지금 업무와 AX 적합성' : '자금 계획과 지금 상황', '참여 조건과 관심 서비스']
  const stepIntros = [
    '성함과 연락처만 꼭 적어 주세요. 나머지는 선택이에요.',
    isAx ? '자금 계획과 지금 업무를 아는 만큼만 알려 주세요.' : '자금 계획과 지금 상황을 아는 만큼만 알려 주세요.',
    '마지막이에요. 내용을 확인하고 제출해 주세요.',
  ]

  // ── 재사용 필드 블록 ─────────────────────────────────────────────
  const contextBlock = contextRows.length > 0 && (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-[0.78rem] font-black uppercase tracking-wide text-slate-600">신청 내용</p>
      <dl className="mt-2 space-y-1.5">
        {contextRows.map((row) => (
          <div key={`${row.label}-${row.value}`} className="flex gap-2 text-[0.92rem]">
            <dt className="shrink-0 font-semibold text-slate-500">{row.label}</dt>
            <dd className="min-w-0 font-bold text-slate-800">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )

  const programBlock = programSelect && (
    <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-4">
      <p className="text-sm font-bold text-slate-900">어떤 방식으로 진행하고 싶으세요?</p>
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {PROGRAM_CHOICES.map((c) => {
          const on = program === c
          return (
            <button
              key={c}
              type="button"
              onClick={() => changeProgram(c)}
              aria-pressed={on}
              className={`rounded-xl border px-3 py-2.5 text-left text-[0.85rem] leading-snug transition ${
                on ? 'border-blue-500 bg-white font-bold text-blue-700 ring-2 ring-inset ring-blue-500/30' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {c}
            </button>
          )
        })}
      </div>
      {isAx && (
        <>
          <p className="mt-2.5 rounded-lg bg-white px-3 py-2 text-[0.78rem] leading-relaxed text-slate-500 ring-1 ring-blue-100">
            기업 분석, 자금 전략, AX 실행 설계를 먼저 진행하고, 비용은 상담 때 안내해 드립니다. 본개발비는 자금 조달 뒤 구현 수준에 맞춰 정산합니다. 조달 결과와 금액은 기관 심사에 따라 달라집니다. 상담 접수만으로는 비용이 들지 않으며, 유료 컨설팅은 적합성 검토 후 별도 계약과 결제로 시작합니다.
          </p>
          <div className="mt-3">
            <p className="mb-1.5 text-[0.82rem] font-semibold text-slate-500">희망 구현단계 <span className="font-normal text-slate-500">(선택 · 진단 후 정해도 돼요)</span></p>
            <div className="flex flex-wrap gap-1.5">
              {BUILD_LEVEL_CHOICES.map((lv) => {
                const on = buildLevel === lv
                return (
                  <button key={lv} type="button" onClick={() => setBuildLevel(on ? '' : lv)} aria-pressed={on}
                    className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-left text-[0.8rem] leading-snug transition ${on ? 'border-blue-500 bg-blue-50 font-bold text-blue-700' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'}`}>
                    {lv}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )

  const nameContactBlock = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="consult-name" className={labelClass}>
            성함 <span className="text-rose-500">*</span>
          </label>
          <input id="consult-name" ref={nameRef} name="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-describedby={stepError ? 'consult-basic-err' : undefined} placeholder="예: 김대표" className={inputClass} />
        </div>
        <div>
          <label htmlFor="consult-contact" className={labelClass}>
            연락처 <span className="text-rose-500">*</span>
          </label>
          <input id="consult-contact" ref={contactRef} name="contact" type="tel" inputMode="tel" autoComplete="tel-national" value={contact} onChange={(e) => setContact(e.target.value)} aria-describedby={stepError ? 'consult-basic-err' : undefined} placeholder="휴대폰 번호" className={inputClass} />
        </div>
      </div>
      {stepError && <p id="consult-basic-err" role="alert" className="mt-2 text-[0.82rem] font-bold text-rose-600">{stepError}</p>}
    </div>
  )

  const methodBlock = showContactMethod && (
    <div>
      <p className={labelClass}>상담 희망 방식 <span className="font-normal text-slate-500">(선택)</span></p>
      <div className="flex flex-wrap gap-2">
        {CONSULT_METHODS.map((m) => {
          const on = method === m
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(on ? '' : m)}
              aria-pressed={on}
              className={`rounded-lg border px-4 py-2 text-sm transition ${
                on ? 'border-blue-500 bg-blue-50 font-bold text-blue-700' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {m === '전화' ? '📞 전화' : '💬 카톡·문자'}
            </button>
          )
        })}
      </div>
    </div>
  )

  const companyNameBlock = (
    <div>
      <label htmlFor="consult-company" className={labelClass}>
        회사명 <span className="font-normal text-slate-500">(선택)</span>
      </label>
      <input id="consult-company" name="company" type="text" autoComplete="organization" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="예: (주)미래상사" className={inputClass} />
    </div>
  )

  const bizFormBlock = programSelect && (
    <Chips label="사업자 형태" options={BIZ_FORM_OPTIONS} single value={bizForm} onPick={(v) => setBizForm(bizForm === v ? '' : v)} />
  )

  const companyFieldsBlock = showCompanyFields && (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
      <p className="text-sm font-semibold text-slate-800">
        기업 정보 <span className="font-normal text-slate-500">(선택 · 채워주시면 상담이 더 정확해져요)</span>
      </p>
      <div className="mt-3 space-y-3">
        {CONSULT_COMPANY_FIELDS.map((f) => (
          <div key={f.key}>
            <p className="mb-1.5 text-[0.82rem] font-semibold text-slate-500">{f.label}</p>
            <div className="flex flex-wrap gap-1.5">
              {f.options.map((opt) => {
                const on = company[f.key] === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => pickCompany(f.key, opt)}
                    aria-pressed={on}
                    className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-[0.85rem] transition ${
                      on ? 'border-blue-500 bg-blue-50 font-bold text-blue-700' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
            {f.key === '업종' && company['업종'] === '기타' && (
              <input
                type="text"
                value={industryEtc}
                onChange={(e) => setIndustryEtc(e.target.value)}
                placeholder="업종을 직접 입력해주세요 (예: 요식업)"
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[0.85rem] text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const fundingBlock = programSelect && (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
      <p className="text-sm font-semibold text-slate-800">
        자금 계획 <span className="font-normal text-slate-500">(선택 · 실제로 필요한지는 진단 후 함께 확인해요)</span>
      </p>
      <div className="mt-3 space-y-3">
        <Chips label="목표 조달금액" options={FUNDING_GOAL_OPTIONS} single value={goal} onPick={(v) => setGoal(goal === v ? '' : v)} />
        <Chips label="자금이 필요한 시기" options={FUNDING_TIMING_OPTIONS} single value={timing} onPick={(v) => setTiming(timing === v ? '' : v)} />
        <Chips label="현재 세금 체납 여부" options={ARREARS_OPTIONS} single value={arrears} onPick={(v) => setArrears(arrears === v ? '' : v)} />
        <Chips label="기존 정책자금·보증 이용 내역" options={PRIOR_FUNDING_OPTIONS} single value={priorFunding} onPick={(v) => setPriorFunding(priorFunding === v ? '' : v)} />
      </div>
      {isAx && (
        <p className="mt-3 rounded-lg bg-white px-3 py-2 text-[0.75rem] leading-relaxed text-slate-500 ring-1 ring-blue-100">
          AX 성장형은 조달 목표금액이 1억원 이상인 성장기업에 권장합니다. 실제 승인 여부와 금액은 기관 평가와 기업 상황에 따라 달라집니다.
        </p>
      )}
    </div>
  )

  const axWorkBlock = isAx && (
    <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-4">
      <p className="text-sm font-bold text-slate-900">지금 업무와 AX 적합성</p>
      <p className="mt-1 text-[0.8rem] leading-snug text-slate-500">지금 가장 많이 반복되는 업무를 골라 주세요. AX가 맞는지 볼 때 써요.</p>
      <div className="mt-3 space-y-3.5">
        <div>
          <Chips label={AX_FORM.tasks.label} options={AX_FORM.tasks.options} values={axTasks} onToggle={toggleIn(setAxTasks)} />
          <input
            type="text"
            value={axTaskEtc}
            onChange={(e) => setAxTaskEtc(e.target.value)}
            placeholder="기타 반복업무가 있다면 직접 입력해주세요"
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[0.85rem] text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <Chips label={AX_FORM.dataForms.label} options={AX_FORM.dataForms.options} values={axData} onToggle={toggleIn(setAxData)} />
        <Chips label={AX_FORM.participation.label} options={AX_FORM.participation.options} values={axPart} onToggle={toggleIn(setAxPart)} />
      </div>
    </div>
  )

  const axConsentBlock = isAx && (
    <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-4">
      <p className="text-sm font-bold text-slate-900">AX 참여 조건</p>
      <div className="mt-3 space-y-3.5">
        {/* 레퍼런스 참여 동의 — 필수 2건 */}
        <div className={`rounded-xl bg-white p-3 ring-1 ${axConsentError ? 'ring-rose-300' : 'ring-blue-100'}`}>
          <p className="text-[0.82rem] font-black text-slate-800">레퍼런스 참여 동의 <span className="text-rose-500">*</span></p>
          <label className="mt-2 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={axConsentAnon}
              onChange={(e) => {
                setAxConsentAnon(e.target.checked)
                if (e.target.checked && axConsentFb) setAxConsentError(false)
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
            />
            <span className="text-[0.82rem] leading-snug text-slate-600">[필수] {AX_FORM.requiredConsents[0]}</span>
          </label>
          <label className="mt-1.5 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={axConsentFb}
              onChange={(e) => {
                setAxConsentFb(e.target.checked)
                if (e.target.checked && axConsentAnon) setAxConsentError(false)
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
            />
            <span className="text-[0.82rem] leading-snug text-slate-600">[필수] {AX_FORM.requiredConsents[1]}</span>
          </label>
          {axConsentError && <p role="alert" className="mt-1.5 text-[0.78rem] font-bold text-rose-600">AX 성장형 참여에는 위 2가지 동의가 필요합니다.</p>}
          <p className="mt-2 text-[0.75rem] leading-snug text-slate-500">
            좋은 말만 해 달라고 하지 않아요. 써 보신 그대로 솔직하게 알려 주세요.
          </p>
        </div>

        <Chips label="상세 피드백 방식 (하나 이상 선택)" options={AX_FORM.feedbackOptions} values={axFeedback} onToggle={toggleIn(setAxFeedback)} />
        <Chips label={AX_FORM.disclosureOptions.label} options={AX_FORM.disclosureOptions.options} values={axDisclosure} onToggle={toggleIn(setAxDisclosure)} />
        <div>
          <Chips label={AX_FORM.interestModules.label} options={AX_FORM.interestModules.options} values={axModules} onToggle={toggleIn(setAxModules)} />
          <p className="mt-2 rounded-lg bg-white px-3 py-2 text-[0.75rem] leading-relaxed text-slate-500 ring-1 ring-blue-100">{AX_FORM.interestModules.note}</p>
        </div>
      </div>
    </div>
  )

  // 신청 서비스 고정 — 방금 그 상세페이지를 다 읽고 온 사람에게 다시 고르라고 하지 않는다.
  // 선택 UI 가 아니라 "이미 선택됨" 표시다(다른 상품으로 바꾸는 드롭다운을 두지 않는다).
  const serviceBlock = presetService && (
    <div className="rounded-2xl border-2 border-[#D47A4A]/35 bg-[#E8B89A]/15 p-4">
      <p className="text-[0.78rem] font-black uppercase tracking-wide text-[#9A4A22]">신청 서비스</p>
      <p className="mt-1.5 flex items-start gap-2 text-[1.02rem] font-black leading-snug text-[#171B20]">
        <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#D47A4A] text-[0.72rem] text-white">✓</span>
        {presetService}
      </p>
    </div>
  )

  // 상품 목록이 넘어오지 않는 상담(예: AX 상세 안내)에서는 목차별 분야만 체크하게 둔다
  const areasBlock = topicGroups.length === 0 && (
    <div>
      <p className={labelClass}>
        {presetService ? '추가로 관심 있는 항목' : '함께 검토하고 싶은 분야'} <span className="font-normal text-slate-500">(선택)</span>
      </p>
      {presetService && <p className="-mt-0.5 mb-2 text-[0.8rem] leading-snug text-slate-500">여러 개 골라도 되고, 안 골라도 신청돼요.</p>}
      <div className="mt-1.5">
        <InterestPicker idPrefix="cm" value={areas} onChange={setAreas} />
      </div>
    </div>
  )

  const topicsBlock = topicGroups.length > 0 && (
    <div>
      <p className={labelClass}>{isAx ? '관심 상품·추가 모듈' : '관심 상품'} <span className="font-normal text-slate-500">(선택)</span></p>
      <p className="-mt-0.5 mb-2 text-[0.8rem] leading-snug text-slate-500">안 고르셔도 상담에서 상황에 맞게 추천해 드려요.</p>
      <div className="space-y-1.5">
        {topicGroups.map((g) => {
          const isOpen = expanded.includes(g.title)
          const picked = g.products.filter((p) => topics.includes(p.name)).length
          return (
            <div key={g.title} className="overflow-hidden rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => toggleGroup(g.title)}
                aria-expanded={isOpen}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[0.9rem] font-semibold transition ${
                  picked > 0 ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="min-w-0">
                  {g.title}
                  {picked > 0 && <span className="ml-1.5 text-xs font-bold text-blue-600">· {picked}개 선택</span>}
                </span>
                <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {isOpen && (
                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-white p-2">
                  {g.products.map((prod) => {
                    const on = topics.includes(prod.name)
                    return (
                      <button
                        key={prod.slug}
                        type="button"
                        onClick={() => toggleTopic(prod.name)}
                        aria-pressed={on}
                        className={`flex flex-col overflow-hidden rounded-xl border text-left transition ${
                          on ? 'border-blue-500 ring-2 ring-inset ring-blue-500/30' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-100">
                          {prod.imageSrc && <img src={smallImage(prod.imageSrc)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                          <span
                            className={`absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full text-[0.7rem] font-black transition ${
                              on ? 'bg-blue-600 text-white' : 'bg-white/85 text-transparent ring-1 ring-inset ring-slate-300'
                            }`}
                            aria-hidden
                          >
                            ✓
                          </span>
                        </div>
                        <span className={`px-2.5 py-2 text-[0.82rem] font-semibold leading-snug ${on ? 'text-blue-700' : 'text-slate-700'}`}>{prod.name}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  const messageBlock = (
    <div>
      <label htmlFor="consult-message" className={labelClass}>
        {programSelect ? '지금 가장 어려운 점' : '문의 내용'} <span className="font-normal text-slate-500">(선택)</span>
      </label>
      <textarea
        id="consult-message"
        name="message"
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={programSelect ? '자금이나 운영에서 가장 어려운 점을 편하게 적어 주세요. 정확하지 않아도 괜찮아요.' : '궁금한 점이나 지금 상황을 편하게 적어 주세요.'}
        className={`${inputClass} resize-y`}
      />
    </div>
  )

  const messageExtraBlock = programSelect && (
    <div>
      <label htmlFor="consult-message-extra" className={labelClass}>
        추가 문의 <span className="font-normal text-slate-500">(선택)</span>
      </label>
      <textarea
        id="consult-message-extra"
        rows={2}
        value={messageExtra}
        onChange={(e) => setMessageExtra(e.target.value)}
        placeholder="더 전달하고 싶은 내용이 있으면 적어주세요."
        className={`${inputClass} resize-y`}
      />
    </div>
  )

  const reviewRows: [string, string][] = ([
    ['진행방식', program],
    ['성함', name.trim()],
    ['연락처', cleanContact(contact)],
    ['회사명', companyName.trim()],
    ['사업자 형태', bizForm],
    ['업종', company['업종'] === '기타' && industryEtc.trim() ? `기타 - ${industryEtc.trim()}` : company['업종'] || ''],
    ['업력', company['업력'] || ''],
    ['연매출', company['연매출'] || ''],
    ['직원 수', company['직원 수'] || ''],
    ['사업장 지역', company['지역'] || ''],
    ['목표 조달금액', goal],
    ['자금 필요 시기', timing],
    ['체납 여부', arrears],
    ['정책자금·보증 이용', priorFunding],
    ['상담 희망 방식', method],
    ['관심 상품', topics.join(', ')],
    ...(isAx
      ? ([
          ['AX 반복업무', [...axTasks, ...(axTaskEtc.trim() ? [`기타 - ${axTaskEtc.trim()}`] : [])].join(', ')],
          ['추가 관심 모듈', axModules.join(', ')],
          ['레퍼런스 동의', axConsentAnon && axConsentFb ? '필수 2건 동의' : '미완료'],
        ] as [string, string][])
      : []),
  ] as [string, string][]).filter(([, v]) => v)

  const reviewBlock = programSelect && reviewRows.length > 0 && (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-[0.78rem] font-black uppercase tracking-wide text-slate-600">입력하신 내용 한눈에 보기</p>
      <dl className="mt-2 space-y-1">
        {reviewRows.map(([k, v]) => (
          <div key={k} className="flex gap-2 text-[0.85rem]">
            <dt className="shrink-0 font-semibold text-slate-500">{k}</dt>
            <dd className="min-w-0 font-bold text-slate-800">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )

  const agreeBlock = (
    <div>
    <label className="flex cursor-pointer items-start gap-2.5">
      <input
        ref={agreeRef}
        type="checkbox"
        aria-describedby={agreeError ? 'consult-agree-err' : undefined}
        checked={agree}
        onChange={(e) => {
          setAgree(e.target.checked)
          if (e.target.checked) setAgreeError(false)
        }}
        className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
      />
      <span className={`text-[0.86rem] leading-relaxed ${agreeError ? 'text-rose-600' : 'text-slate-500'}`}>
        <b className="font-bold">[필수]</b> 상담 목적의 개인정보 수집·이용에 동의합니다.{' '}
        <Link to="/privacy" target="_blank" className="underline underline-offset-2 hover:text-slate-700">개인정보처리방침</Link>
      </span>
    </label>
    {agreeError && <p id="consult-agree-err" role="alert" className="mt-1.5 pl-7 text-[0.86rem] font-bold text-rose-600">동의에 체크해 주셔야 신청할 수 있어요.</p>}
    </div>
  )

  // 보내지 못했을 때 — 무엇이 문제인지 한 줄(한국어만, 기술 코드는 콘솔로), 입력은 남아 있다는 것,
  // 그리고 바로 쓸 수 있는 다른 길(카카오톡·이메일). 이메일은 입력하신 내용을 미리 채워 열어서,
  // 서버가 멈춰 있어도 상담 요청이 사라지지 않게 한다.
  const mailBody = [
    name.trim() && `성함: ${name.trim()}`,
    contact.replace(/\D/g, '').length > 3 && `연락처: ${cleanContact(contact)}`,
    companyName.trim() && `회사명: ${companyName.trim()}`,
    presetService && `신청 서비스: ${presetService}`,
    message.trim() && `문의 내용: ${message.trim()}`,
    `신청 경로: ${source}`,
  ]
    .filter(Boolean)
    .join('\n')
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[상담 신청] ${companyName.trim() || name.trim()}`.trim())}&body=${encodeURIComponent(mailBody)}`
  const errorBlock = status === 'error' && (
    <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-amber-900">
      <p className="break-keep text-[0.95rem] font-bold leading-snug">{serverMessage || '보내지 못했어요. 잠시 후 다시 눌러 주세요.'}</p>
      <p className="mt-1 break-keep text-[0.86rem] leading-relaxed text-amber-800">입력하신 내용은 그대로 있어요. 급하시면 카카오톡이나 이메일로 보내 주세요.</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <a
          href={consultLinks.kakaoChat}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-[#FEE500] px-3.5 text-[0.88rem] font-bold text-[#181600]"
        >
          카카오톡 상담 <span aria-hidden>↗</span>
        </a>
        <a href={mailHref} className="inline-flex min-h-10 items-center rounded-lg border border-amber-300 bg-white px-3.5 text-[0.88rem] font-bold text-amber-900">
          입력 내용 이메일로 보내기
        </a>
      </div>
    </div>
  )

  const stepHint = <p className="mt-2.5 text-center text-xs text-slate-500 short:hidden">무료 · 신청 1~2분 · 진행 여부는 상담 후 결정</p>

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4 short:p-2!"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      onClick={requestClose}
    >
      <div
        ref={panelRef}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:max-h-[85vh] sm:rounded-3xl short:max-h-full! short:max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 (고정) */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-white px-6 pb-4 pt-6 short:items-center short:py-2">
          <div className="min-w-0">
            <h2 className="text-xl font-black tracking-tight text-slate-900">{heading}</h2>
            {!wizard && status !== 'success' && <p className="mt-1.5 text-[0.92rem] leading-relaxed text-slate-500 short:hidden">{intro}</p>}
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="닫기"
            className="-mr-1.5 -mt-1.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* 단계 진행표시 (고정) — 위저드 & 폼 진행 중일 때만 */}
        {wizard && status !== 'success' && (
          <div className="shrink-0 border-b border-slate-100 bg-white px-6 py-3 short:py-1">
            {/* 데스크톱: 1 기업정보 ─ 2 … ─ 3 … */}
            <ol className="hidden items-center gap-1.5 sm:flex">
              {stepTitles.map((title, i) => {
                const n = i + 1
                const state = n < step ? 'done' : n === step ? 'current' : 'todo'
                const clickable = n <= maxStep
                return (
                  <li key={title} className="flex flex-1 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => gotoStep(n)}
                      disabled={!clickable}
                      aria-current={state === 'current' ? 'step' : undefined}
                      className={`flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-left transition ${clickable ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'}`}
                    >
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[0.78rem] font-black ${
                          state === 'current' ? 'bg-blue-600 text-white' : state === 'done' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {state === 'done' ? '✓' : n}
                      </span>
                      <span className={`text-[0.82rem] font-bold ${state === 'current' ? 'text-slate-900' : state === 'done' ? 'text-blue-700' : 'text-slate-500'}`}>{title}</span>
                    </button>
                    {n < stepTitles.length && <span className={`h-[2px] flex-1 rounded-full ${n < step ? 'bg-blue-200' : 'bg-slate-100'}`} />}
                  </li>
                )
              })}
            </ol>
            {/* 모바일: 1 / 3 · 현재 단계명 + 진행 바 */}
            <div className="sm:hidden">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-blue-700">{step} <span className="text-slate-300">/ 3</span></span>
                <span className="text-sm font-bold text-slate-700">{stepTitles[step - 1]}</span>
              </div>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3].map((n) => (
                  <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? 'bg-blue-500' : 'bg-slate-100'}`} />
                ))}
              </div>
            </div>
          </div>
        )}

        {status === 'success' ? (
          <div className="overflow-y-auto px-6 pb-7 pt-6">
            <div className="py-4 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 12.5l5 5L20 6.5" />
                </svg>
              </div>
              <p className="mt-4 text-lg font-black text-slate-900">상담 신청이 접수됐어요</p>
              <p data-consult-done className="mt-1.5 break-keep text-[0.98rem] leading-relaxed text-slate-600">
                남겨 주신 연락처 <b className="font-bold text-slate-900 [overflow-wrap:anywhere]">{cleanContact(contact)}</b>
                <br />
                담당 컨설턴트가 차례로 연락드릴게요.
              </p>
              <p className="mt-1.5 break-keep text-[0.9rem] leading-relaxed text-slate-500">번호가 틀렸거나 급하시면 카카오톡으로 알려 주세요.</p>
              <button
                type="button"
                onClick={requestClose}
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-slate-700"
              >
                확인
              </button>
              <a
                href={consultLinks.kakaoChat}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex min-h-12 w-full items-center justify-center gap-1 rounded-xl bg-[#FEE500] px-6 text-[0.98rem] font-bold text-[#181600]"
              >
                카카오톡으로 이야기하기 <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
            {/* 내용 영역만 내부 스크롤 */}
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              {wizard ? (
                <>
                  {/* 단계 1 */}
                  <div hidden={step !== 1} className="space-y-4">
                    <div>
                      <h3 id="consult-step-h-1" tabIndex={-1} className="text-lg font-black tracking-tight text-slate-900 outline-none">{stepHeadings[0]}</h3>
                      <p className="mt-1 text-[0.88rem] leading-snug text-slate-500">{stepIntros[0]}</p>
                    </div>
                    {contextBlock}
                    {programBlock}
                    {nameContactBlock}
                    {companyNameBlock}
                    {bizFormBlock}
                    {companyFieldsBlock}
                  </div>
                  {/* 단계 2 */}
                  <div hidden={step !== 2} className="space-y-4">
                    <div>
                      <h3 id="consult-step-h-2" tabIndex={-1} className="text-lg font-black tracking-tight text-slate-900 outline-none">{stepHeadings[1]}</h3>
                      <p className="mt-1 text-[0.88rem] leading-snug text-slate-500">{stepIntros[1]}</p>
                    </div>
                    {fundingBlock}
                    {messageBlock}
                    {messageExtraBlock}
                    {axWorkBlock}
                  </div>
                  {/* 단계 3 */}
                  <div hidden={step !== 3} className="space-y-4">
                    <div>
                      <h3 id="consult-step-h-3" tabIndex={-1} className="text-lg font-black tracking-tight text-slate-900 outline-none">{stepHeadings[2]}</h3>
                      <p className="mt-1 text-[0.88rem] leading-snug text-slate-500">{stepIntros[2]}</p>
                    </div>
                    {methodBlock}
                    {topicsBlock}
                    {areasBlock}
                    {axConsentBlock}
                    {reviewBlock}
                    {agreeBlock}
                    {errorBlock}
                  </div>
                </>
              ) : presetService ? (
                // 신청 서비스가 정해진 유입 — 읽고 온 흐름 그대로:
                // 신청 서비스 → 회사(이름·업력·업종…) → 현재 상황 → 추가 관심 → 연락처 → 동의
                <div className="space-y-4">
                  {contextBlock}
                  {serviceBlock}
                  {companyNameBlock}
                  {companyFieldsBlock}
                  {messageBlock}
                  {areasBlock}
                  {nameContactBlock}
                  {methodBlock}
                  {agreeBlock}
                  {errorBlock}
                </div>
              ) : (
                <div className="space-y-4">
                  {contextBlock}
                  {nameContactBlock}
                  {methodBlock}
                  {companyNameBlock}
                  {companyFieldsBlock}
                  {topicsBlock}
                  {areasBlock}
                  {messageBlock}
                  {agreeBlock}
                  {errorBlock}
                </div>
              )}
            </div>

            {/* 하단 버튼 (고정 + safe-area) */}
            <div className="shrink-0 border-t border-slate-100 bg-white px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] short:pt-2 short:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              {wizard ? (
                <>
                  <div className="flex items-center gap-2.5">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={goPrev}
                        className="rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base font-bold text-slate-600 transition-colors hover:bg-slate-50"
                      >
                        이전
                      </button>
                    )}
                    {step < 3 ? (
                      <button
                        type="button"
                        onClick={goNext}
                        className="flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-blue-700"
                      >
                        다음 · {stepTitles[step]}
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? '보내는 중…' : '신청서 제출하기'}
                      </button>
                    )}
                  </div>
                  {step === 3 && stepHint}
                </>
              ) : (
                <>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-4 short:py-2.5 text-base font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? '보내는 중…' : submitLabel}
                  </button>
                  {stepHint}
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
