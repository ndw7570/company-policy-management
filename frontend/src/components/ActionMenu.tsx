import { MoreHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from './Button'
import { Icon } from './Icon'

export type ActionItem = { label: string; onSelect: () => void; danger?: boolean; icon?: ReactNode } | 'separator'

type Props = { label: string; items: ActionItem[]; trigger?: ReactNode }

// 한 행 · 한 카드에 붙는 보조 동작 묶음(복제 · 내보내기 · 폐기). 주 동작은 버튼으로 밖에 두고, 여기엔 2차 동작만 넣는다.
// shadcn DropdownMenu(Radix): 화살표로 이동, Esc 로 닫힘, 포커스는 열었던 버튼으로 돌아간다. 열림 모션은 ui 기본(motion-quick 계열)
export function ActionMenu({ label, items, trigger }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger ?? <Button aria-label={label} icon={<Icon icon={MoreHorizontal} />} />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label={label}>
        {items.map((it, i) =>
          it === 'separator' ? <DropdownMenuSeparator key={i} /> : (
            <DropdownMenuItem key={it.label} onSelect={it.onSelect} variant={it.danger ? 'destructive' : 'default'}>
              {it.icon}{it.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
