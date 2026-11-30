import type { ReactNode } from 'react'
import s from './Data.module.css'

type Column = { key: string; label: string; numeric?: boolean }
type Row = { id: string; cells: Record<string, ReactNode>; selected?: boolean }

// 가안 table(13px · 머리 회색 600) + .ink(신구 대조 남색 머리). 행마다 「열기」 버튼 대신 명칭을 링크로 넣는 것을 권한다
export function Table({ caption, columns, rows, variant = 'default' }: { caption: string; columns: Column[]; rows: Row[]; variant?: 'default' | 'ink' }) {
  return (
    <table className={s.table} data-variant={variant}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>{columns.map((c) => <th key={c.key} scope="col" data-numeric={c.numeric || undefined}>{c.label}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} aria-selected={r.selected || undefined}>
            {columns.map((c) => (
              <td key={c.key} data-numeric={c.numeric || undefined} className={c.numeric ? 'num' : undefined}>{r.cells[c.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
