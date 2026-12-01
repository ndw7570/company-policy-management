import { useId, type ComponentPropsWithRef, type MouseEvent, type ReactNode } from 'react'
import { Button as UiButton } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import s from './Button.module.css'

// v6: 뼈대는 shadcn Button, 색 · 반경은 IXDE 토큰(tailwind.css 의 테마 변수). 바깥 사용법은 v5 와 같다
type Props = Omit<ComponentPropsWithRef<'button'>, 'disabled'> & {
  variant?: 'default' | 'primary' | 'danger'
  /** 주면 비활성. 왜 못 누르는지 버튼 옆에 글자로 보인다(가안은 투명도만 있어 이유를 알 수 없었다) */
  disabledReason?: string
  loading?: boolean
  icon?: ReactNode
}

const UI_VARIANT = { default: 'outline', primary: 'default', danger: 'outline' } as const

export function Button({ variant = 'default', disabledReason, loading, icon, children, onClick, type = 'button', className, ...rest }: Props) {
  const reasonId = useId()
  const blocked = Boolean(disabledReason) || Boolean(loading)
  // disabled 속성 대신 aria-disabled: 키보드 포커스가 남아야 이유를 들을 수 있다
  const handle = (e: MouseEvent<HTMLButtonElement>) => {
    if (blocked) { e.preventDefault(); return }
    onClick?.(e)
  }
  const button = (
    <UiButton
      {...rest}
      type={type}
      variant={UI_VARIANT[variant]}
      data-variant={variant}
      className={cn(
        variant === 'primary' && 'font-bold',
        variant === 'danger' && 'border-destructive text-destructive hover:bg-[var(--color-danger-hover-bg)] hover:text-destructive',
        disabledReason && 'cursor-not-allowed border-border bg-[var(--color-disabled-bg)] text-[var(--color-disabled-text)] hover:bg-[var(--color-disabled-bg)] hover:text-[var(--color-disabled-text)]',
        loading && 'cursor-progress',
        className,
      )}
      aria-disabled={disabledReason ? true : undefined}
      aria-busy={loading ? true : undefined}
      aria-describedby={disabledReason ? reasonId : rest['aria-describedby']}
      onClick={handle}
    >
      {icon}
      {children}
    </UiButton>
  )
  if (!disabledReason) return button
  return (
    <span className={s.wrap}>
      {button}
      <span id={reasonId} className={s.reason}>{disabledReason}</span>
    </span>
  )
}
