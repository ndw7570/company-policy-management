import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'
import { expectNoA11yViolations } from '../test/a11y'

describe('Button', () => {
  it('기본은 type=button 이라 폼을 실수로 제출하지 않는다', () => {
    render(<Button>취소</Button>)
    expect(screen.getByRole('button', { name: '취소' })).toHaveAttribute('type', 'button')
  })

  it.each(['default', 'primary', 'danger'] as const)('%s 변형은 접근성 위반이 없다', async (variant) => {
    const { container } = render(<Button variant={variant}>확정</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', variant)
    await expectNoA11yViolations(container)
  })

  it('비활성은 이유를 글자로 보여 주고 이름에 연결하며 누르지 않는다', async () => {
    const onClick = vi.fn()
    render(<Button disabledReason="차이 1건이 남았습니다" onClick={onClick}>검수 끝내기</Button>)
    const btn = screen.getByRole('button', { name: '검수 끝내기' })
    expect(btn).toHaveAttribute('aria-disabled', 'true')
    expect(btn).toHaveAccessibleDescription('차이 1건이 남았습니다')
    expect(screen.getByText('차이 1건이 남았습니다')).toBeVisible()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('비활성이어도 키보드로 닿는다(이유를 들을 수 있게 disabled 속성을 쓰지 않음)', () => {
    render(<Button disabledReason="남은 조건 2개">확정</Button>)
    expect(screen.getByRole('button')).not.toBeDisabled()
  })

  it('처리 중에는 aria-busy 이고 다시 누를 수 없다', async () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>보내기</Button>)
    const btn = screen.getByRole('button', { name: '보내기' })
    expect(btn).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('정상일 때 누르면 실행한다', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>저장</Button>)
    await userEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})

// DESIGN.md §6.1: 크기 3단은 data-size 로 드러나고, lg 는 shadcn 36 이 아니라 우리 48(control-lg) 이다
describe('Button 크기', () => {
  it('기본은 md, sm · lg 를 고를 수 있다', () => {
    render(<><Button>기본</Button><Button size="sm">작게</Button><Button size="lg">크게</Button></>)
    expect(screen.getByRole('button', { name: '기본' })).toHaveAttribute('data-size', 'md')
    expect(screen.getByRole('button', { name: '작게' })).toHaveAttribute('data-size', 'sm')
    expect(screen.getByRole('button', { name: '크게' })).toHaveAttribute('data-size', 'lg')
    expect(screen.getByRole('button', { name: '크게' }).className).toContain('--control-lg')
  })
})
