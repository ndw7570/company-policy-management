import { Check } from 'lucide-react'
import { useId } from 'react'
import { Icon } from './Icon'
import s from './Data.module.css'

type Props = { label: string; steps: string[]; current: number; unavailable?: number[] }

// 가안 .steps 칸 모양. 현재 = 남색(「지금 위치」, 주황은 주 버튼 몫), 완료 = 체크 아이콘, 열리지 않음 = 점선(투명도 대신)
export function Steps({ label, steps, current, unavailable = [] }: Props) {
  const id = useId()
  return (
    <>
      <span id={id} className="sr-only">{label}</span>
      <ol className={s.steps} aria-labelledby={id}>
        {steps.map((t, i) => {
          const state = unavailable.includes(i) ? 'off' : i < current ? 'done' : i === current ? 'on' : 'todo'
          return (
            <li key={t} data-state={state} aria-current={state === 'on' ? 'step' : undefined}>
              {state === 'done' && <><Icon icon={Check} size={14} /><span className="sr-only">완료 </span></>}
              {t}
              {state === 'off' && <>{' '}<span className="sr-only">준비 중</span></>}
            </li>
          )
        })}
      </ol>
    </>
  )
}
