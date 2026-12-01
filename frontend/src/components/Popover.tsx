import { useId, type ReactElement, type ReactNode } from 'react'
import { Popover as UiPopover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

type Props = { title: string; trigger: ReactElement; children: ReactNode; align?: 'start' | 'center' | 'end' }

// 버튼 옆에 작은 판을 띄운다(필터 조건 · 설명 · 작은 폼). 길거나 되돌릴 수 없는 일은 대화상자로.
// shadcn Popover(Radix): Esc · 바깥 클릭으로 닫히고 포커스가 버튼으로 돌아간다. 제목은 aria-labelledby 로 이름이 된다
export function Popover({ title, trigger, children, align = 'start' }: Props) {
  const id = useId()
  return (
    <UiPopover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={align} aria-labelledby={id} className="w-auto min-w-64 p-3">
        <h3 id={id} className="m-0 mb-2 [font:var(--text-heading)]">{title}</h3>
        <div className="[font:var(--text-body)]">{children}</div>
      </PopoverContent>
    </UiPopover>
  )
}
