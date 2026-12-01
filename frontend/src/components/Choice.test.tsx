import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Checkbox, RadioGroup } from './Choice'
import { expectNoA11yViolations } from '../test/a11y'

describe('Checkbox', () => {
  it('글자 전체가 클릭 영역이다(가안은 ☑ 글자라 조작 불가)', async () => {
    render(<Checkbox label="같은 뜻 말 포함" />)
    await userEvent.click(screen.getByText('같은 뜻 말 포함'))
    expect(screen.getByRole('checkbox', { name: '같은 뜻 말 포함' })).toBeChecked()
  })
  it('오른쪽 건수를 보여 줄 수 있다', () => {
    render(<Checkbox label="총무" count={7} />)
    expect(screen.getByRole('checkbox', { name: /총무/ })).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
  })
})

describe('RadioGroup', () => {
  it('묶음 이름이 있고 화살표로 고른다', async () => {
    const { container } = render(<RadioGroup legend="공개 등급" name="d" options={['전사공개', '제한공개', '비공개']} defaultValue="전사공개" />)
    expect(screen.getByRole('group', { name: '공개 등급' })).toBeInTheDocument()
    screen.getByRole('radio', { name: '전사공개' }).focus()
    // Radix 는 화살표가 「눌린 동안」 옮겨 간 포커스에서 고른다. 포커스 이동이 한 틱 늦어, 키를 누른 채 확인하고 뗀다(실제 손은 늘 더 늦게 뗀다)
    await userEvent.keyboard('{ArrowDown>}')
    await waitFor(() => expect(screen.getByRole('radio', { name: '제한공개' })).toBeChecked())
    await userEvent.keyboard('{/ArrowDown}')
    await expectNoA11yViolations(container)
  })
})
