// 상담 신청 창 열고 닫기 + '어느 버튼에서 열었는지' — 상담 메일의 '누른 버튼' 한 줄이 된다.
import { useCallback, useState } from 'react'

export function useConsult() {
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState('')
  const openFrom = useCallback((p: string) => {
    setPlace(p)
    setOpen(true)
  }, [])
  const close = useCallback(() => setOpen(false), [])
  return { open, place, openFrom, close }
}
