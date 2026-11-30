import { AlertTriangle, FileText, type LucideIcon } from 'lucide-react'
import { Icon } from './Icon'
import s from './Domain.module.css'

// 가안 .tile: 아이콘 + 제목 + 「관련 사규 N」. 아이콘 둘레 색 네모는 뺐다(흔한 AI 패턴)
export function Tile({ href, title, count, icon = FileText }: { href: string; title: string; count: number; icon?: LucideIcon }) {
  return (
    <a href={href} className={s.tile}>
      <span className={s.tileIcon}><Icon icon={icon} size={20} /></span>
      <span><b>{title}</b> <small>관련 사규 {count}</small></span>
    </a>
  )
}

type TopicItem = { href: string; title: string; summary: string } | { missing: true; href: string }

// 가안 TP-01 단계 열. 안쪽 조문은 카드 대신 구분선 목록(카드 안 카드 제거). 단계는 실제 순서라 번호를 쓴다
export function TopicColumn({ order, title, items }: { order: number; title: string; items: TopicItem[] }) {
  return (
    <li className={s.column}>
      <h3 className={s.columnTitle}><span className={s.order}>{order}</span> {title}</h3>
      <ul className={s.rows}>
        {items.map((it, i) =>
          'missing' in it ? (
            <li key={i} className={`${s.row} ${s.missing}`}>
              <Icon icon={AlertTriangle} />
              <span>개정으로 조문이 바뀌었습니다. <a href={it.href}>사규 보기</a></span>
            </li>
          ) : (
            <li key={it.href} className={s.row}>
              <a href={it.href} className={s.topicLink}><Icon icon={FileText} /> {it.title}</a>
              <p>{it.summary}</p>
            </li>
          ),
        )}
      </ul>
    </li>
  )
}
