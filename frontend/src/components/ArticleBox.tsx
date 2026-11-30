import { FilePenLine, GitCompare, Link2 } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Icon } from './Icon'
import s from './Domain.module.css'

type Props = {
  anchorId: string
  no: string
  title: string
  paragraphs: ReactNode[]
  current?: boolean
  change?: 'added' | 'modified' | 'deleted'
  onCopyLink?: () => void
  onCompare?: () => void
  onPropose?: () => void
}

// 가안 .art · .art.on 그대로. 조문 본문 16px · 행간 1.75(00 G14), 현재 조 테두리 진한 주황(3.43:1)
export function ArticleBox({ anchorId, no, title, paragraphs, current, change, onCopyLink, onCompare, onPropose }: Props) {
  const hid = useId()
  return (
    <section id={anchorId} className={s.art} aria-labelledby={hid} aria-current={current ? 'location' : undefined}>
      <div className={s.artHead}>
        <h3 id={hid} className={s.artTitle}>{no}({title})</h3>
        {change && <Badge axis="change" value={change} />}
        <span className={s.sp} />
        {/* 조마다 같은 버튼이 반복되므로 이름에 조 번호를 넣는다(03 A5) */}
        {onCopyLink && <Button onClick={onCopyLink} aria-label={`${no} 링크 복사`} icon={<Icon icon={Link2} />}>링크 복사</Button>}
        {onPropose && <Button onClick={onPropose} aria-label={`${no} 개정 제안`} icon={<Icon icon={FilePenLine} />}>개정 제안</Button>}
        {onCompare && <Button onClick={onCompare} aria-label={`${no} 신구 대조`} icon={<Icon icon={GitCompare} />}>신구 대조</Button>}
      </div>
      <div className={s.artBody}>
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </section>
  )
}
