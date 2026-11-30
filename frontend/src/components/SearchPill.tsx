import { Search } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icon'
import s from './Domain.module.css'

export type Suggestion = { id: string; label: string; kind: string }

type Props = {
  label: string
  value: string
  onChange: (v: string) => void
  suggestions: Suggestion[]
  onSelect: (s: Suggestion) => void
  size?: 'big' | 'small'
}

// 가안 .search 알약(2px 주황 테두리). 테두리는 진한 주황(3.56:1), WAI-ARIA combobox(목록 연결 · 화살표 · Enter · Esc)
export function SearchPill({ label, value, onChange, suggestions, onSelect, size = 'big' }: Props) {
  const id = useId()
  const [open, setOpen] = useState(true)
  const [active, setActive] = useState(-1)
  const expanded = open && suggestions.length > 0

  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter' && expanded && active >= 0) { e.preventDefault(); onSelect(suggestions[active]); setOpen(false) }
    else if (e.key === 'Escape') { setOpen(false); setActive(-1) }
  }

  return (
    <div className={s.searchWrap} data-size={size}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className={s.search}>
        <Icon icon={Search} />
        <input
          id={id}
          type="search"
          role="combobox"
          value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true) }}
          onKeyDown={key}
          aria-expanded={expanded}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={expanded && active >= 0 ? `${id}-o-${active}` : undefined}
          placeholder="사규명 · 사규번호 · 조문 내용"
        />
      </div>
      {expanded && (
        <ul id={`${id}-list`} role="listbox" aria-label={`${label} 제안`} className={s.sugg}>
          {suggestions.map((o, i) => (
            <li key={o.id} id={`${id}-o-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); onSelect(o); setOpen(false) }}>
              <span>{o.label}</span><span className={s.kind}>{o.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
