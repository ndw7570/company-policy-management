import type { ReactNode } from 'react'
import { Accordion as UiAccordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

type Item = { id: string; title: string; body: ReactNode }

// 길이가 긴 보조 내용(별표 · 부칙 · 자주 묻는 질문)을 접어 둔다. 본문 조문은 접지 않는다(읽기 흐름을 끊는다).
// 한 번에 여러 개 열 수 있고(type multiple), 열림 모션은 shadcn 기본 높이 전환
export function Accordion({ label, items, defaultOpen = [] }: { label: string; items: Item[]; defaultOpen?: string[] }) {
  return (
    <UiAccordion type="multiple" defaultValue={defaultOpen} aria-label={label} className="rounded-[var(--radius-card)] border border-[var(--color-border)] px-3">
      {items.map((it) => (
        <AccordionItem key={it.id} value={it.id}>
          <AccordionTrigger className="[font:var(--text-body-strong)] hover:no-underline">{it.title}</AccordionTrigger>
          <AccordionContent className="[font:var(--text-body)]">{it.body}</AccordionContent>
        </AccordionItem>
      ))}
    </UiAccordion>
  )
}
