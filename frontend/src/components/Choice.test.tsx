import { render, screen } from '@testing-library/react'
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
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: '제한공개' })).toBeChecked()
    await expectNoA11yViolations(container)
  })
})
