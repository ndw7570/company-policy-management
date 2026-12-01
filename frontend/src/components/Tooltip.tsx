import type { ReactElement } from 'react'
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

type Props = { text: string; children: ReactElement }

// v6: shadcn Tooltip(Radix). 포커스로도 열리고, Esc 로 닫히고, 위로 옮겨도 유지된다(WCAG 1.4.13). 열리면 aria-describedby 로 연결
export function Tooltip({ text, children }: Props) {
  return (
    <TooltipProvider delayDuration={200}>
      <UiTooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent className="bg-[var(--color-tooltip-bg)] text-[var(--color-tooltip-text)] [font:var(--text-caption)]">{text}</TooltipContent>
      </UiTooltip>
    </TooltipProvider>
  )
}
