import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: LucideIcon
  /** 필수: 아이콘만 있는 버튼은 이름이 없으면 스크린리더에서 「버튼」으로만 들린다 */
  label: string
  variant?: 'default' | 'primary' | 'danger'
}

export function IconButton({ icon, label, ...rest }: Props) {
  return (
    <Button {...rest} aria-label={label} title={label}>
      <Icon icon={icon} />
    </Button>
  )
}
