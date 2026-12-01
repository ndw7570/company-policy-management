import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'
import { expectNoA11yViolations } from '../test/a11y'

const tone = (el: HTMLElement) => el.getAttribute('data-tone')

describe('Badge — 축별 색 (01_토큰 §2)', () => {
  it.each([
    ['draft', '초안', 'gray'], ['review', '심의', 'info'], ['approved', '확정', 'success'],
    ['discarded', '폐기', 'gray'], ['unreviewed', '검수 전', 'warning'], ['noBody', '본문 없음', 'out'],
  ] as const)('판 상태 %s → %s · %s', (value, label, t) => {
    render(<Badge axis="revision" value={value} />)
    const el = screen.getByText(label).closest('[data-tone]') as HTMLElement
    expect(tone(el)).toBe(t)
  })

  it('판 상태는 화면 밖 「판 상태: 」 접두를 붙여 무엇의 상태인지 읽힌다', () => {
    const { container } = render(<Badge axis="revision" value="approved" />)
    expect(container.textContent).toBe('판 상태: 확정')
  })

  it('폐기는 취소선이다', () => {
    render(<Badge axis="revision" value="discarded" />)
    expect(screen.getByText('폐기').closest('[data-tone]')).toHaveAttribute('data-strike', 'true')
  })

  it.each([['added', '신설', 'success'], ['modified', '변경', 'warning'], ['deleted', '삭제', 'red'], ['rewritten', '전부개정', 'info']] as const)(
    '변경 %s → %s · %s', (value, label, t) => {
      render(<Badge axis="change" value={value} />)
      expect(tone(screen.getByText(label))).toBe(t)
    })

  it.each([['normal', '정상', 'gray'], ['running', '진행', 'info'], ['late', '지연', 'red'], ['done', '완료', 'success'], ['failed', '실패', 'red'], ['recess', '휴회', 'gray']] as const)(
    '운영 %s → %s · %s', (value, label, t) => {
      render(<Badge axis="ops" value={value} />)
      expect(tone(screen.getByText(label))).toBe(t)
    })

  it('운영 상태는 글자를 바꿔 쓸 수 있다(「지연 9일」)', () => {
    render(<Badge axis="ops" value="late">지연 9일</Badge>)
    expect(screen.getByText('지연 9일')).toHaveAttribute('data-tone', 'red')
  })

  it('분류 · 판 종류는 언제나 회색이다(가안의 「전사공개」 초록 · 「제정」 파랑 금지)', () => {
    render(<><Badge axis="class">전사공개</Badge><Badge axis="class">제정</Badge><Badge axis="class">개정 1</Badge></>)
    for (const t of ['전사공개', '제정', '개정 1']) expect(tone(screen.getByText(t))).toBe('gray')
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<p><Badge axis="revision" value="review" /> <Badge axis="change" value="added" /> <Badge axis="class">규정</Badge></p>)
    await expectNoA11yViolations(container)
  })
})
