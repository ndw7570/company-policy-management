import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'
import { expectNoA11yViolations } from './test/a11y'

describe('App', () => {
  it('본문 랜드마크를 그린다', async () => {
    const { container } = render(<App />)
    expect(screen.getByRole('main')).toHaveTextContent('사규')
    await expectNoA11yViolations(container)
  })
})
