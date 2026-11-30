import { describe, expect, it } from 'vitest'
import { color } from './tokens.ts'

// 03_접근성_점검.md 의 쌍. 토큰 값을 바꾸다 기준 아래로 내려가면 여기서 실패한다
function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

type C = keyof typeof color
const TEXT: [C, C][] = [
  ['text', 'bg-surface'], ['text', 'bg-app'], ['text-muted', 'bg-surface'], ['text-muted', 'bg-subtle'],
  ['text-muted-on-gray', 'bg-app'], ['nav-text', 'nav-bg'], ['nav-group', 'nav-bg'], ['primary-text', 'primary-bg'],
  ['primary-text', 'primary-hover'], ['link', 'bg-surface'], ['link', 'current-article-bg'], ['selected-text', 'selected-bg'],
  ['danger', 'bg-surface'], ['danger', 'danger-hover-bg'], ['disabled-text', 'disabled-bg'], ['tooltip-text', 'tooltip-bg'],
  ['text', 'button-hover-bg'], ['text', 'button-pressed-bg'],
]
const NON_TEXT: [C, C][] = [
  ['border-input', 'bg-surface'], ['border-search', 'bg-surface'], ['focus', 'bg-surface'],
  ['current-article-border', 'current-article-bg'], ['nav-active-bar', 'nav-bg'],
]

describe('색 대비 (WCAG 2.2 AA)', () => {
  it.each(TEXT)('글자 %s / %s ≥ 4.5', (fg, bg) => {
    expect(contrast(color[fg], color[bg])).toBeGreaterThanOrEqual(4.5)
  })
  it.each(NON_TEXT)('경계 %s / %s ≥ 3', (fg, bg) => {
    expect(contrast(color[fg], color[bg])).toBeGreaterThanOrEqual(3)
  })
})
