import { render, screen } from '@testing-library/react'
import { Search } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { Icon } from './Icon'
import { expectNoA11yViolations } from '../test/a11y'

describe('Icon', () => {
  it('라벨이 없으면 장식이라 보조기기에서 숨긴다', () => {
    const { container } = render(<Icon icon={Search} />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
  it('라벨이 있으면 이름 있는 그림으로 읽힌다', async () => {
    const { container } = render(<Icon icon={Search} label="검색" />)
    expect(screen.getByRole('img', { name: '검색' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
  it('크기 기본값은 16, 획은 1.75', () => {
    const { container } = render(<Icon icon={Search} />)
    const svg = container.querySelector('svg')!
    expect(svg).toHaveAttribute('width', '16')
    expect(svg).toHaveAttribute('stroke-width', '1.75')
  })
})
