import { useId, type ComponentPropsWithRef, type MouseEvent, type ReactNode } from 'react'
import { Button as UiButton } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import s from './Button.module.css'

// v6: 뼈대는 shadcn Button, 색 · 반경은 IXDE 토큰(tailwind.css 의 테마 변수). 바깥 사용법은 v5 와 같다.
// 크기 3단(DESIGN.md §6.1): sm 24(표 행 안 · 인라인) · md 32(기본, 입력과 같은 줄) · lg 48(화면 끝 주 동작 · 터치)
type Props = Omit<ComponentPropsWithRef<'button'>, 'disabled'> & {
  variant?: 'default' | 'primary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  /** 아이콘만 있는 정사각 버튼(IconButton 이 켠다) */
  square?: boolean
  /** 주면 비활성. 왜 못 누르는지 버튼 옆에 글자로 보인다(가안은 투명도만 있어 이유를 알 수 없었다) */
  disabledReason?: string
  loading?: boolean
  icon?: ReactNode
}

const UI_VARIANT = { default: 'outline', primary: 'default', danger: 'outline' } as const
// shadcn 크기 이름 → 우리 높이. lg 는 shadcn 36 이 아니라 48 이라 클래스로 덮는다
const UI_SIZE = { sm: 'xs', md: 'default', lg: 'lg' } as const
const UI_SIZE_SQUARE = { sm: 'icon-xs', md: 'icon', lg: 'icon-lg' } as const
const SIZE_CLASS = {
  sm: '[font:var(--text-caption)]',
  md: '',
  lg: 'h-[var(--control-lg)] px-4 [font:var(--text-body-strong)]',
} as const

export function Button({ variant = 'default', size = 'md', square, disabledReason, loading, icon, children, onClick, type = 'button', className, ...rest }: Props) {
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
      size={square ? UI_SIZE_SQUARE[size] : UI_SIZE[size]}
      data-variant={variant}
      data-size={size}
      className={cn(
        SIZE_CLASS[size],
        square && size === 'lg' && 'size-[var(--control-lg)]',
        variant === 'primary' && 'font-bold',
        variant === 'danger' && 'border-[var(--c-button-text-danger)] text-[var(--c-button-text-danger)] hover:bg-[var(--c-button-fill-danger-hover)] hover:text-[var(--c-button-text-danger)]',
        disabledReason && 'cursor-not-allowed border-border bg-[var(--c-button-fill-disabled)] text-[var(--c-button-text-disabled)] hover:bg-[var(--c-button-fill-disabled)] hover:text-[var(--c-button-text-disabled)]',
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
