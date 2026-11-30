import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageHeader, MetaLine } from './PageHeader'
import { Badge } from './Badge'
import { Button } from './Button'
import { expectNoA11yViolations } from '../test/a11y'

describe('PageHeader · MetaLine', () => {
  it('제목은 h1 하나, 배지와 동작이 함께 있다', async () => {
    const { container } = render(
      <PageHeader title="출장여비규정" badges={<Badge axis="class">규정</Badge>} actions={<Button variant="primary">확정본 열기</Button>}
        meta={<MetaLine items={['IXP-MP05-035', '개정 2', '2026-02-01 시행', '총무']} />} />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('button', { name: '확정본 열기' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
  it('메타 줄은 「 · 」로 잇는다', () => {
    render(<MetaLine items={['IXP-MP05-035', '개정 2']} />)
    expect(screen.getByText('IXP-MP05-035 · 개정 2')).toBeInTheDocument()
  })
  it('뒤로 가기 링크를 둘 수 있다', () => {
    render(<PageHeader title="출장여비규정" back={{ href: '#list', label: '사규 목록' }} />)
    expect(screen.getByRole('link', { name: /사규 목록/ })).toHaveAttribute('href', '#list')
  })
})
