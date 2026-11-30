import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'
import { expectNoA11yViolations } from '../test/a11y'

describe('Card', () => {
  it('제목이 있으면 그 이름의 영역이 된다', async () => {
    const { container } = render(<Card title="최근 시행">내용</Card>)
    expect(screen.getByRole('region', { name: '최근 시행' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '최근 시행', level: 2 })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
  it('제목 수준을 바꿀 수 있다', () => {
    render(<Card title="관련 상황" headingLevel={3}>x</Card>)
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument()
  })
  it('제목이 없으면 그냥 상자다', () => {
    render(<Card>x</Card>)
    expect(screen.queryByRole('region')).toBeNull()
  })
})
