import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Home } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { SideNav, type NavItem } from './SideNav'
import { expectNoA11yViolations } from '../test/a11y'

const MENU: NavItem[] = [
  { group: '', items: [{ href: '#home', label: '홈', roles: 'EOXLS', icon: Home }] },
  { group: '관리', items: [{ href: '#review', label: '조문 검수', roles: 'L', count: 4 }] },
]

// DESIGN.md §메뉴: 넓은 화면에서 레일로 접어도 이름 · 건수 · 현재 표시는 보조기기에 그대로 남는다
describe('SideNav 접기(레일)', () => {
  it('「메뉴 접기」가 aria-expanded 를 바꾸고, 접힌 뒤에도 링크 이름과 건수가 읽힌다', async () => {
    const { container } = render(<SideNav menu={MENU} role="L" current="#review" user={{ name: '시연', roleLabel: '법무' }} />)
    const btn = screen.getByRole('button', { name: '메뉴 접기' })
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(btn)
    expect(screen.getByRole('button', { name: '메뉴 펼치기' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('navigation', { name: '주 메뉴' })).toHaveAttribute('data-collapsed', 'true')
    expect(screen.getByRole('link', { name: '조문 검수, 4건' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '홈' })).toHaveAttribute('title', '홈')
    await expectNoA11yViolations(container)
  })
})
