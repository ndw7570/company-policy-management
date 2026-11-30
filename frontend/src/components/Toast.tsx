import { X } from 'lucide-react'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import s from './Overlay.module.css'
import { ToastContext } from './useToast'

type Toast = { id: number; text: string; tone: 'info' | 'error' }
// 동작 결과(복사 · 저장 · 발송). 낭독 영역은 처음부터 두어야 내용이 바뀔 때 읽힌다(나중에 만든 영역은 읽히지 않는 경우가 있다)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const seq = useRef(0)
  const remove = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), [])
  const show = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    const id = ++seq.current
    setItems((xs) => [...xs, { id, text, tone }])
    // 오류는 읽고 대응할 시간이 필요해 자동으로 지우지 않는다
    if (tone === 'info') setTimeout(() => remove(id), 4000)
  }, [remove])

  const render = (tone: Toast['tone']) => items.filter((t) => t.tone === tone).map((t) => (
    <div key={t.id} className={s.toast} data-tone={tone}>
      <span>{t.text}</span>
      {tone === 'error' && (
        <button type="button" className={s.toastClose} aria-label="알림 닫기" onClick={() => remove(t.id)}><Icon icon={X} /></button>
      )}
    </div>
  ))

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className={s.toastArea}>
        <div role="status" aria-live="polite">{render('info')}</div>
        <div role="alert">{render('error')}</div>
      </div>
    </ToastContext.Provider>
  )
}
