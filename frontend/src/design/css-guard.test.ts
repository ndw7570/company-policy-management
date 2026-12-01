import { describe, expect, it } from 'vitest'

// 「어떤 글자는 크고 어떤 글자는 작다」의 원인은 부품마다 px 를 직접 고른 것이었다(05_조화_감사).
// 단계 밖 값이 다시 들어오면 여기서 막는다. Node fs 대신 Vite glob 으로 읽어 앱 타입 설정 그대로 검사된다.
const SOURCES = {
  ...import.meta.glob<string>('../components/*.css', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob<string>('../catalog/*.css', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob<string>('./global.css', { query: '?raw', import: 'default', eager: true }),
}

type Decl = { file: string; line: number; prop: string; value: string }

function declarations(): Decl[] {
  const out: Decl[] = []
  for (const [file, raw] of Object.entries(SOURCES)) {
    // 주석 안 글자는 지우되 줄 수는 남겨 위치가 맞게
    const text = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    text.split('\n').forEach((ln, i) => {
      for (const m of ln.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) out.push({ file, line: i + 1, prop: m[1], value: m[2].trim() })
    })
  }
  return out
}

const where = (d: Decl) => `${d.file}:${d.line} ${d.prop}: ${d.value}`
// 간격 단계 + 예외 둘: 탭 밑줄 겹침 -1px, 조문 내어쓰기 --indent-hang(글자 크기 비례라 em)
const SPACE_PART = /^(0|auto|-1px|var\(--space-\d\)|var\(--indent-hang\)|calc\(.*var\(--(space-\d|indent-hang)\).*\))$/

// calc( … ) 안의 공백으로 나누지 않도록 괄호 깊이를 보며 자른다
function splitTop(v: string): string[] {
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of v) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ' ' && depth === 0) { if (cur) parts.push(cur); cur = '' } else cur += ch
  }
  if (cur) parts.push(cur)
  return parts
}

describe('CSS 단계 지키기', () => {
  const all = declarations()

  it('검사할 CSS 를 실제로 읽었다(빈 목록으로 조용히 통과하지 않게)', () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThanOrEqual(10)
    expect(all.length).toBeGreaterThan(100)
  })

  it('font-size 를 직접 쓰지 않는다', () => {
    expect(all.filter((d) => d.prop === 'font-size').map(where)).toEqual([])
  })

  it('font 는 글자 역할 토큰만 쓴다', () => {
    const bad = all.filter((d) => d.prop === 'font' && !/^(var\(--text-[a-z-]+\)|inherit)$/.test(d.value))
    expect(bad.map(where)).toEqual([])
  })

  it('padding · margin · gap 은 간격 단계만 쓴다', () => {
    const props = /^(padding|margin|gap|row-gap|column-gap)(-(top|right|bottom|left))?$/
    const bad = all.filter((d) => props.test(d.prop) && !splitTop(d.value).every((p) => SPACE_PART.test(p)))
    expect(bad.map(where)).toEqual([])
  })

  it('border-radius 는 반경 토큰만 쓴다', () => {
    const bad = all.filter((d) => d.prop === 'border-radius' && !/^(var\(--radius-[a-z]+\)|50%|0)$/.test(d.value))
    expect(bad.map(where)).toEqual([])
  })
})

// 모션(DESIGN.md §모션): 길이는 --motion-*, 이징은 --ease-* 만. 밀리초 · cubic-bezier 를 직접 적으면 막는다
describe('CSS 가드 - 모션', () => {
  const MOTION = declarations().filter((d) => /^(transition|animation)(-duration|-timing-function)?$/.test(d.prop))
  it('전환 · 애니메이션 값에 밀리초나 베지어를 직접 쓰지 않는다', () => {
    // 예외 하나: prefers-reduced-motion 의 0.01ms 일괄 끄기(global.css)
    const bad = MOTION.filter((d) => d.value !== '0.01ms !important' && /\d+m?s\b|cubic-bezier|ease-in|ease-out|linear\(/.test(d.value) && !/var\(--(motion|ease)-/.test(d.value))
    expect(bad.map(where)).toEqual([])
  })
})
