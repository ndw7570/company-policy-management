import { useId } from 'react'
import s from './Data.module.css'

type KpiProps = {
  label: string; value: number | string; unit?: string; note?: string; tone?: 'default' | 'danger'
  /** 숫자에서 바로 해당 목록으로. 숫자만 보여 주는 카드는 다음 행동이 없다(impeccable critique 2026-11-30) */
  action?: { href: string; label: string }
}

// 가안 .kpi 그대로(라벨 12 · 숫자 26 굵게). 빨간 숫자는 라벨이 「지연」이라 색에만 기대지 않는다(00 G18)
export function KpiCard({ label, value, unit, note, tone = 'default', action }: KpiProps) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className={s.kpi} data-tone={tone}>
      <small id={id}>{label}</small>
      <b className="num">{value}<span className={s.unit}>{unit}</span></b>
      {note && <small>{note}</small>}
      {action && <a href={action.href} className={s.kpiAction}>{action.label}</a>}
    </div>
  )
}

type BarProps = { value: number; label: string; tone?: 'default' | 'late' | 'done' }

// 가안 .bar(높이 8). 막대 옆에 숫자를 반드시 보인다 — 빨강/초록 막대만으로는 색각 이상 사용자가 못 가른다
export function ProgressBar({ value, label, tone = 'default' }: BarProps) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={s.barWrap}>
      <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className={s.bar}>
        <i data-tone={tone} style={{ width: `${v}%` }} />
      </div>
      <span className="num" aria-hidden="true">{v}%</span>
    </div>
  )
}
