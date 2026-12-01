import { describe, expect, it } from 'vitest'
import { color, primitive, themes } from './tokens.ts'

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
  ['step-current-text', 'step-current-bg'], ['text', 'selected-bg'], ['text', 'current-article-bg'], ['text', 'current-bg'], ['nav-text', 'nav-active'], ['nav-text-strong', 'nav-bg'], ['nav-text-strong', 'nav-active'], ['nav-count-text', 'nav-count-bg'],
]
const NON_TEXT: [C, C][] = [
  ['border-input', 'bg-surface'], ['border-search', 'bg-surface'], ['focus', 'bg-surface'],
  ['current-article-border', 'current-article-bg'], ['nav-active-bar', 'nav-active'], ['focus', 'nav-bg'],
  ['focus', 'bg-app'], ['focus', 'selected-bg'], ['focus', 'current-bg'], ['focus', 'current-article-bg'],
]

// 기본(IXDE)과 모든 테마가 같은 쌍을 통과해야 한다: 테마가 역할만 덮어쓰므로 쌍은 공유된다
const SETS: [string, Record<C, string>][] = [['ixde', color], ...Object.entries(themes).map(([n, t]) => [n, t] as [string, Record<C, string>])]
describe.each(SETS)('색 대비 (WCAG 2.2 AA) - %s', (_name, c) => {
  it.each(TEXT)('글자 %s / %s ≥ 4.5', (fg, bg) => {
    expect(contrast(c[fg], c[bg])).toBeGreaterThanOrEqual(4.5)
  })
  it.each(NON_TEXT)('경계 %s / %s ≥ 3', (fg, bg) => {
    expect(contrast(c[fg], c[bg])).toBeGreaterThanOrEqual(3)
  })
})

type P = keyof typeof primitive
// Badge.module.css 의 글자 / 면 쌍. 배지는 11px 이라 4.5:1 미만 금지
const BADGE: [P, P][] = [
  ['gray-70', 'gray-10'], ['gray-70', 'white'],
]
describe('배지 대비', () => {
  it.each(BADGE)('%s / %s ≥ 4.5', (fg, bg) => {
    expect(contrast(primitive[fg], primitive[bg])).toBeGreaterThanOrEqual(4.5)
  })
  // v7(06 §2): 상태는 흰 면 위 6px 점으로. 점은 비텍스트라 3:1
  it.each([['success-60', 'white'], ['warning-60', 'white'], ['info-60', 'white'], ['danger-60', 'white']] as [P, P][])('상태 점 %s / %s ≥ 3', (fg, bg) => {
    expect(contrast(primitive[fg], primitive[bg])).toBeGreaterThanOrEqual(3)
  })
})

// critique 2026-12-01 P1: 현재 조 테두리가 포커스와 같은 색이면 그 안의 버튼 포커스가 묻힌다
describe('포커스 색 구분', () => {
  it('포커스 링은 현재 조 테두리 · 선택 면과 다른 색이다', () => {
    expect(color.focus).not.toBe(color['current-article-border'])
    expect(color.focus).not.toBe(color['selected-bg'])
  })
})
