// 처음 들어온 곳(유입경로) — 어느 채널에서 온 분이 상담까지 이어지는지 알기 위해 첫 방문 때 한 번만 남긴다.
//  - 앱이 뜰 때 main.tsx 가 부른다(예전에는 1분 진단 화면에 들어가야만 남아서, 진단 없이 바로 상담한 분은 알 수 없었다).
//  - 진단 세션(businessDiagnosisStorage)과 상담 신청 메일(consultApi '들어온 곳')이 같은 값을 쓴다.
//  - 개인정보처리방침 '자동 수집 — 유입경로(UTM·referrer)' 범위 안의 값만 담는다.
const UTM_KEY = 'miraeBusinessDiagnosisUtm'

export type StoredUtm = {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
  utmTerm?: string
  referrer?: string
  landingPath?: string
}

/** 앱 안 브라우저 — 카톡·네이버 앱 등은 referrer 를 비워 보내서 이름으로 가려낸다 */
function inAppSource(): string | null {
  const ua = navigator.userAgent
  if (/KAKAOTALK/i.test(ua)) return 'kakaotalk'
  if (/NAVER\(inapp/i.test(ua)) return 'naver-app'
  if (/Instagram/i.test(ua)) return 'instagram'
  if (/Barcelona/i.test(ua)) return 'threads'
  if (/FBAN|FBAV/i.test(ua)) return 'facebook'
  return null
}

export function captureUtmOnce(): StoredUtm {
  const existing = loadUtm()
  if (existing) return existing
  let utm: StoredUtm = {}
  try {
    const q = new URLSearchParams(window.location.search)
    const referrer = document.referrer || undefined
    utm = {
      utmSource: q.get('utm_source') ?? undefined,
      utmMedium: q.get('utm_medium') ?? undefined,
      utmCampaign: q.get('utm_campaign') ?? undefined,
      utmContent: q.get('utm_content') ?? undefined,
      utmTerm: q.get('utm_term') ?? undefined,
      referrer,
      landingPath: window.location.pathname + window.location.search,
    }
    // UTM 없으면 referrer 기반 분류
    if (!utm.utmSource) {
      if (!referrer) utm.utmSource = inAppSource() ?? 'direct'
      else {
        try {
          const host = new URL(referrer).hostname
          utm.utmSource = host.includes(window.location.hostname) ? 'internal' : host || 'unknown'
        } catch {
          utm.utmSource = 'unknown'
        }
      }
    }
    localStorage.setItem(UTM_KEY, JSON.stringify(utm))
  } catch {
    /* noop */
  }
  return utm
}

export function loadUtm(): StoredUtm | null {
  try {
    const raw = localStorage.getItem(UTM_KEY)
    return raw ? (JSON.parse(raw) as StoredUtm) : null
  } catch {
    return null
  }
}

const NAMES: [RegExp, string][] = [
  [/youtu/i, '유튜브'],
  [/blog\.naver/i, '네이버 블로그'],
  [/naver/i, '네이버'],
  [/google/i, '구글'],
  [/kakao/i, '카카오톡'],
  [/daum/i, '다음'],
  [/instagram/i, '인스타그램'],
  [/threads/i, '스레드'],
  [/facebook|^fb\./i, '페이스북'],
  [/bing/i, '빙'],
  [/chatgpt|openai/i, 'ChatGPT'],
  [/perplexity/i, '퍼플렉시티'],
]

/** 상담 메일에 붙는 한 줄 — 예: '유튜브 · 처음 본 페이지 /business-services' */
export function landingLabel(): string {
  const u = loadUtm()
  if (!u?.utmSource) return ''
  const s = u.utmSource
  const name =
    s === 'direct' ? '주소로 바로 들어옴(즐겨찾기 · 문자 · 카톡 PC 등)'
    : s === 'internal' || s === 'unknown' ? '알 수 없음'
    : (NAMES.find(([re]) => re.test(s))?.[1] ?? s)
  const campaign = u.utmCampaign ? ` (${u.utmCampaign})` : ''
  const page = (u.landingPath ?? '').split('?')[0]
  return `${name}${campaign}${page ? ` · 처음 본 페이지 ${page}` : ''}`.slice(0, 200)
}
