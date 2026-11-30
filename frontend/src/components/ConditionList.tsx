import type { ReactNode } from 'react'
import s from './Data.module.css'

type Item = { state: 'ok' | 'fail' | 'wait'; text: ReactNode; hint?: ReactNode }
const MARK = { ok: ['✓', '충족: '], fail: ['✕', '미충족: '], wait: ['○', '대기: '] } as const

// 가안 .chk .ok .ng — 화면 설계서 공통 부품 「조건 체크 목록」(승인 · 검수 · 들여오기)
export function ConditionList({ items }: { items: Item[] }) {
  return (
    <ul className={s.chk}>
      {items.map((it, i) => (
        <li key={i} data-state={it.state}>
          <span className={s.mark} aria-hidden="true">{MARK[it.state][0]}</span>
          <span>
            <span className="sr-only">{MARK[it.state][1]}</span>{it.text}
            {it.hint && <span className={s.hint}>{it.hint}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
