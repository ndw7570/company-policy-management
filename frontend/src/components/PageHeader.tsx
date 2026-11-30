import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import s from './PageHeader.module.css'

type Props = { title: string; badges?: ReactNode; actions?: ReactNode; meta?: ReactNode; back?: { href: string; label: string } }

// 가안 .hd: 제목(20) + 배지 + 오른쪽 동작. 제목은 쪽마다 h1 하나
export function PageHeader({ title, badges, actions, meta, back }: Props) {
  return (
    <header className={s.wrap}>
      {back && <a href={back.href} className={s.back}><Icon icon={ChevronLeft} /> {back.label}</a>}
      <div className={s.hd}>
        <h1 className={s.title}>{title}</h1>
        {badges}
        <span className={s.sp} />
        {actions && <div className={s.actions}>{actions}</div>}
      </div>
      {meta}
    </header>
  )
}

/** 사실 한 줄. 순서: 사규번호 · 판 · 시행일 · 주관부서. 날짜는 YYYY-MM-DD */
export function MetaLine({ items }: { items: string[] }) {
  return <p className={`${s.meta} num`}>{items.join(' · ')}</p>
}
