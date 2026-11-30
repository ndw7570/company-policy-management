import { useId, type InputHTMLAttributes } from 'react'
import s from './Choice.module.css'

type CheckProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string; count?: number }

// 가안의 ☑ · ◉ 글자를 실제 입력으로. 글자까지 클릭 영역이라 작은 상자를 맞히지 않아도 된다
export function Checkbox({ label, count, ...rest }: CheckProps) {
  return (
    <label className={s.opt}>
      <input type="checkbox" {...rest} />
      <span>{label}</span>
      {count != null && <span className={`${s.count} num`}>{count}</span>}
    </label>
  )
}

type RadioProps = { legend: string; name: string; options: string[]; defaultValue?: string; onChange?: (v: string) => void }

export function RadioGroup({ legend, name, options, defaultValue, onChange }: RadioProps) {
  const id = useId()
  return (
    <fieldset className={s.group}>
      <legend className={s.legend}>{legend}</legend>
      {options.map((o) => (
        <label key={o} className={s.opt}>
          <input type="radio" name={`${name}-${id}`} value={o} defaultChecked={o === defaultValue} onChange={() => onChange?.(o)} />
          <span>{o}</span>
        </label>
      ))}
    </fieldset>
  )
}
