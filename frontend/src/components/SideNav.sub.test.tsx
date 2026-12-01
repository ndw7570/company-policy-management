import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SideNav, type NavItem } from './SideNav'
import { expectNoA11yViolations } from '../test/a11y'

const MENU: NavItem[] = [
  { group: '관리', items: [
    { href: '#ledger', label: '관리대장', roles: 'L', children: [{ href: '#ledger-list', label: '사규 목록' }, { href: '#ledger-forms', label: '서식' }] },
    { href: '#review', label: '조문 검수', roles: 'L' },
  ] },
]

// DESIGN.md §7: 하위 메뉴는 한 단계. 펼침 버튼은 링크와 분리, 현재 위치가 하위에 있으면 처음부터 펼쳐지고 상위도 표시된다
describe('SideNav 하위 메뉴', () => {
  it('펼침 버튼으로 열고 닫으며, 하위 링크가 이름으로 읽힌다', async () => {
    const { container } = render(<SideNav menu={MENU} role="L" current="#review" user={{ name: '시연', roleLabel: '법무' }} />)
    const btn = screen.getByRole('button', { name: '관리대장 하위 메뉴 펼치기' })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: '사규 목록' })).toBeNull()
    await userEvent.click(btn)
    expect(screen.getByRole('button', { name: '관리대장 하위 메뉴 접기' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: '사규 목록' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
  it('현재 위치가 하위면 처음부터 펼쳐지고 상위에도 표시가 남는다', () => {
    render(<SideNav menu={MENU} role="L" current="#ledger-forms" user={{ name: '시연', roleLabel: '법무' }} />)
    expect(screen.getByRole('link', { name: '서식' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /관리대장/ })).toHaveAttribute('aria-current', 'true')
  })
})
