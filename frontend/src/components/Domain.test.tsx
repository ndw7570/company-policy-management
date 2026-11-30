import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Toc } from './Toc'
import { ArticleBox } from './ArticleBox'
import { DiffDel, DiffIns } from './DiffText'
import { Tile, TopicColumn } from './Topic'
import { SearchPill } from './SearchPill'
import { CopyLink } from './CopyLink'
import { expectNoA11yViolations } from '../test/a11y'

describe('Toc', () => {
  it('장 제목과 조 링크, 현재 조는 aria-current, 변경 점은 글자로 읽힌다', async () => {
    const { container } = render(
      <Toc label="조문 목차" items={[
        { chapter: '제3장 국내 출장 여비' },
        { href: '#a-8', label: '제8조 식비' },
        { href: '#a-9', label: '제9조 숙박비', current: true, change: 'modified' },
      ]} />,
    )
    const nav = screen.getByRole('navigation', { name: '조문 목차' })
    expect(within(nav).getByText('제3장 국내 출장 여비')).toBeInTheDocument()
    const cur = within(nav).getByRole('link', { name: '제9조 숙박비 변경' })
    expect(cur).toHaveAttribute('aria-current', 'location')
    await expectNoA11yViolations(container)
  })
})

describe('ArticleBox', () => {
  const props = { anchorId: 'a-9', no: '제9조', title: '숙박비', paragraphs: ['① 국내 출장의 숙박비는 …', '② 제1항의 기준 금액을 넘는 …'] }
  it('조 하나가 제목 있는 영역이고 고유 앵커를 가진다', async () => {
    const { container } = render(<ArticleBox {...props} />)
    const region = screen.getByRole('region', { name: '제9조(숙박비)' })
    expect(region).toHaveAttribute('id', 'a-9')
    await expectNoA11yViolations(container)
  })
  it('동작 버튼 이름에 조 번호가 들어간다(반복 버튼 구분)', () => {
    render(<ArticleBox {...props} onCopyLink={() => {}} onCompare={() => {}} onPropose={() => {}} />)
    expect(screen.getByRole('button', { name: '제9조 링크 복사' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '제9조 신구 대조' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '제9조 개정 제안' })).toBeInTheDocument()
  })
  it('현재 조는 aria-current=location', () => {
    render(<ArticleBox {...props} current />)
    expect(screen.getByRole('region')).toHaveAttribute('aria-current', 'location')
  })
  it('바뀐 조는 변경 배지를 제목 옆에 단다', () => {
    render(<ArticleBox {...props} change="modified" />)
    expect(within(screen.getByRole('region')).getByText('변경')).toBeInTheDocument()
  })
})

describe('DiffText', () => {
  it('del · ins 요소에 화면 밖 「삭제: 추가:」를 붙인다', async () => {
    const { container } = render(<p>사용일 <DiffDel>3일</DiffDel> 전까지 <DiffIns>1영업일</DiffIns></p>)
    expect(container.querySelector('del')).toHaveTextContent('삭제: 3일')
    expect(container.querySelector('ins')).toHaveTextContent('추가: 1영업일')
    await expectNoA11yViolations(container)
  })
})

describe('Tile · TopicColumn', () => {
  it('타일 전체가 링크 하나다', async () => {
    const { container } = render(<Tile href="#tp" title="출장 · 경비" count={7} />)
    expect(screen.getByRole('link', { name: '출장 · 경비 관련 사규 7' })).toHaveAttribute('href', '#tp')
    await expectNoA11yViolations(container)
  })
  it('단계 열은 순서 목록이고 사라진 조문은 안내로 바뀐다', async () => {
    const { container } = render(
      <ol>
        <TopicColumn order={1} title="출장 전" items={[{ href: '#a', title: '출장여비규정 제4조', summary: '사전 승인 뒤 출장' }]} />
        <TopicColumn order={4} title="해외 출장" items={[{ missing: true, href: '#reg' }]} />
      </ol>,
    )
    expect(screen.getByRole('heading', { name: '1 출장 전' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '출장여비규정 제4조' })).toBeInTheDocument()
    expect(screen.getByText(/개정으로 조문이 바뀌었습니다/)).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})

describe('SearchPill', () => {
  const sugg = [
    { id: '1', label: '출장여비규정 제9조(숙박비)', kind: '조문' },
    { id: '2', label: '상황별 찾기 · 출장 · 경비', kind: '주제' },
  ]
  it('라벨 있는 combobox 이고 제안 목록을 연결한다', async () => {
    const { container } = render(<SearchPill label="사규 · 조문 검색" value="출장" onChange={() => {}} suggestions={sugg} onSelect={() => {}} />)
    const box = screen.getByRole('combobox', { name: '사규 · 조문 검색' })
    expect(box).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
  it('아래 화살표로 고르고 Enter 로 선택한다', async () => {
    const onSelect = vi.fn()
    render(<SearchPill label="검색" value="출장" onChange={() => {}} suggestions={sugg} onSelect={onSelect} />)
    screen.getByRole('combobox').focus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(screen.getByRole('option', { name: /상황별 찾기/ })).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(sugg[1])
  })
  it('Esc 로 제안을 닫는다', async () => {
    render(<SearchPill label="검색" value="출장" onChange={() => {}} suggestions={sugg} onSelect={() => {}} />)
    screen.getByRole('combobox').focus()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listbox')).toBeNull()
  })
})

describe('CopyLink', () => {
  it('복사하고 결과를 낭독 영역에 알린다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<CopyLink url="https://x/r/S0001/a/9" target="제9조" />)
    await userEvent.click(screen.getByRole('button', { name: '제9조 링크 복사' }))
    expect(writeText).toHaveBeenCalledWith('https://x/r/S0001/a/9')
    expect(await screen.findByRole('status')).toHaveTextContent('복사했습니다')
  })
})
