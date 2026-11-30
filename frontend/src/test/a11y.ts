import axe from 'axe-core'
import { expect } from 'vitest'

// jsdom 은 레이아웃이 없어 색 대비를 계산하지 못한다. 대비는 토큰 테스트(contrast.test.ts)가 맡는다.
const OPTIONS: axe.RunOptions = { rules: { 'color-contrast': { enabled: false } } }

export async function expectNoA11yViolations(container: Element): Promise<void> {
  const result = await axe.run(container, OPTIONS)
  const serious = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  const report = serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`).join('\n')
  expect(serious, report).toHaveLength(0)
}
