import { describe, expect, it } from 'vitest'
import raw from './tokens.json'
import css from './tokens.css?raw'
import { color, themes } from './tokens.ts'

const base = raw.base.color as Record<string, string>
const semantic = raw.semantic.color as Record<string, string>
const component = raw.component as unknown as Record<string, Record<string, string>>
const key = (ref: string) => ref.replace(/[{}]/g, '')
const named = (o: Record<string, unknown>) => Object.entries(o).filter(([k]) => !k.startsWith('$'))

describe('토큰 생성물 (3층 + 테마)', () => {
  it('2층(의미)은 모두 1층(원색)으로 풀린다', () => {
    for (const [name, ref] of named(semantic)) {
      expect(base[key(ref as string)], `${name} → ${ref}`).toBeDefined()
      expect(color[name as keyof typeof color]).toBe(base[key(ref as string)])
    }
  })
  it('3층(부품)은 2층 또는 1층만 가리킨다', () => {
    for (const [part, o] of named(component)) for (const [name, ref] of named(o as Record<string, string>)) {
      const k = key(ref as string)
      const ok = k.startsWith('color.') ? k.slice(6) in semantic : k in base
      expect(ok, `${part}.${name} → ${ref}`).toBe(true)
      expect(css).toContain(`--c-${part}-${name}:`)
    }
  })
  it('CSS 변수에 원색 · 의미 · 모션 토큰이 있다', () => {
    for (const [name, value] of named(base)) expect(css).toContain(`--${name}: ${value};`)
    for (const [name, ref] of named(semantic)) expect(css).toContain(`--color-${name}: var(--${key(ref as string)});`)
    for (const [name, ms] of named(raw.base.motion.duration)) expect(css).toContain(`--motion-${name}: ${ms}ms;`)
    for (const [name] of named(raw.base.motion.easing)) expect(css).toContain(`--ease-${name}:`)
  })
  it('테마는 1 · 2층만 덮어쓰고, 덮어쓴 역할은 모두 값으로 풀린다', () => {
    for (const [name, th] of named(raw.themes)) {
      const t = th as { color?: Record<string, string>; semantic?: Record<string, string> }
      expect(css).toContain(`[data-theme="${name}"] {`)
      for (const [role, ref] of named(t.semantic ?? {})) {
        const k = key(ref as string)
        expect(k in base || k in (t.color ?? {}), `${name}.${role} → ${ref}`).toBe(true)
        expect(themes[name as keyof typeof themes][role as keyof typeof color]).toBeDefined()
      }
    }
  })
})
