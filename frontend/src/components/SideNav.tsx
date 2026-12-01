import { useId, useState } from 'react'
import { Menu, PanelLeftClose, PanelLeftOpen, X, type LucideIcon } from 'lucide-react'
import { Icon } from './Icon'
import s from './SideNav.module.css'

export type Role = 'E' | 'O' | 'X' | 'L' | 'S'
export type NavItem = { group: string; items: { href: string; label: string; roles: string; count?: number; icon?: LucideIcon }[] }

type Props = { menu: NavItem[]; role: Role; current: string; user: { name: string; roleLabel: string } }

// 가안 MENU 구성 그대로(역할별 묶음). div 메뉴 → 링크, 현재 표시(00 G11 · G16)
// 넓은 화면: 「메뉴 접기」로 56px 아이콘 레일이 된다(DESIGN.md §메뉴). 글자는 숨겨도 이름은 남아 스크린리더 · 툴팁(title)로 읽힌다
// 좁은 화면(900px 미만): 위쪽 한 줄로 접고 「메뉴」 버튼으로 펼친다
export function SideNav({ menu, role, current, user }: Props) {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const bodyId = useId()
  const currentLabel = menu.flatMap((g) => g.items).find((m) => m.href === current)?.label
  return (
    <nav className={s.side} aria-label="주 메뉴" data-collapsed={collapsed}>
      <div className={s.head}>
        <div className={s.logo}><i aria-hidden="true">IX</i><span className={s.label}>사규 홈페이지</span></div>
        <button type="button" className={s.toggle} aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
          <Icon icon={open ? X : Menu} />
          <span>메뉴</span>
          {currentLabel && <span className={s.where}>{currentLabel}</span>}
        </button>
        <button type="button" className={s.collapse} aria-expanded={!collapsed} aria-controls={bodyId} onClick={() => setCollapsed(!collapsed)}>
          <Icon icon={collapsed ? PanelLeftOpen : PanelLeftClose} label={collapsed ? '메뉴 펼치기' : '메뉴 접기'} />
        </button>
      </div>
      <div id={bodyId} className={s.body} data-open={open}>
        {menu.map((g) => {
          const items = g.items.filter((m) => m.roles.includes(role))
          if (items.length === 0) return null
          return (
            <div key={g.group || 'base'}>
              {g.group && <div className={s.grp}><span className={s.label}>{g.group}</span></div>}
              <ul className={s.list}>
                {items.map((m) => (
                  <li key={m.href}>
                    <a href={m.href} className={s.m} aria-current={m.href === current ? 'page' : undefined} title={collapsed ? m.label : undefined}>
                      {m.icon && <Icon icon={m.icon} />}
                      {/* 메뉴 줄이 flex 라 조각마다 띄어 읽힌다(「조문 검수 , 4건」) → 이름과 화면 밖 건수를 한 조각에 */}
                      <span className={s.label}>{m.label}{m.count != null && <span className="sr-only">, {m.count}건</span>}</span>
                      {m.count != null && <span className={s.count} aria-hidden="true">{m.count}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        <div className={s.me}><span className={s.label}>{user.name}</span><span className={s.label}>{user.roleLabel}</span></div>
      </div>
    </nav>
  )
}
