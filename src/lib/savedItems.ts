// 찜(좋아요)·장바구니 — localStorage 기반 (비회원 포함 즉시 사용, 서버 불필요).
// 상품 식별은 slug. 변경 시 커스텀 이벤트로 모든 구독 컴포넌트 동기화.
import { useMemo, useSyncExternalStore } from 'react'

const LIKES_KEY = 'mirae:likes:v1'
const CART_KEY = 'mirae:cart:v1'
const EVENT = 'mirae:saved-changed'
/** 저장소를 막아 둔 브라우저(쿠키 차단)용 — 담기를 눌러도 반응이 없던 것을, 이 화면을 보는 동안은 기억하게 */
const memory: Record<string, string> = {}

function rawOf(key: string): string {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return memory[key] ?? ''
  }
}

function read(key: string): string[] {
  try {
    const raw = rawOf(key)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function write(key: string, slugs: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(slugs))
  } catch {
    memory[key] = JSON.stringify(slugs)
  }
  window.dispatchEvent(new CustomEvent(EVENT))
}

export const getLikes = () => read(LIKES_KEY)
export const getCart = () => read(CART_KEY)

/** 토글 후 현재 포함 여부 반환 */
export function toggleLike(slug: string): boolean {
  const cur = getLikes()
  const has = cur.includes(slug)
  write(LIKES_KEY, has ? cur.filter((s) => s !== slug) : [...cur, slug])
  return !has
}

export function toggleCart(slug: string): boolean {
  const cur = getCart()
  const has = cur.includes(slug)
  write(CART_KEY, has ? cur.filter((s) => s !== slug) : [...cur, slug])
  return !has
}

/** 찜·장바구니 실시간 구독 훅 */
export function useSavedItems(): { likes: string[]; cart: string[] } {
  // 저장된 글 그대로를 비교 값으로 쓴다(바뀐 게 없으면 다시 그리지 않게). 빌드 때 미리 그릴 때는 빈 목록
  const raw = useSyncExternalStore(subscribe, () => `${rawOf(LIKES_KEY)}\n${rawOf(CART_KEY)}`, () => '\n')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => (raw === '\n' ? { likes: [], cart: [] } : { likes: getLikes(), cart: getCart() }), [raw])
}

function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify)
  window.addEventListener('storage', notify)
  return () => {
    window.removeEventListener(EVENT, notify)
    window.removeEventListener('storage', notify)
  }
}
