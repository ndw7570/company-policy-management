import { AlertCircle, AlertTriangle, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import s from './Banner.module.css'

const KIND = { info: [Info, '정보'], warn: [AlertTriangle, '주의'], error: [AlertCircle, '오류'] } as const

type Props = {
  tone: 'info' | 'warn' | 'error' | 'plain'
  children: ReactNode
  action?: ReactNode
  /** 동작 결과로 나중에 나타날 때만 켠다. 처음부터 있는 띠까지 live 로 두면 쪽을 열 때마다 끼어들어 읽힌다 */
  live?: boolean
}

export function Banner({ tone, children, action, live }: Props) {
  const role = live ? (tone === 'error' ? 'alert' : 'status') : undefined
  const kind = tone === 'plain' ? null : KIND[tone]
  return (
    <div className={s.banner} data-tone={tone} role={role}>
      {kind && <Icon icon={kind[0]} label={kind[1]} />}
      <div className={s.body}>{children}</div>
      {action && <div className={s.action}>{action}</div>}
    </div>
  )
}
