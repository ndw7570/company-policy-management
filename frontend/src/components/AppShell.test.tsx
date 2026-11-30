import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppShell } from './AppShell'
import { SideNav, type NavItem } from './SideNav'
import { expectNoA11yViolations } from '../test/a11y'

const MENU: NavItem[] = [
  { group: '' , items: [{ href: '#home', label: '홈', roles: 'EOXLS' }, { href: '#alerts', label: '내 알림', roles: 'EOXLS', count: 2 }] },
  { group: '운영 현황', items: [{ href: '#dash', label: '정비 현황', roles: 'XL' }] },
  { group: '관리', items: [{ href: '#review', label: '조문 검수', roles: 'L', count: 4 }] },
]

describe('SideNav', () => {
  it('역할에 맞는 메뉴만 보인다(묶음째 숨김)', () => {
    render(<SideNav menu={MENU} role="E" current="#home" user={{ name: '시연', roleLabel: '임직원' }} />)
    expect(screen.getByRole('link', { name: '홈' })).toBeInTheDocument()
    expect(screen.queryByText('운영 현황')).toBeNull()
    expect(screen.queryByRole('link', { name: /조문 검수/ })).toBeNull()
  })
  it('현재 메뉴는 aria-current 로 알린다(면 색만으로는 1.24:1)', () => {
    render(<SideNav menu={MENU} role="L" current="#review" user={{ name: '시연', roleLabel: '법무' }} />)
    expect(screen.getByRole('link', { name: /조문 검수/ })).toHaveAttribute('aria-current', 'page')
  })
  it('숫자 배지는 「, 4건」으로 읽힌다', () => {
    render(<SideNav menu={MENU} role="L" current="#home" user={{ name: '시연', roleLabel: '법무' }} />)
    expect(screen.getByRole('link', { name: '조문 검수, 4건' })).toBeInTheDocument()
  })
  it('키보드로 닿는 링크다(가안은 div)', async () => {
    const { container } = render(<SideNav menu={MENU} role="L" current="#home" user={{ name: '시연', roleLabel: '법무' }} />)
    await userEvent.tab()
    expect(screen.getByRole('link', { name: '홈' })).toHaveFocus()
    await expectNoA11yViolations(container)
  })
})

describe('AppShell', () => {
  it('「본문으로 건너뛰기」가 첫 탭에 잡히고 본문으로 간다', async () => {
    const { container } = render(<AppShell nav={<nav aria-label="주 메뉴"><a href="#x">홈</a></nav>}><h1>홈</h1></AppShell>)
    await userEvent.tab()
    const skip = screen.getByRole('link', { name: '본문으로 건너뛰기' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    await expectNoA11yViolations(container)
  })
})
