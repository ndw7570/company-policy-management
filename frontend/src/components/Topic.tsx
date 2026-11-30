import { FileText, type LucideIcon } from 'lucide-react'
import { Icon } from './Icon'
import s from './Domain.module.css'

// 가안 .tile: 아이콘 칸 + 제목 + 「관련 사규 N」. 이모지 대신 선 아이콘(00 G13)
export function Tile({ href, title, count, icon = FileText }: { href: string; title: string; count: number; icon?: LucideIcon }) {
  return (
    <a href={href} className={s.tile}>
      <span className={s.tileIcon}><Icon icon={icon} size={18} /></span>
      <span><b>{title}</b> <small>관련 사규 {count}</small></span>
    </a>
  )
}

type TopicItem = { href: string; title: string; summary: string } | { missing: true; href: string }

// 가안 TP-01 단계 열(회색 단계 카드 + 흰 조문 카드). 단계는 실제 순서라 번호를 쓴다
export function TopicColumn({ order, title, items }: { order: number; title: string; items: TopicItem[] }) {
  return (
    <li className={s.column}>
      <h3 className={s.columnTitle}><span className={s.order}>{order}</span> {title}</h3>
      {items.map((it, i) =>
        'missing' in it ? (
          <p key={i} className={s.missing}>개정으로 조문이 바뀌었습니다. <a href={it.href}>사규 보기</a></p>
        ) : (
          <div key={it.href} className={s.topicCard}>
            <a href={it.href} className={s.topicLink}><Icon icon={FileText} /> {it.title}</a>
            <p>{it.summary}</p>
          </div>
        ),
      )}
    </li>
  )
}
