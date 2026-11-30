import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Catalog } from './Catalog'
import { expectNoA11yViolations } from '../test/a11y'

// 부품은 따로 통과해도 함께 놓이면 중복 id · 랜드마크 충돌이 생길 수 있어 카탈로그 전체를 한 번 더 검사한다
describe('Catalog', () => {
  it('모든 부품이 한 화면에서 접근성 위반 없이 그려진다', async () => {
    const { container } = render(<Catalog />)
    expect(screen.getByRole('heading', { level: 1, name: '디자인 부품 카탈로그' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: '주 메뉴' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
