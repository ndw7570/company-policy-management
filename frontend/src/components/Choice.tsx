import { useId } from 'react'
import { Checkbox as UiCheckbox } from '@/components/ui/checkbox'
import { RadioGroup as UiRadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import s from './Choice.module.css'

type CheckProps = { label: string; count?: number; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; name?: string; onCheckedChange?: (v: boolean) => void }

// v6: shadcn Checkbox(Radix). 가안의 ☑ · ◉ 글자를 실제 입력으로. 글자까지 클릭 영역이라 작은 상자를 맞히지 않아도 된다
export function Checkbox({ label, count, onCheckedChange, ...rest }: CheckProps) {
  const id = useId()
  return (
    <div className={s.opt}>
      <UiCheckbox id={id} {...rest} onCheckedChange={(v) => onCheckedChange?.(v === true)} />
      <label htmlFor={id} className={s.text}>{label}</label>
      {count != null && <span className={`${s.count} num`}>{count}</span>}
    </div>
  )
}

type RadioProps = { legend: string; name: string; options: string[]; defaultValue?: string; onChange?: (v: string) => void }

// v6: shadcn RadioGroup(Radix, 화살표로 고름). 묶음 이름은 fieldset · legend 로 둔다
export function RadioGroup({ legend, name, options, defaultValue, onChange }: RadioProps) {
  const id = useId()
  return (
    <fieldset className={s.group}>
      <legend className={s.legend}>{legend}</legend>
      <UiRadioGroup name={`${name}-${id}`} defaultValue={defaultValue} onValueChange={onChange} className="gap-0">
        {options.map((o, i) => (
          <div key={o} className={s.opt}>
            <RadioGroupItem id={`${id}-${i}`} value={o} />
            <label htmlFor={`${id}-${i}`} className={s.text}>{o}</label>
          </div>
        ))}
      </UiRadioGroup>
    </fieldset>
  )
}
