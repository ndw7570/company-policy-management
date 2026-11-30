import { cloneElement, useId, useState, type KeyboardEvent, type ReactElement } from 'react'
import s from './Overlay.module.css'

type Props = { text: string; children: ReactElement<{ 'aria-describedby'?: string }> }

// 마우스로만 열리는 툴팁은 키보드 사용자가 못 본다 → 포커스로도 열고, Esc 로 닫고, 위로 옮겨도 유지(WCAG 1.4.13)
export function Tooltip({ text, children }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
  return (
    <span className={s.tipWrap} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onKeyDown={key}>
      {cloneElement(children, { 'aria-describedby': open ? id : undefined })}
      {open && <span role="tooltip" id={id} className={s.tip}>{text}</span>}
    </span>
  )
}
