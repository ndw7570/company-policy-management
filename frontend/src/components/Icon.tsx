import type { LucideIcon } from 'lucide-react'

type Props = {
  icon: LucideIcon
  /** 아이콘만으로 뜻을 전할 때만 준다. 글자 옆 장식이면 비워 둔다(스크린리더가 같은 말을 두 번 읽지 않게) */
  label?: string
  size?: number
}

// 가안의 이모지를 대체하는 선 아이콘 한 벌. 획 두께를 한곳에서 고정한다
export function Icon({ icon: Glyph, label, size = 16 }: Props) {
  return label
    ? <Glyph size={size} strokeWidth={1.75} role="img" aria-label={label} focusable={false} />
    : <Glyph size={size} strokeWidth={1.75} aria-hidden="true" focusable={false} />
}
