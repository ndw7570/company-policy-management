import { useId, type ComponentPropsWithRef, type MouseEvent, type ReactNode } from 'react'
import s from './Button.module.css'

// React 19: ref 가 일반 속성이라 forwardRef 없이 ...rest 로 button 까지 간다(ConfirmDialog 첫 포커스용)
type Props = Omit<ComponentPropsWithRef<'button'>, 'disabled'> & {
  variant?: 'default' | 'primary' | 'danger'
  /** 주면 비활성. 왜 못 누르는지 버튼 옆에 글자로 보인다(가안은 투명도만 있어 이유를 알 수 없었다) */
  disabledReason?: string
  loading?: boolean
  icon?: ReactNode
}

export function Button({ variant = 'default', disabledReason, loading, icon, children, onClick, type = 'button', className, ...rest }: Props) {
  const reasonId = useId()
  const blocked = Boolean(disabledReason) || Boolean(loading)
  // disabled 속성 대신 aria-disabled: 키보드 포커스가 남아야 이유를 들을 수 있다
  const handle = (e: MouseEvent<HTMLButtonElement>) => {
    if (blocked) { e.preventDefault(); return }
    onClick?.(e)
  }
  const button = (
    <button
      {...rest}
      type={type}
      className={[s.btn, className].filter(Boolean).join(' ')}
      data-variant={variant}
      aria-disabled={disabledReason ? true : undefined}
      aria-busy={loading ? true : undefined}
      aria-describedby={disabledReason ? reasonId : rest['aria-describedby']}
      onClick={handle}
    >
      {icon}
      {children}
    </button>
  )
  if (!disabledReason) return button
  return (
    <span className={s.wrap}>
      {button}
      <span id={reasonId} className={s.reason}>{disabledReason}</span>
    </span>
  )
}
