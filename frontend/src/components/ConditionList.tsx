import { Check, Circle, X, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import s from './Data.module.css'

type Item = { state: 'ok' | 'fail' | 'wait'; text: ReactNode; hint?: ReactNode }
// ✓ ✕ ○ 글자 기호 대신 아이콘 한 벌(impeccable craft-floor: 유니코드 기호를 아이콘 체계로 쓰지 않는다)
const MARK: Record<Item['state'], [LucideIcon, string]> = { ok: [Check, '충족: '], fail: [X, '미충족: '], wait: [Circle, '대기: '] }

// 가안 .chk .ok .ng — 화면 설계서 공통 부품 「조건 체크 목록」(승인 · 검수 · 들여오기)
export function ConditionList({ items }: { items: Item[] }) {
  return (
    <ul className={s.chk}>
      {items.map((it, i) => (
        <li key={i} data-state={it.state}>
          <span className={s.mark}><Icon icon={MARK[it.state][0]} /></span>
          <span>
            <span className="sr-only">{MARK[it.state][1]}</span>{it.text}
            {it.hint && <span className={s.hint}>{it.hint}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
