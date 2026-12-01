import type { ReactNode } from 'react'
import { Tabs as UiTabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Item = { id: string; label: string; count?: number; panel: ReactNode }

// v6: shadcn Tabs(Radix: 화살표 · Home · End, 고른 탭만 Tab 순서). 밑줄형(line)으로 IXDE 활성 인덱스 = 굵은 먹 글자 + 주황 밑줄
// (주황 글자 orange-70 은 흰 바탕 4.1:1 이라 본문 크기에서 AA 미달 → 주황은 밑줄에만).
// 가안은 「본문 · 판 이력 3」을 배지로 나열해 탭인지 알 수 없었다
export function Tabs({ label, items, defaultId }: { label: string; items: Item[]; defaultId?: string }) {
  return (
    <UiTabs defaultValue={defaultId ?? items[0].id}>
      <TabsList variant="line" aria-label={label}>
        {items.map((t) => (
          <TabsTrigger key={t.id} value={t.id}
            className="data-[state=active]:text-[var(--color-text)] data-[state=active]:font-bold after:bg-[var(--orange-70)]">
            {t.label}
            {t.count != null && <>{' '}<span>{t.count}</span></>}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((t) => (
        <TabsContent key={t.id} value={t.id} tabIndex={0} className="pt-3 [font:var(--text-body)]">{t.panel}</TabsContent>
      ))}
    </UiTabs>
  )
}
