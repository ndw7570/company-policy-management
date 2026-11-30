import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import s from './Field.module.css'

type Common = { label: string; help?: string; error?: string; required?: boolean }
type Props =
  | (Common & { as?: 'input' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'required'>)
  | (Common & { as: 'select'; children: ReactNode } & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'required'>)
  | (Common & { as: 'textarea' } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'required'>)

// 라벨 · 도움말 · 오류를 입력에 묶는 한 칸. 가안은 label 과 input 이 연결되지 않아 스크린리더가 이름을 못 읽었다
export function Field(props: Props) {
  const id = useId()
  const { label, help, error, required, as = 'input', ...rest } = props as Common & { as?: string } & Record<string, unknown>
  const helpId = help ? `${id}-help` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [errorId, helpId].filter(Boolean).join(' ') || undefined
  const control = {
    ...rest, id, required, className: s.control,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  }
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}{required && <>{' '}<span className={s.req}>필수</span></>}
      </label>
      {as === 'select' ? <select {...(control as SelectHTMLAttributes<HTMLSelectElement>)} />
        : as === 'textarea' ? <textarea rows={3} {...(control as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
        : <input type="text" {...(control as InputHTMLAttributes<HTMLInputElement>)} />}
      {error && <span id={errorId} className={s.error}>{error}</span>}
      {help && <span id={helpId} className={s.help}>{help}</span>}
    </div>
  )
}
