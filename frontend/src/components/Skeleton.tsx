import { Skeleton as UiSkeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

type Props = { lines?: number; label?: string; className?: string }

// 불러오는 동안 자리를 잡아 두는 회색 막대. 스크린리더에는 「불러오는 중」 한 번만 알리고 막대는 숨긴다.
// 깜빡임은 shadcn 기본(animate-pulse)이며 prefers-reduced-motion 이면 global.css 가 멈춘다
export function Skeleton({ lines = 3, label = '불러오는 중', className }: Props) {
  return (
    <div role="status" aria-live="polite" className={cn('flex flex-col gap-2', className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, i) => (
        <UiSkeleton key={i} aria-hidden="true" className={cn('h-[var(--space-4)] rounded-[var(--radius-control)] bg-[var(--gray-10)]', i === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </div>
  )
}
