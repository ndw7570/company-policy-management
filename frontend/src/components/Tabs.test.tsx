import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tabs } from './Tabs'
import { expectNoA11yViolations } from '../test/a11y'

const ITEMS = [
  { id: 'body', label: '본문', panel: <p>조문들</p> },
  { id: 'hist', label: '판 이력', count: 3, panel: <p>이력</p> },
  { id: 'rel', label: '관련 사규 · 서식', count: 4, panel: <p>관련</p> },
]

describe('Tabs', () => {
  it('탭 목록 · 탭 · 패널 역할이 있다(가안은 배지 나열이라 탭인지 몰랐다)', async () => {
    const { container } = render(<Tabs label="사규 보기" items={ITEMS} />)
    expect(screen.getByRole('tablist', { name: '사규 보기' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: '본문' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: '본문' })).toHaveTextContent('조문들')
    await expectNoA11yViolations(container)
  })
  it('건수가 이름에 포함된다', () => {
    render(<Tabs label="x" items={ITEMS} />)
    expect(screen.getByRole('tab', { name: '판 이력 3' })).toBeInTheDocument()
  })
  it('오른쪽 화살표로 다음 탭을 고르고 포커스가 따라간다', async () => {
    render(<Tabs label="x" items={ITEMS} />)
    screen.getByRole('tab', { name: '본문' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    const hist = screen.getByRole('tab', { name: '판 이력 3' })
    expect(hist).toHaveFocus()
    expect(hist).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('이력')
  })
  it('선택 안 된 탭은 Tab 키 순서에서 빠진다', () => {
    render(<Tabs label="x" items={ITEMS} />)
    expect(screen.getByRole('tab', { name: '판 이력 3' })).toHaveAttribute('tabindex', '-1')
  })
})
