import { useId, type ReactNode } from 'react'
import s from './Card.module.css'

type Props = { title?: string; headingLevel?: 2 | 3 | 4; children: ReactNode; emphasis?: boolean }

export function Card({ title, headingLevel = 2, children, emphasis }: Props) {
  const id = useId()
  const H = `h${headingLevel}` as const
  if (!title) return <div className={s.card} data-emphasis={emphasis || undefined}>{children}</div>
  return (
    <section className={s.card} aria-labelledby={id} data-emphasis={emphasis || undefined}>
      <H id={id} className={s.title}>{title}</H>
      {children}
    </section>
  )
}
