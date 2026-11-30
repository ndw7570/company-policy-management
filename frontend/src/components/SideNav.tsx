import s from './SideNav.module.css'

export type Role = 'E' | 'O' | 'X' | 'L' | 'S'
export type NavItem = { group: string; items: { href: string; label: string; roles: string; count?: number }[] }

type Props = { menu: NavItem[]; role: Role; current: string; user: { name: string; roleLabel: string } }

// 가안 MENU 구성 그대로(역할별 묶음). div 메뉴 → 링크, 현재 표시에 왼쪽 막대(00 G11 · G16)
export function SideNav({ menu, role, current, user }: Props) {
  return (
    <nav className={s.side} aria-label="주 메뉴">
      <div className={s.logo}><i aria-hidden="true">IX</i> 사규 홈페이지</div>
      {menu.map((g) => {
        const items = g.items.filter((m) => m.roles.includes(role))
        if (items.length === 0) return null
        return (
          <div key={g.group || 'base'}>
            {g.group && <div className={s.grp}>{g.group}</div>}
            <ul className={s.list}>
              {items.map((m) => (
                <li key={m.href}>
                  <a href={m.href} className={s.m} aria-current={m.href === current ? 'page' : undefined}>
                    <span>{m.label}</span>
                    {m.count != null && (
                      <>
                        <span className={s.count} aria-hidden="true">{m.count}</span>
                        <span className="sr-only">, {m.count}건</span>
                      </>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <div className={s.me}>{user.name}<span>{user.roleLabel}</span></div>
    </nav>
  )
}
