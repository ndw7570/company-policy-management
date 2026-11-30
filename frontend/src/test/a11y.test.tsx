import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from './a11y'

// 검사기가 조용히 통과만 하는지 막기 위한 시험: 일부러 틀린 마크업은 실패해야 한다
describe('expectNoA11yViolations', () => {
  it('이름 없는 버튼을 잡는다', async () => {
    const { container } = render(<button type="button"><svg aria-hidden="true" /></button>)
    await expect(expectNoA11yViolations(container)).rejects.toThrow(/button-name/)
  })
  it('라벨 없는 입력을 잡는다', async () => {
    const { container } = render(<input type="text" />)
    await expect(expectNoA11yViolations(container)).rejects.toThrow(/label/)
  })
})
