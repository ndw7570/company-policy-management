import { render, screen } from '@testing-library/react'
import { Link2 } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { IconButton } from './IconButton'
import { expectNoA11yViolations } from '../test/a11y'

describe('IconButton', () => {
  it('아이콘만 있어도 접근 이름으로 읽힌다', async () => {
    const { container } = render(<IconButton icon={Link2} label="제9조 링크 복사" />)
    expect(screen.getByRole('button', { name: '제9조 링크 복사' })).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    await expectNoA11yViolations(container)
  })
  it('마우스 사용자도 이름을 볼 수 있게 title 을 단다', () => {
    render(<IconButton icon={Link2} label="링크 복사" />)
    expect(screen.getByRole('button')).toHaveAttribute('title', '링크 복사')
  })
})
