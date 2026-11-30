import type { ReactNode } from 'react'
import s from './Badge.module.css'

// 색은 축 안에서만 뜻을 가진다(01_토큰 §2). 축을 타입으로 받아 「확정 = 개정 = 전사공개 = 초록」 같은 겹침을 막는다
type Tone = 'gray' | 'green' | 'blue' | 'red' | 'orange' | 'indigo' | 'pend' | 'out'

const REVISION = {
  draft: ['초안', 'gray'], review: ['심의', 'blue'], approved: ['확정', 'green'],
  discarded: ['폐기', 'gray'], unreviewed: ['검수 전', 'pend'], noBody: ['본문 없음', 'out'],
} as const satisfies Record<string, readonly [string, Tone]>
const CHANGE = {
  added: ['신설', 'green'], modified: ['변경', 'orange'], deleted: ['삭제', 'red'], rewritten: ['전부개정', 'indigo'],
} as const satisfies Record<string, readonly [string, Tone]>
const OPS = {
  normal: ['정상', 'gray'], running: ['진행', 'blue'], late: ['지연', 'red'],
  done: ['완료', 'green'], failed: ['실패', 'red'], recess: ['휴회', 'gray'],
} as const satisfies Record<string, readonly [string, Tone]>

type Props =
  | { axis: 'revision'; value: keyof typeof REVISION }
  | { axis: 'change'; value: keyof typeof CHANGE }
  | { axis: 'ops'; value: keyof typeof OPS; children?: ReactNode }
  /** 위계 · 영역 · 공개 등급 · 제정 · 개정 N. 색 없음 */
  | { axis: 'class'; children: ReactNode }

export function Badge(props: Props) {
  if (props.axis === 'class') return <span className={s.bd} data-tone="gray">{props.children}</span>
  if (props.axis === 'revision') {
    const [label, tone] = REVISION[props.value]
    return (
      <span className={s.bd} data-tone={tone} data-strike={props.value === 'discarded' ? 'true' : undefined}>
        <span className="sr-only">판 상태: </span>{label}
      </span>
    )
  }
  if (props.axis === 'change') {
    const [label, tone] = CHANGE[props.value]
    return <span className={s.bd} data-tone={tone}>{label}</span>
  }
  const [label, tone] = OPS[props.value]
  return <span className={s.bd} data-tone={tone}>{props.children ?? label}</span>
}
