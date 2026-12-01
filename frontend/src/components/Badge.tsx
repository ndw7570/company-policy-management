import type { ReactNode } from 'react'
import { Badge as UiBadge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// v6: 뼈대는 shadcn Badge, 색은 IXDE bg-light-* 토큰. 색은 축 안에서만 뜻을 가진다(01_토큰 §2). 축을 타입으로 받아 「확정 = 개정 = 전사공개 = 초록」 같은 겹침을 막는다
type Tone = 'gray' | 'success' | 'warning' | 'info' | 'red' | 'out'

const REVISION = {
  draft: ['초안', 'gray'], review: ['심의', 'info'], approved: ['확정', 'success'],
  discarded: ['폐기', 'gray'], unreviewed: ['검수 전', 'warning'], noBody: ['본문 없음', 'out'],
} as const satisfies Record<string, readonly [string, Tone]>
const CHANGE = {
  added: ['신설', 'success'], modified: ['변경', 'warning'], deleted: ['삭제', 'red'], rewritten: ['전부개정', 'info'],
} as const satisfies Record<string, readonly [string, Tone]>
const OPS = {
  normal: ['정상', 'gray'], running: ['진행', 'info'], late: ['지연', 'red'],
  done: ['완료', 'success'], failed: ['실패', 'red'], recess: ['휴회', 'gray'],
} as const satisfies Record<string, readonly [string, Tone]>

type Props =
  | { axis: 'revision'; value: keyof typeof REVISION }
  | { axis: 'change'; value: keyof typeof CHANGE }
  | { axis: 'ops'; value: keyof typeof OPS; children?: ReactNode }
  /** 위계 · 영역 · 공개 등급 · 제정 · 개정 N. 색 없음 */
  | { axis: 'class'; children: ReactNode }

// v7 팔레트 정의(06 §2): 상태색은 면으로 칠하지 않는다. 배지 = 흰 면 + 회색 테두리 + 6px 상태색 점 + 회색 글자
const DOT: Record<Tone, string | null> = {
  gray: null, out: null,
  success: 'bg-[var(--c-badge-dot-success)]', warning: 'bg-[var(--c-badge-dot-warning)]', info: 'bg-[var(--c-badge-dot-info)]', red: 'bg-[var(--c-badge-dot-danger)]',
}
function Pill({ tone, strike, children }: { tone: Tone; strike?: boolean; children: ReactNode }) {
  return (
    <UiBadge variant="outline" data-tone={tone} data-strike={strike ? 'true' : undefined}
      className={cn('h-[var(--badge-height)] gap-1.5 rounded-[var(--radius-control)] border-[var(--c-badge-border)] bg-[var(--c-badge-fill)] px-2 align-middle text-[var(--c-badge-text)] [font:var(--text-caption)]', tone === 'gray' && 'bg-[var(--c-badge-fill-neutral)] border-transparent', strike && 'line-through')}>
      {DOT[tone] && <span aria-hidden="true" className={cn('inline-block size-1.5 shrink-0 rounded-full', DOT[tone])} />}
      {children}
    </UiBadge>
  )
}

export function Badge(props: Props) {
  if (props.axis === 'class') return <Pill tone="gray">{props.children}</Pill>
  if (props.axis === 'revision') {
    const [label, tone] = REVISION[props.value]
    return (
      <Pill tone={tone} strike={props.value === 'discarded'}>
        <span className="sr-only">판 상태: </span>{label}
      </Pill>
    )
  }
  if (props.axis === 'change') {
    const [label, tone] = CHANGE[props.value]
    return <Pill tone={tone}>{label}</Pill>
  }
  const [label, tone] = OPS[props.value]
  return <Pill tone={tone}>{props.children ?? label}</Pill>
}
