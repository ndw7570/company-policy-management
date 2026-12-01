import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from './ConfirmDialog'
import { ToastProvider } from './Toast'
import { useToast } from './useToast'
import { Tooltip } from './Tooltip'
import { expectNoA11yViolations } from '../test/a11y'

function DialogHarness({ onConfirm = () => {} }: { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>확정</button>
      <ConfirmDialog open={open} title="확정" confirmLabel="확정" tone="danger"
        onConfirm={() => { onConfirm(); setOpen(false) }} onCancel={() => setOpen(false)}>
        판이 잠기고 개정 3이 현행이 됩니다. 되돌릴 수 없습니다.
      </ConfirmDialog>
    </>
  )
}

describe('ConfirmDialog', () => {
  it('모달 대화상자로 열리고 첫 포커스는 「취소」', async () => {
    render(<DialogHarness />)
    await userEvent.click(screen.getByRole('button', { name: '확정' }))
    // v6: 되돌릴 수 없는 확인이라 alertdialog. Radix 는 aria-modal 대신 뒤쪽 내용을 aria-hidden 으로 가린다
    const dialog = screen.getByRole('alertdialog', { name: '확정' })
    expect(document.querySelector('main, body > div[aria-hidden="true"]')).not.toBeNull()
    expect(dialog).toHaveAccessibleDescription('판이 잠기고 개정 3이 현행이 됩니다. 되돌릴 수 없습니다.')
    expect(screen.getByRole('button', { name: '취소' })).toHaveFocus()
    await expectNoA11yViolations(document.body)
  })
  it('Tab 이 대화상자 안에서만 돈다', async () => {
    render(<DialogHarness />)
    await userEvent.click(screen.getByRole('button', { name: '확정' }))
    await userEvent.tab()
    expect(screen.getAllByRole('button', { name: '확정' }).at(-1)).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: '취소' })).toHaveFocus()
  })
  it('Esc 로 닫히고 포커스가 연 버튼으로 돌아간다', async () => {
    render(<DialogHarness />)
    const opener = screen.getByRole('button', { name: '확정' })
    await userEvent.click(opener)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(opener).toHaveFocus()
  })
  it('확정을 누르면 실행한다', async () => {
    const onConfirm = vi.fn()
    render(<DialogHarness onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole('button', { name: '확정' }))
    await userEvent.click(screen.getAllByRole('button', { name: '확정' }).at(-1)!)
    expect(onConfirm).toHaveBeenCalledOnce()
  })
})

function ToastHarness() {
  const toast = useToast()
  return (
    <>
      <button type="button" onClick={() => toast.show('저장했습니다')}>저장</button>
      <button type="button" onClick={() => toast.show('보내지 못했습니다. 다시 시도하세요', 'error')}>보내기</button>
    </>
  )
}

describe('Toast', () => {
  afterEach(() => vi.useRealTimers())
  it('결과를 polite 낭독 영역에 띄우고 4초 뒤 사라진다', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(<ToastProvider><ToastHarness /></ToastProvider>)
    await userEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(screen.getByRole('status')).toHaveTextContent('저장했습니다')
    act(() => { vi.advanceTimersByTime(4100) })
    expect(screen.getByRole('status')).not.toHaveTextContent('저장했습니다')
  })
  it('오류는 alert 이고 닫기 전까지 남는다', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(<ToastProvider><ToastHarness /></ToastProvider>)
    await userEvent.click(screen.getByRole('button', { name: '보내기' }))
    act(() => { vi.advanceTimersByTime(10000) })
    expect(screen.getByRole('alert')).toHaveTextContent('보내지 못했습니다')
    await userEvent.click(screen.getByRole('button', { name: '알림 닫기' }))
    expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  })
})

describe('Tooltip', () => {
  it('키보드 포커스로도 열리고 설명으로 연결되며 Esc 로 닫힌다', async () => {
    render(<Tooltip text="남은 조건 2개"><button type="button">확정</button></Tooltip>)
    await userEvent.tab()
    const btn = screen.getByRole('button', { name: '확정' })
    expect(btn).toHaveFocus()
    expect(screen.getByRole('tooltip')).toHaveTextContent('남은 조건 2개')
    expect(btn).toHaveAccessibleDescription('남은 조건 2개')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })
})
