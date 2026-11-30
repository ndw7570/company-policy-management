import { createContext, useContext } from 'react'

export type ToastApi = { show: (text: string, tone?: 'info' | 'error') => void }

// 컴포넌트 파일과 나눠 둔다: 한 파일에서 컴포넌트와 훅을 같이 내보내면 개발 중 즉시 갱신(fast refresh)이 꺼진다
export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast 는 ToastProvider 안에서만 쓸 수 있습니다')
  return ctx
}
