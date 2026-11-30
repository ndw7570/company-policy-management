import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './Button'
import s from './Overlay.module.css'

type Props = {
  open: boolean
  title: string
  confirmLabel: string
  tone?: 'primary' | 'danger'
  children: ReactNode
  onConfirm: () => void
  onCancel: () => void
}

// 되돌릴 수 없는 동작(확정 · 폐기 · 발송 · 강제 해제) 확인. 가안에 없던 부품이라 카드 모양을 빌렸다(00 A6)
export function ConfirmDialog({ open, title, confirmLabel, tone = 'primary', children, onConfirm, onCancel }: Props) {
  const tid = useId()
  const did = useId()
  const box = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    // 첫 포커스를 「취소」에: 실수로 Enter 를 눌러도 되돌릴 수 없는 동작이 실행되지 않게
    cancelRef.current?.focus()
    return () => opener?.focus()
  }, [open])

  if (!open) return null

  const trap = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onCancel(); return }
    if (e.key !== 'Tab') return
    const items = box.current?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    if (!items || items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  return (
    <div className={s.backdrop}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={tid} aria-describedby={did} className={s.dialog} onKeyDown={trap}>
        <h2 id={tid} className={s.dialogTitle}>{title}</h2>
        <div id={did} className={s.dialogBody}>{children}</div>
        <div className={s.dialogActions}>
          <Button ref={cancelRef} onClick={onCancel}>취소</Button>
          <Button variant={tone} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
