import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import s from './Tabs.module.css'

type Item = { id: string; label: string; count?: number; panel: ReactNode }

// 가안은 「본문 · 판 이력 3」을 배지로 나열해 탭인지 알 수 없었다 → WAI-ARIA 탭 패턴(화살표 · Home · End)
export function Tabs({ label, items, defaultId }: { label: string; items: Item[]; defaultId?: string }) {
  const base = useId()
  const [sel, setSel] = useState(defaultId ?? items[0].id)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const move = (e: KeyboardEvent, i: number) => {
    const last = items.length - 1
    const next =
      e.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null
    if (next == null) return
    e.preventDefault()
    setSel(items[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className={s.list}>
        {items.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el }}
            role="tab"
            type="button"
            id={`${base}-t-${t.id}`}
            aria-selected={sel === t.id}
            aria-controls={`${base}-p-${t.id}`}
            tabIndex={sel === t.id ? 0 : -1}
            className={s.tab}
            onClick={() => setSel(t.id)}
            onKeyDown={(e) => move(e, i)}
          >
            {t.label}
            {t.count != null && <>{' '}<span className={s.count}>{t.count}</span></>}
          </button>
        ))}
      </div>
      {items.filter((t) => t.id === sel).map((t) => (
        <div key={t.id} role="tabpanel" id={`${base}-p-${t.id}`} aria-labelledby={`${base}-t-${t.id}`} tabIndex={0} className={s.panel}>
          {t.panel}
        </div>
      ))}
    </div>
  )
}
