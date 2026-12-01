import { useEffect, useRef, type ReactNode } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  title: string
  confirmLabel: string
  tone?: 'primary' | 'danger'
  children: ReactNode
  onConfirm: () => void
  onCancel: () => void
}

// v6: shadcn AlertDialog(Radix). 되돌릴 수 없는 동작(확정 · 폐기 · 발송 · 강제 해제) 확인이라 alertdialog 가 맞는 역할이다.
// Radix 가 첫 포커스를 「취소」에 두고(실수로 Enter 를 눌러도 실행되지 않게), Tab 을 안에 가두고, Esc 로 닫은 뒤 연 자리로 포커스를 돌린다
export function ConfirmDialog({ open, title, confirmLabel, tone = 'primary', children, onConfirm, onCancel }: Props) {
  // 여는 버튼(Trigger) 없이 열리는 대화상자라 Radix 가 돌아갈 자리를 모른다 → 열 때 포커스 자리를 기억했다가 닫힐 때 돌려준다
  const opener = useRef<HTMLElement | null>(null)
  useEffect(() => { if (open) opener.current = document.activeElement as HTMLElement | null }, [open])
  return (
    <AlertDialog open={open} onOpenChange={(o) => { if (!o) onCancel() }}>
      <AlertDialogContent onCloseAutoFocus={(e) => { e.preventDefault(); opener.current?.focus() }}>
        <AlertDialogHeader>
          <AlertDialogTitle className="[font:var(--text-title)]">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-[var(--color-text)] [font:var(--text-body)]">{children}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}
            className={cn('font-bold', tone === 'danger' && 'bg-[var(--color-danger)] text-[var(--white)] hover:bg-[var(--danger-50)]')}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
