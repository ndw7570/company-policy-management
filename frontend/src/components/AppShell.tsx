import type { ReactNode } from 'react'
import s from './AppShell.module.css'

export function AppShell({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <div className={s.app}>
      <a href="#main" className={s.skip}>본문으로 건너뛰기</a>
      {nav}
      <main id="main" tabIndex={-1} className={s.main}>{children}</main>
    </div>
  )
}
