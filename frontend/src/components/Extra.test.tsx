import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Accordion } from './Accordion'
import { ActionMenu } from './ActionMenu'
import { EmptyState } from './EmptyState'
import { Skeleton } from './Skeleton'
import { Switch } from './Switch'
import { expectNoA11yViolations } from '../test/a11y'

describe('Switch', () => {
  it('이름 · 설명이 연결되고 글자를 눌러도 켜진다', async () => {
    const { container } = render(<Switch label="개정 알림 받기" description="확정 때 메일" />)
    const sw = screen.getByRole('switch', { name: '개정 알림 받기' })
    expect(sw).toHaveAccessibleDescription('확정 때 메일')
    await userEvent.click(screen.getByText('개정 알림 받기'))
    expect(sw).toBeChecked()
    await expectNoA11yViolations(container)
  })
})

describe('Skeleton', () => {
  it('불러오는 중을 한 번만 알리고 막대는 숨긴다', async () => {
    const { container } = render(<Skeleton lines={3} />)
    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중')
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3)
    await expectNoA11yViolations(container)
  })
})

describe('ActionMenu', () => {
  it('버튼으로 열고 항목을 고르면 실행되며 포커스가 버튼으로 돌아온다', async () => {
    const onSelect = vi.fn()
    render(<ActionMenu label="더 보기" items={[{ label: '복제', onSelect }, 'separator', { label: '폐기', onSelect: () => {}, danger: true }]} />)
    const btn = screen.getByRole('button', { name: '더 보기' })
    await userEvent.click(btn)
    const item = await screen.findByRole('menuitem', { name: '복제' })
    await userEvent.click(item)
    expect(onSelect).toHaveBeenCalledOnce()
    expect(btn).toHaveFocus()
  })
})

describe('Accordion', () => {
  it('제목 버튼이 aria-expanded 를 바꾸고 내용을 보인다', async () => {
    const { container } = render(<Accordion label="부칙" items={[{ id: 'a', title: '부칙 1', body: '시행일' }, { id: 'b', title: '부칙 2', body: '경과조치' }]} />)
    const t = screen.getByRole('button', { name: '부칙 1' })
    expect(t).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(t)
    expect(t).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('시행일')).toBeVisible()
    await expectNoA11yViolations(container)
  })
})

describe('EmptyState', () => {
  it('제목 · 설명 · 다음 행동이 한 덩어리로 읽힌다', async () => {
    const { container } = render(<EmptyState title="검색 결과가 없습니다" description="다른 말로 찾아보세요" action={<a href="#reset">조건 지우기</a>} />)
    expect(screen.getByRole('status')).toHaveTextContent('검색 결과가 없습니다')
    expect(screen.getByRole('link', { name: '조건 지우기' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
