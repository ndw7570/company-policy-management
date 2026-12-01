import { CalendarDays } from 'lucide-react'
import { useId, useState } from 'react'
import { ko } from 'date-fns/locale'
import { Calendar } from '@/components/ui/calendar'
import { Popover as UiPopover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from './Button'
import { Icon } from './Icon'
import s from './Field.module.css'

type Props = { label: string; value?: Date; defaultValue?: Date; onChange?: (d: Date | undefined) => void; help?: string; error?: string; required?: boolean }

const fmt = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' })

// 작성기한 · 시행일 같은 날짜 하나. 글자 입력 대신 달력에서 고른다(형식 오류를 막는다).
// Field 와 같은 라벨 · 도움말 · 오류 묶음. 달력은 shadcn Calendar(react-day-picker, 한국어)
export function DatePicker({ label, value, defaultValue, onChange, help, error, required }: Props) {
  const id = useId()
  const [inner, setInner] = useState<Date | undefined>(defaultValue)
  const [open, setOpen] = useState(false)
  const date = value ?? inner
  const helpId = help ? `${id}-help` : undefined
  const errorId = error ? `${id}-error` : undefined
  const pick = (d: Date | undefined) => { setInner(d); onChange?.(d); setOpen(false) }
  return (
    <div className={s.field}>
      <span id={`${id}-label`} className={s.label}>{label}{required && <>{' '}<span className={s.req}>필수</span></>}</span>
      <UiPopover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={id} icon={<Icon icon={CalendarDays} />} aria-labelledby={`${id}-label ${id}`} aria-describedby={[errorId, helpId].filter(Boolean).join(' ') || undefined}
            aria-invalid={error ? true : undefined} className="justify-start font-normal">
            {date ? fmt.format(date) : <span className="text-[var(--color-text-muted)]">날짜 고르기</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar mode="single" locale={ko} selected={date} onSelect={pick} defaultMonth={date} />
        </PopoverContent>
      </UiPopover>
      {error && <span id={errorId} className={s.error}>{error}</span>}
      {help && <span id={helpId} className={s.help}>{help}</span>}
    </div>
  )
}
