import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Checkbox as UiCheckbox } from '@/components/ui/checkbox'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { Icon } from './Icon'
import s from './Data.module.css'

type Column = { key: string; label: string; numeric?: boolean; sortable?: boolean }
type Row = { id: string; cells: Record<string, ReactNode>; selected?: boolean; /** 행 이름(선택 체크박스 이름에 쓴다). 없으면 첫 칸 글자 */ name?: string }
export type Sort = { key: string; dir: 'asc' | 'desc' }

type Props = {
  caption: string; columns: Column[]; rows: Row[]; variant?: 'default' | 'ink'
  /** 정렬: 머리 버튼을 누르면 onSort(key, 다음 방향). 정렬 자체(데이터 순서)는 바깥이 한다 */
  sort?: Sort; onSort?: (next: Sort) => void
  /** 일괄 선택: 첫 열에 체크박스. 선택된 id 는 바깥이 쥔다 */
  selectedIds?: string[]; onSelectionChange?: (ids: string[]) => void
  /** 선택이 있을 때 표 위에 보이는 동작 묶음 */
  bulkActions?: ReactNode
}

const CHECKBOX = 'data-[state=checked]:border-[var(--gray-90)] data-[state=checked]:bg-[var(--gray-90)] data-[state=checked]:text-[var(--white)] data-[state=indeterminate]:border-[var(--gray-90)] data-[state=indeterminate]:bg-[var(--gray-90)] data-[state=indeterminate]:text-[var(--white)]'

// v6: 칸은 shadcn Table 부품, 바깥 상자(가로 스크롤 · 가장자리 신호 · 키보드로 닿는 region)는 그대로.
// v9(데이터 그리드): 정렬(aria-sort) · 일괄 선택(첫 열 체크박스 + 전체 선택 + 「n건 선택」 도구줄).
// 가안 표 + .ink(신구 대조 짙은 머리). 행마다 「열기」 버튼 대신 명칭을 링크로 넣는 것을 권한다
export function Table({ caption, columns, rows, variant = 'default', sort, onSort, selectedIds, onSelectionChange, bulkActions }: Props) {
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
  const selectable = Boolean(onSelectionChange)
  const picked = new Set(selectedIds ?? [])
  const allOn = rows.length > 0 && rows.every((r) => picked.has(r.id))
  const someOn = !allOn && rows.some((r) => picked.has(r.id))
  const toggleAll = () => onSelectionChange?.(allOn ? [] : rows.map((r) => r.id))
  const toggle = (id: string) => onSelectionChange?.(picked.has(id) ? [...picked].filter((x) => x !== id) : [...picked, id])
  const nameOf = (r: Row) => r.name ?? String(r.cells[columns[0].key] ?? r.id)
  const nextDir = (key: string): Sort['dir'] => (sort?.key === key && sort.dir === 'asc' ? 'desc' : 'asc')

  return (
    <div className={s.tableWrap} data-more-left={more.left} data-more-right={more.right}>
      {selectable && picked.size > 0 && (
        <div role="toolbar" aria-label="선택한 행 동작" className="mb-2 flex items-center gap-2 rounded-[var(--radius-control)] bg-[var(--c-table-row-selected-fill)] px-3 py-2 [font:var(--text-body-strong)]">
          <span role="status">{picked.size}건 선택</span>
          <span className="flex-1" />
          {bulkActions}
        </div>
      )}
      {/* 좁은 화면에서 페이지 전체가 아니라 표만 가로로 스크롤되게(WCAG 1.4.10). 스크롤 영역은 키보드로 닿아야 해서 tabIndex */}
      <div ref={scroller} className={s.tableScroll} role="region" aria-label={caption} tabIndex={0} onScroll={measure}>
        <table data-variant={variant} className="w-full min-w-max border-collapse bg-[var(--color-bg-surface)] [font:var(--text-body)]">
          <caption className="sr-only">{caption}</caption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {selectable && (
                <TableHead scope="col" className={cn('h-auto w-8 px-2 py-2', head)}>
                  <UiCheckbox aria-label="전체 선택" checked={allOn ? true : someOn ? 'indeterminate' : false} onCheckedChange={toggleAll} className={CHECKBOX} />
                </TableHead>
              )}
              {columns.map((c) => {
                const active = sort?.key === c.key
                return (
                  <TableHead key={c.key} scope="col" data-numeric={c.numeric || undefined}
                    aria-sort={c.sortable ? (active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                    className={cn('h-auto px-2 py-2 font-bold', head, c.numeric && 'text-right')}>
                    {c.sortable && onSort ? (
                      // 머리 글자 전체가 버튼: 지금 방향을 아이콘으로, 다음 방향은 aria-sort 가 바뀌어 알린다
                      <button type="button" onClick={() => onSort({ key: c.key, dir: nextDir(c.key) })}
                        className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-transparent p-0 font-bold text-inherit">
                        {c.label}
                        <Icon icon={active ? (sort!.dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown} size={14} />
                      </button>
                    ) : c.label}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const on = r.selected || picked.has(r.id)
              return (
                // 선택 면(회색)만으로는 흰 바탕과 대비가 약해 글자를 굵게 함께 바꾼다. 한쪽 막대는 쓰지 않는다(impeccable 금지 패턴)
                <TableRow key={r.id} aria-selected={on || undefined}
                  className={cn('border-[var(--c-table-border)] hover:bg-[var(--c-table-row-hover-fill)]', on && 'bg-[var(--c-table-row-selected-fill)] font-bold hover:bg-[var(--c-table-row-selected-fill)]')}>
                  {selectable && (
                    <TableCell className="w-8 px-2 py-2">
                      <UiCheckbox aria-label={`${nameOf(r)} 선택`} checked={picked.has(r.id)} onCheckedChange={() => toggle(r.id)} className={CHECKBOX} />
                    </TableCell>
                  )}
                  {columns.map((c) => (
                    <TableCell key={c.key} data-numeric={c.numeric || undefined} className={cn('p-2', c.numeric && 'num text-right')}>{r.cells[c.key]}</TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableBody>
        </table>
      </div>
    </div>
  )
}
