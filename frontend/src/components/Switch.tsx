import { useId } from 'react'
import { Switch as UiSwitch } from '@/components/ui/switch'
import s from './Choice.module.css'

type Props = { label: string; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; onCheckedChange?: (v: boolean) => void; description?: string }

// 켜고 끄는 설정(알림 받기 · 비공개 전환)에만 쓴다. 양자택일이면 라디오, 여러 개 고르면 체크박스(DESIGN.md §부품).
// 켜짐 색은 gray-90: 입력 상태는 브랜드 신호가 아니다(06 §3-6)
export function Switch({ label, description, onCheckedChange, ...rest }: Props) {
  const id = useId()
  const descId = description ? `${id}-d` : undefined
  return (
    <div className={s.opt}>
      <UiSwitch id={id} aria-describedby={descId} {...rest} onCheckedChange={onCheckedChange}
        className="data-[state=checked]:bg-[var(--gray-90)]" />
      <label htmlFor={id} className={s.text}>{label}</label>
      {description && <span id={descId} className={s.count}>{description}</span>}
    </div>
  )
}
