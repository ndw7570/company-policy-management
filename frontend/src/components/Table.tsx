import { useEffect, useRef, useState, type ReactNode } from 'react'
import s from './Data.module.css'

type Column = { key: string; label: string; numeric?: boolean }
type Row = { id: string; cells: Record<string, ReactNode>; selected?: boolean }

// 가안 table(13px · 머리 회색 600) + .ink(신구 대조 남색 머리). 행마다 「열기」 버튼 대신 명칭을 링크로 넣는 것을 권한다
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
  return (
    <div className={s.tableWrap} data-more-left={more.left} data-more-right={more.right}>
      {/* 좁은 화면에서 페이지 전체가 아니라 표만 가로로 스크롤되게(WCAG 1.4.10). 스크롤 영역은 키보드로 닿아야 해서 tabIndex */}
      <div ref={scroller} className={s.tableScroll} role="region" aria-label={caption} tabIndex={0} onScroll={measure}>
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
      </div>
    </div>
  )
}
