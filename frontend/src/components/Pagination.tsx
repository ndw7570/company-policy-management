import s from './Data.module.css'

type Props = { page: number; pages: number; summary?: string; hrefFor: (p: number) => string }

export function Pagination({ page, pages, summary, hrefFor }: Props) {
  const nums = Array.from({ length: pages }, (_, i) => i + 1)
  return (
    <nav className={s.pager} aria-label="쪽 이동">
      {summary && <span>{summary}</span>}
      {page > 1 && <a href={hrefFor(page - 1)} aria-label="이전 쪽">‹</a>}
      {nums.map((n) => (
        <a key={n} href={hrefFor(n)} aria-label={`${n}쪽`} aria-current={n === page ? 'page' : undefined}>{n}</a>
      ))}
      {page < pages && <a href={hrefFor(page + 1)} aria-label="다음 쪽">›</a>}
    </nav>
  )
}
