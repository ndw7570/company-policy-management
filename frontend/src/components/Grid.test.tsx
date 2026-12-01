import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DatePicker } from './DatePicker'
import { Popover } from './Popover'
import { Table } from './Table'
import { expectNoA11yViolations } from '../test/a11y'

const cols = [
  { key: 'name', label: '사규', sortable: true },
  { key: 'due', label: '작성기한', sortable: true },
  { key: 'count', label: '조문 수', numeric: true },
]
const rows = [
  { id: 'a', cells: { name: '출장여비규정', due: '2026-12-10', count: 16 } },
  { id: 'b', cells: { name: '윤리규정', due: '2026-12-01', count: 12 } },
]

describe('Popover', () => {
  it('버튼으로 열리고 제목이 이름이 되며 Esc 로 닫힌다', async () => {
    render(<Popover title="필터" trigger={<button type="button">필터 열기</button>}><p>영역: 총무</p></Popover>)
    await userEvent.click(screen.getByRole('button', { name: '필터 열기' }))
    const dlg = await screen.findByRole('dialog', { name: '필터' })
    expect(dlg).toHaveTextContent('영역: 총무')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: '필터 열기' })).toHaveFocus()
  })
})

describe('DatePicker', () => {
  it('라벨이 이름이 되고, 달력에서 고르면 한국어로 보이며 onChange 가 온다', async () => {
    const onChange = vi.fn()
    const { container } = render(<DatePicker label="작성기한" defaultValue={new Date(2026, 11, 10)} onChange={onChange} help="연도-월-일" />)
    const btn = screen.getByRole('button', { name: /작성기한/ })
    expect(btn).toHaveTextContent('2026년 12월 10일')
    expect(btn).toHaveAccessibleDescription('연도-월-일')
    await userEvent.click(btn)
    const day = await screen.findByRole('button', { name: /12월 1일/ })
    await userEvent.click(day)
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange.mock.calls[0][0].getDate()).toBe(1)
    await expectNoA11yViolations(container)
  })
})

describe('Table 정렬 · 일괄 선택 (데이터 그리드)', () => {
  it('정렬 가능한 머리는 버튼이고 aria-sort 로 방향을 알리며 누르면 다음 방향을 돌려준다', async () => {
    const onSort = vi.fn()
    render(<Table caption="사규 목록" columns={cols} rows={rows} sort={{ key: 'name', dir: 'asc' }} onSort={onSort} />)
    expect(screen.getByRole('columnheader', { name: /사규/ })).toHaveAttribute('aria-sort', 'ascending')
    expect(screen.getByRole('columnheader', { name: /작성기한/ })).toHaveAttribute('aria-sort', 'none')
    await userEvent.click(screen.getByRole('button', { name: '사규' }))
    expect(onSort).toHaveBeenCalledWith({ key: 'name', dir: 'desc' })
  })
  it('행마다 이름 붙은 체크박스, 전체 선택, 선택 건수 도구줄', async () => {
    const onSel = vi.fn()
    const { rerender, container } = render(<Table caption="사규 목록" columns={cols} rows={rows} selectedIds={[]} onSelectionChange={onSel} bulkActions={<button type="button">내보내기</button>} />)
    await userEvent.click(screen.getByRole('checkbox', { name: '출장여비규정 선택' }))
    expect(onSel).toHaveBeenCalledWith(['a'])
    rerender(<Table caption="사규 목록" columns={cols} rows={rows} selectedIds={['a']} onSelectionChange={onSel} bulkActions={<button type="button">내보내기</button>} />)
    const bar = screen.getByRole('toolbar', { name: '선택한 행 동작' })
    expect(within(bar).getByRole('status')).toHaveTextContent('1건 선택')
    expect(screen.getByRole('row', { name: /출장여비규정/ })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(screen.getByRole('checkbox', { name: '전체 선택' }))
    expect(onSel).toHaveBeenLastCalledWith(['a', 'b'])
    await expectNoA11yViolations(container)
  })
})
