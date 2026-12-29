/** 연락할 수 있는 연락처인가 — 전화번호(02-123-4567 부터)나 이메일. '010-' 만 남은 칸을 그대로 보내면 연락을 드릴 수가 없다.
 *  ⚠️ 서버(api/consult.ts 의 reachable)도 같은 기준이다 — 여기를 고치면 같이 고칠 것 */
export function contactProblem(value: string): string {
  if (/[^\s@/]+@[^\s@/]+\.[^\s@/]{2,}/.test(value)) return ''
  const digits = value.replace(/\D/g, '')
  const min = digits.startsWith('010') ? 11 : digits.startsWith('01') ? 10 : 9
  return digits.length >= min ? '' : '연락처를 끝까지 적어 주세요. 예: 010-1234-5678'
}
