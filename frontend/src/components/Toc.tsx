import s from './Domain.module.css'

type Item = { chapter: string } | { href: string; label: string; current?: boolean; change?: 'modified' | 'added' }

// 가안 .toc(13px · 장 제목 12px 흐림 · 현재 주황 면). 현재 글자를 주황 계열 진한 색으로(00 G8)
export function Toc({ label, items }: { label: string; items: Item[] }) {
  return (
    <nav className={s.toc} aria-label={label}>
      {items.map((it, i) =>
        'chapter' in it ? (
          <div key={i} className={s.ch}>{it.chapter}</div>
        ) : (
          <a key={it.href} href={it.href} aria-current={it.current ? 'location' : undefined}>
            {it.label}
            {it.change && (
              <>
                <span className={s.dot} data-change={it.change} aria-hidden="true" />
                {' '}<span className="sr-only">{it.change === 'added' ? '신설' : '변경'}</span>
              </>
            )}
          </a>
        ),
      )}
    </nav>
  )
}
