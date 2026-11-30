import { describe, expect, it } from 'vitest'
import raw from './tokens.json'
import css from './tokens.css?raw'
import { color } from './tokens.ts'

const primitive = raw.color.primitive as Record<string, { value: string }>
const semantic = raw.color.semantic as Record<string, string>

describe('토큰 생성물', () => {
  it('의미 토큰은 모두 원색으로 풀린다', () => {
    for (const [name, ref] of Object.entries(semantic)) {
      const key = ref.replace(/[{}]/g, '')
      expect(primitive[key], `${name} → ${ref}`).toBeDefined()
      expect(color[name as keyof typeof color]).toBe(primitive[key].value)
    }
  })
  it('CSS 변수에 원색과 의미 토큰이 모두 있다', () => {
    for (const [name, { value }] of Object.entries(primitive)) expect(css).toContain(`--${name}: ${value};`)
    for (const [name, ref] of Object.entries(semantic)) expect(css).toContain(`--color-${name}: var(--${ref.replace(/[{}]/g, '')});`)
  })
})
