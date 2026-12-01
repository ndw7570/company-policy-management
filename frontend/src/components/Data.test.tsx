import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Table } from './Table'
import { Pagination } from './Pagination'
import { Steps } from './Steps'
import { KpiCard, ProgressBar } from './Kpi'
import { ConditionList } from './ConditionList'
import { expectNoA11yViolations } from '../test/a11y'

describe('Table', () => {
  const cols = [
    { key: 'code', label: '사규번호' },
    { key: 'name', label: '명칭' },
    { key: 'count', label: '조문 수', numeric: true },
  ]
  const rows = [
    { id: 'S0001', cells: { code: 'IXP-MP05-035', name: '출장여비규정', count: 16 } },
    { id: 'S0002', cells: { code: 'IXP-MP04-007', name: '연차및휴가관리규정', count: 12 }, selected: true },
  ]
  it('캡션 · 열 머리 scope 가 있다', async () => {
    const { container } = render(<Table caption="사규 목록" columns={cols} rows={rows} />)
    expect(screen.getByRole('table', { name: '사규 목록' })).toBeInTheDocument()
    for (const h of screen.getAllByRole('columnheader')) expect(h).toHaveAttribute('scope', 'col')
    await expectNoA11yViolations(container)
  })
  it('숫자 열은 오른쪽 정렬 고정폭 숫자', () => {
    render(<Table caption="x" columns={cols} rows={rows} />)
    expect(screen.getByRole('cell', { name: '16' })).toHaveAttribute('data-numeric', 'true')
  })
  it('선택 행은 aria-selected 로 알린다(면 색만으로 표시하지 않음)', () => {
    render(<Table caption="x" columns={cols} rows={rows} />)
    expect(screen.getByRole('row', { name: /연차및휴가관리규정/ })).toHaveAttribute('aria-selected', 'true')
  })
  it('좁은 화면에서는 표만 가로로 스크롤되고, 그 영역은 키보드로 닿는다(WCAG 1.4.10 · 2.1.1)', async () => {
    const { container } = render(<Table caption="사규 목록" columns={cols} rows={rows} />)
    const region = screen.getByRole('region', { name: '사규 목록' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toContainElement(screen.getByRole('table'))
    await expectNoA11yViolations(container)
  })
  it('옆으로 더 볼 내용이 있으면 그쪽 가장자리에 신호를 켠다(critique 2026-12-01: 390px 에서 상태 열이 말없이 잘림)', () => {
    render(<Table caption="사규 목록" columns={cols} rows={rows} />)
    const region = screen.getByRole('region', { name: '사규 목록' })
    const wrap = region.parentElement!
    Object.defineProperty(region, 'scrollWidth', { configurable: true, value: 800 })
    Object.defineProperty(region, 'clientWidth', { configurable: true, value: 300 })
    region.scrollLeft = 0
    fireEvent.scroll(region)
    expect(wrap).toHaveAttribute('data-more-right', 'true')
    expect(wrap).toHaveAttribute('data-more-left', 'false')
    region.scrollLeft = 500
    fireEvent.scroll(region)
    expect(wrap).toHaveAttribute('data-more-right', 'false')
    expect(wrap).toHaveAttribute('data-more-left', 'true')
  })
  it('신구 대조용 남색 머리 변형', () => {
    render(<Table caption="x" columns={cols} rows={rows} variant="ink" />)
    expect(screen.getByRole('table')).toHaveAttribute('data-variant', 'ink')
  })
})

describe('Pagination', () => {
  it('현재 쪽과 범위 글자를 알린다', async () => {
    const { container } = render(<Pagination page={1} pages={3} summary="26건 중 1–9" hrefFor={(p) => `#p${p}`} />)
    const nav = screen.getByRole('navigation', { name: '쪽 이동' })
    expect(within(nav).getByText('26건 중 1–9')).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: '1쪽' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: '다음 쪽' })).toHaveAttribute('href', '#p2')
    await expectNoA11yViolations(container)
  })
  it('첫 쪽에서는 이전 쪽 링크가 없다', () => {
    render(<Pagination page={1} pages={3} hrefFor={(p) => `#p${p}`} />)
    expect(screen.queryByRole('link', { name: '이전 쪽' })).toBeNull()
  })
})

describe('Steps', () => {
  it('완료는 체크 아이콘 + 「완료」 글자, 현재는 aria-current=step (색에만 기대지 않음)', async () => {
    const { container } = render(<Steps label="안건 단계" steps={['기안', '심의', '승인']} current={1} />)
    const list = screen.getByRole('list', { name: '안건 단계' })
    const items = within(list).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('완료 기안')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[2]).not.toHaveAttribute('aria-current')
    await expectNoA11yViolations(container)
  })
  it('열리지 않은 단계는 「준비 중」으로 읽힌다', () => {
    render(<Steps label="x" steps={['기안', '심의', '승인']} current={0} unavailable={[1]} />)
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('심의 준비 중')
  })
})

describe('KpiCard · ProgressBar', () => {
  it('KPI 는 라벨 · 숫자 · 단위를 한 문장으로 읽는다', async () => {
    const { container } = render(<KpiCard label="지연" value={3} unit="건" note="작성기한 경과" tone="danger" />)
    expect(screen.getByRole('group', { name: '지연' })).toHaveTextContent('지연3건작성기한 경과')
    await expectNoA11yViolations(container)
  })
  it('KPI 는 숫자에서 바로 해당 목록으로 가는 링크를 둘 수 있다(숫자만 보여 주는 대시보드 카드는 행동으로 이어지지 않는다)', async () => {
    const { container } = render(<KpiCard label="지연" value={3} unit="건" action={{ href: '#late', label: '지연 안건 보기' }} />)
    expect(screen.getByRole('link', { name: '지연 안건 보기' })).toHaveAttribute('href', '#late')
    await expectNoA11yViolations(container)
  })
  it('진척 막대는 숫자를 함께 보이고 progressbar 값이 있다', async () => {
    const { container } = render(<ProgressBar value={60} label="사규 분류 및 명칭 지침 진척" />)
    const bar = screen.getByRole('progressbar', { name: '사규 분류 및 명칭 지침 진척' })
    expect(bar).toHaveAttribute('aria-valuenow', '60')
    expect(screen.getByText('60%')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})

describe('ConditionList', () => {
  it('충족 · 미충족 · 대기를 화면 밖 글자로도 알린다', async () => {
    const { container } = render(
      <ConditionList items={[
        { state: 'ok', text: '조 수 일치 18 / 18' },
        { state: 'fail', text: '글자 차이 1건', hint: '아래에서 하나씩 해소하세요' },
        { state: 'wait', text: '상급자 승인' },
      ]} />,
    )
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('충족: 조 수 일치 18 / 18')
    expect(items[1]).toHaveTextContent('미충족: 글자 차이 1건아래에서 하나씩 해소하세요')
    expect(items[2]).toHaveTextContent('대기: 상급자 승인')
    await expectNoA11yViolations(container)
  })
})
