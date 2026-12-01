import { useId, useState } from 'react'
import { ChevronDown, Menu, PanelLeftClose, PanelLeftOpen, X, type LucideIcon } from 'lucide-react'
import { Icon } from './Icon'
import s from './SideNav.module.css'

export type Role = 'E' | 'O' | 'X' | 'L' | 'S'
export type SubItem = { href: string; label: string }
export type NavItem = { group: string; items: { href: string; label: string; roles: string; count?: number; icon?: LucideIcon; children?: SubItem[] }[] }

type Props = { menu: NavItem[]; role: Role; current: string; user: { name: string; roleLabel: string } }

// 가안 MENU 구성 그대로(역할별 묶음). div 메뉴 → 링크, 현재 표시(00 G11 · G16)
// 넓은 화면: 「메뉴 접기」로 56px 아이콘 레일이 된다(DESIGN.md §7). 글자는 숨겨도 이름은 남아 스크린리더 · 툴팁(title)로 읽힌다
// 좁은 화면(900px 미만): 위쪽 한 줄로 접고 「메뉴」 버튼으로 펼친다
// 하위 메뉴: 한 단계만. 현재 위치가 하위에 있으면 상위는 처음부터 펼쳐진다
export function SideNav({ menu, role, current, user }: Props) {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(menu.flatMap((g) => g.items).filter((m) => m.children?.some((c) => c.href === current)).map((m) => [m.href, true])),
  )
  const bodyId = useId()
  const all = menu.flatMap((g) => g.items)
  const currentLabel = all.find((m) => m.href === current)?.label ?? all.flatMap((m) => m.children ?? []).find((c) => c.href === current)?.label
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
                {items.map((m) => {
                  const subId = `${bodyId}-${m.href.replace(/[^a-z0-9]/gi, '')}`
                  const isOpen = expanded[m.href] ?? false
                  const childCurrent = m.children?.some((c) => c.href === current)
                  return (
                    <li key={m.href}>
                      <div className={s.item}>
                        <a href={m.href} className={s.m} aria-current={m.href === current ? 'page' : childCurrent ? 'true' : undefined} title={collapsed ? m.label : undefined}>
                          {m.icon && <Icon icon={m.icon} />}
                          {/* 메뉴 줄이 flex 라 조각마다 띄어 읽힌다(「조문 검수 , 4건」) → 이름과 화면 밖 건수를 한 조각에 */}
                          <span className={s.label}>{m.label}{m.count != null && <span className="sr-only">, {m.count}건</span>}</span>
                          {m.count != null && <span className={s.count} aria-hidden="true">{m.count}</span>}
                        </a>
                        {m.children && (
                          // 펼침 버튼은 링크 안이 아니라 옆에: 링크는 이동, 버튼은 펼침(한 요소에 두 동작을 두지 않는다. 링크 안 버튼은 접근성 위반)
                          <button type="button" className={s.subToggle} aria-expanded={isOpen} aria-controls={subId}
                            onClick={() => setExpanded({ ...expanded, [m.href]: !isOpen })}>
                            <Icon icon={ChevronDown} size={14} label={`${m.label} 하위 메뉴 ${isOpen ? '접기' : '펼치기'}`} />
                          </button>
                        )}
                      </div>
                      {m.children && isOpen && (
                        <ul id={subId} className={s.sub}>
                          {m.children.map((c) => (
                            <li key={c.href}>
                              <a href={c.href} className={s.m} aria-current={c.href === current ? 'page' : undefined}><span className={s.label}>{c.label}</span></a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
        <div className={s.me}><span className={s.label}>{user.name}</span><span className={s.label}>{user.roleLabel}</span></div>
      </div>
    </nav>
  )
}
