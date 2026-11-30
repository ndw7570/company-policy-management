import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Banner } from './Banner'
import { expectNoA11yViolations } from '../test/a11y'

describe('Banner', () => {
  it.each([['info', '정보'], ['warn', '주의'], ['error', '오류']] as const)('%s 는 「%s」를 글자로도 알린다(색에만 기대지 않음)', async (tone, word) => {
    const { container } = render(<Banner tone={tone}>확정할 수 없습니다.</Banner>)
    expect(screen.getByRole('img', { name: word })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
  it('나중에 나타나는 오류는 live 로 바로 읽힌다', () => {
    render(<Banner tone="error" live>저장하지 못했습니다.</Banner>)
    expect(screen.getByRole('alert')).toHaveTextContent('저장하지 못했습니다.')
  })
  it('처음부터 있는 띠는 낭독을 끼어들지 않는다', () => {
    render(<Banner tone="warn">전환일에만 씁니다.</Banner>)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })
  it('오른쪽에 동작을 둘 수 있다', () => {
    render(<Banner tone="warn" action={<a href="#d">현행과 대조</a>}>수정안이 심의 중입니다.</Banner>)
    expect(screen.getByRole('link', { name: '현행과 대조' })).toBeInTheDocument()
  })
})
