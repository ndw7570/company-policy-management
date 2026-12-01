import type { ReactNode } from 'react'
import { Inbox, type LucideIcon } from 'lucide-react'
import { Icon } from './Icon'

type Props = { title: string; description?: string; action?: ReactNode; icon?: LucideIcon }

// 목록이 비었을 때 「없음」 대신 다음 행동을 준다(검색 결과 없음 → 조건 바꾸기, 안건 없음 → 새 안건).
// 큰 그림 · 일러스트 없이 아이콘 하나 · 제목 · 한 줄 설명 · 버튼 하나. 색은 무채색(상태색 아님)
export function EmptyState({ title, description, action, icon = Inbox }: Props) {
  return (
    <div role="status" className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      <span className="text-[var(--color-text-muted)]"><Icon icon={icon} size={28} /></span>
      <p className="m-0 [font:var(--text-heading)]">{title}</p>
      {description && <p className="m-0 max-w-[36em] text-[var(--color-text-muted)] [font:var(--text-body)]">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
