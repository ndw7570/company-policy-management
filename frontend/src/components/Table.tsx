import { useEffect, useRef, useState, type ReactNode } from 'react'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import s from './Data.module.css'

type Column = { key: string; label: string; numeric?: boolean }
type Row = { id: string; cells: Record<string, ReactNode>; selected?: boolean }

// v6: 칸은 shadcn Table 부품, 바깥 상자(가로 스크롤 · 가장자리 신호 · 키보드로 닿는 region)는 그대로.
// 가안 표 + .ink(신구 대조 짙은 머리). 행마다 「열기」 버튼 대신 명칭을 링크로 넣는 것을 권한다
export function Table({ caption, columns, rows, variant = 'default' }: { caption: string; columns: Column[]; rows: Row[]; variant?: 'default' | 'ink' }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ left: false, right: false })
  // 좁은 화면에서 잘린 열이 있다는 걸 가장자리 그림자로 알린다. 스크롤 · 창 크기가 바뀔 때마다 다시 잰다
  const measure = () => {
    const el = scroller.current
    if (!el) return
    const left = el.scrollLeft > 1
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }))
  }
  useEffect(() => {
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [])
  const head = variant === 'ink' ? 'bg-[var(--gray-90)] text-[var(--white)]' : 'bg-[var(--c-table-head-fill)] text-[var(--c-table-head-text)]'
  return (
    <div className={s.tableWrap} data-more-left={more.left} data-more-right={more.right}>
      {/* 좁은 화면에서 페이지 전체가 아니라 표만 가로로 스크롤되게(WCAG 1.4.10). 스크롤 영역은 키보드로 닿아야 해서 tabIndex */}
      <div ref={scroller} className={s.tableScroll} role="region" aria-label={caption} tabIndex={0} onScroll={measure}>
        <table data-variant={variant} className="w-full min-w-max border-collapse bg-[var(--color-bg-surface)] [font:var(--text-body)]">
          <caption className="sr-only">{caption}</caption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((c) => (
                <TableHead key={c.key} scope="col" data-numeric={c.numeric || undefined}
                  className={cn('h-auto px-2 py-2 font-bold', head, c.numeric && 'text-right')}>{c.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              // 선택 면(회색)만으로는 흰 바탕과 대비가 약해 글자를 굵게 함께 바꾼다. 한쪽 막대는 쓰지 않는다(impeccable 금지 패턴)
              <TableRow key={r.id} aria-selected={r.selected || undefined}
                className={cn('border-[var(--c-table-border)] hover:bg-[var(--c-table-row-hover-fill)]', r.selected && 'bg-[var(--c-table-row-selected-fill)] font-bold hover:bg-[var(--c-table-row-selected-fill)]')}>
                {columns.map((c) => (
                  <TableCell key={c.key} data-numeric={c.numeric || undefined} className={cn('p-2', c.numeric && 'num text-right')}>{r.cells[c.key]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </table>
      </div>
    </div>
  )
}
