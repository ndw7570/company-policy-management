import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: LucideIcon
  /** 필수: 아이콘만 있는 버튼은 이름이 없으면 스크린리더에서 「버튼」으로만 들린다 */
  label: string
  variant?: 'default' | 'primary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

// 정사각(square). 아이콘 크기는 버튼 크기에 따라 14 · 16 · 20(DESIGN.md §6.1)
const ICON = { sm: 14, md: 16, lg: 20 } as const

export function IconButton({ icon, label, size = 'md', ...rest }: Props) {
  return (
    <Button {...rest} size={size} square aria-label={label} title={label}>
      <Icon icon={icon} size={ICON[size]} />
    </Button>
  )
}
