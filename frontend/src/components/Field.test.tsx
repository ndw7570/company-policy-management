import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Field } from './Field'
import { expectNoA11yViolations } from '../test/a11y'

describe('Field', () => {
  it('라벨이 입력에 연결된다(가안은 label 과 input 이 떨어져 있었다)', async () => {
    const { container } = render(<Field label="명칭" defaultValue="출장여비규정" />)
    expect(screen.getByRole('textbox', { name: '명칭' })).toHaveValue('출장여비규정')
    await expectNoA11yViolations(container)
  })
  it('도움말이 설명으로 읽힌다', () => {
    render(<Field label="사규번호" help="번호가 바뀌어도 연결은 사규ID로 유지됩니다" />)
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('번호가 바뀌어도 연결은 사규ID로 유지됩니다')
  })
  it('오류는 aria-invalid 와 설명으로 알린다', () => {
    render(<Field label="사유" error="사유를 입력하세요" />)
    const input = screen.getByRole('textbox', { name: '사유' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('사유를 입력하세요')
  })
  it('필수는 라벨에 「필수」 글자로 보인다(색 별표만으로 표시하지 않음)', () => {
    render(<Field label="사유" required />)
    expect(screen.getByRole('textbox', { name: '사유 필수' })).toBeRequired()
  })
  it('select · textarea 도 같은 규칙', () => {
    render(<><Field as="select" label="영역"><option>총무</option></Field><Field as="textarea" label="개정 요지" /></>)
    expect(screen.getByRole('combobox', { name: '영역' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: '개정 요지' })).toBeInTheDocument()
  })
})
