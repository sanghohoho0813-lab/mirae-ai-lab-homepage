/** 연락할 수 있는 연락처인가 — 전화번호(02-123-4567 부터, 대표번호는 1588-1234)나 이메일. '010-' 만 남은 칸을 그대로 보내면 연락을 드릴 수가 없다.
 *  ⚠️ 서버(api/consult.ts 의 reachable)도 같은 기준이다 — 여기를 고치면 같이 고칠 것 */
export function contactProblem(value: string): string {
  if (/[^\s@/]+@[^\s@/]+\.[^\s@/]{2,}/.test(value)) return ''
  const digits = value.replace(/\D/g, '')
  const min = digits.startsWith('010') ? 11 : digits.startsWith('01') ? 10 : /^1[568]/.test(digits) ? 8 : 9
  return digits.length >= min ? '' : '연락처를 끝까지 적어 주세요. 예: 010-1234-5678'
}

/** 칸에 미리 적힌 '010-' 을 지우지 않고 이메일을 적은 경우 이메일만 남긴다('010-name@…' 로는 답장이 가지 않는다) */
export function cleanContact(value: string): string {
  const v = value.trim()
  return v.match(/^010-\s*([^\s@/]+@[^\s@/]+\.[^\s@/]{2,})$/)?.[1] ?? v
}
