import type { ReactNode } from 'react'
import s from './AppShell.module.css'

// v4 IXDE Shell: GNB(왼쪽) + Header(위) + 본문. header 는 선택(넘기면 banner 랜드마크로 그린다)
export function AppShell({ nav, header, children }: { nav: ReactNode; header?: ReactNode; children: ReactNode }) {
  return (
    <div className={s.app}>
      <a href="#main" className={s.skip}>본문으로 건너뛰기</a>
      {nav}
      <div className={s.col}>
        {header && <header className={s.header}>{header}</header>}
        <main id="main" tabIndex={-1} className={s.main}>{children}</main>
      </div>
    </div>
  )
}
