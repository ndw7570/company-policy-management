import { useId, type ReactNode } from 'react'
import { Card as UiCard } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Props = { title?: string; headingLevel?: 2 | 3 | 4; children: ReactNode; emphasis?: boolean }

// v6: shadcn Card 상자 + IXDE(선 1px · 반경 8 · 안쪽 12). 제목이 있으면 그 이름의 영역(region)이 된다.
// shadcn Card 는 세로 flex 라 안쪽 버튼이 폭 전체로 늘어난다 → 내용은 한 겹 감싸 원래 폭을 지킨다
export function Card({ title, headingLevel = 2, children, emphasis }: Props) {
  const id = useId()
  const H = `h${headingLevel}` as const
  const box = cn('gap-2 rounded-[var(--radius-card)] p-3 py-3 shadow-none ring-0 border border-[var(--color-border)]', emphasis && 'border-[var(--color-current-article-border)]')
  if (!title) return <UiCard className={box} data-emphasis={emphasis || undefined}><div>{children}</div></UiCard>
  return (
    <UiCard className={box} role="region" aria-labelledby={id} data-emphasis={emphasis || undefined}>
      <H id={id} className="m-0 [font:var(--text-heading)]">{title}</H>
      <div>{children}</div>
    </UiCard>
  )
}
