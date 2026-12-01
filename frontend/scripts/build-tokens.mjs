// tokens.json(3층 + 테마) 하나에서 CSS 변수와 TS 상수를 만든다. 값을 손으로 두 곳에 적으면 반드시 어긋난다.
// 1층 base → --<원색>, --space-*, --text-*, --motion-*, --ease-*  /  2층 semantic → --color-<역할>  /  3층 component → --c-<부품>-<자리>
// 테마 → [data-theme="<이름>"] { 덮어쓴 1 · 2층만 }
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('../src/design/', import.meta.url))
const t = JSON.parse(readFileSync(dir + 'tokens.json', 'utf8'))
const base = t.base.color
const sem = t.semantic.color
const key = (ref) => ref.replace(/[{}]/g, '')
const entries = (o) => Object.entries(o).filter(([k]) => !k.startsWith('$'))

// 참조 검사: 2층은 1층만, 3층은 2층({color.x}) 또는 1층({x})
for (const [n, ref] of entries(sem)) if (!(key(ref) in base)) throw new Error(`의미 토큰 ${n} 의 참조 ${ref} 가 원색에 없습니다`)
const compVar = (ref) => {
  const k = key(ref)
  if (k.startsWith('color.')) {
    const s = k.slice(6)
    if (!(s in sem)) throw new Error(`부품 토큰 참조 ${ref} 가 의미 토큰에 없습니다`)
    return `var(--color-${s})`
  }
  if (!(k in base)) throw new Error(`부품 토큰 참조 ${ref} 가 원색에 없습니다`)
  return `var(--${k})`
}

const head = '/* 생성 파일 — 직접 고치지 말고 tokens.json 을 고친 뒤 npm run tokens */\n'
const lines = [
  head + ':root {',
  ...entries(base).map(([n, v]) => `  --${n}: ${v};`),
  ...entries(sem).map(([n, ref]) => `  --color-${n}: var(--${key(ref)});`),
  ...entries(t.component).flatMap(([part, o]) => entries(o).map(([n, ref]) => `  --c-${part}-${n}: ${compVar(ref)};`)),
  `  --font: ${t.base.font.family};`,
  ...entries(t.base.radius).map(([n, v]) => `  --radius-${n}: ${v}px;`),
  ...entries(t.base.shadow).map(([n, v]) => `  --shadow-${n}: ${v};`),
  ...entries(t.base.text).map(([n, [size, line, weight]]) => `  --text-${n}: ${weight} ${size}px/${line}px var(--font);`),
  ...entries(t.base.space).map(([n, v]) => `  --space-${n}: ${v}px;`),
  ...entries(t.base.size).map(([n, v]) => `  --${n}: ${v}px;`),
  ...entries(t.base.motion.duration).map(([n, v]) => `  --motion-${n}: ${v}ms;`),
  ...entries(t.base.motion.easing).map(([n, v]) => `  --ease-${n}: ${v};`),
  `  --stagger: ${t.base.motion.stagger}ms;`,
  '}',
]
for (const [name, th] of entries(t.themes)) {
  lines.push(`[data-theme="${name}"] {`)
  for (const [n, v] of entries(th.color ?? {})) lines.push(`  --${n}: ${v};`)
  for (const [n, ref] of entries(th.semantic ?? {})) {
    if (!(key(ref) in base) && !(key(ref) in (th.color ?? {}))) throw new Error(`테마 ${name} 의 ${n} 참조 ${ref} 가 없습니다`)
    lines.push(`  --color-${n}: var(--${key(ref)});`)
  }
  lines.push('}')
}
lines.push('')

const color = Object.fromEntries(entries(sem).map(([n, ref]) => [n, base[key(ref)]]))
const primitive = Object.fromEntries(entries(base))
const themes = Object.fromEntries(entries(t.themes).map(([name, th]) => {
  const colors = { ...base, ...(th.color ?? {}) }
  const s = { ...sem, ...(th.semantic ?? {}) }
  return [name, Object.fromEntries(entries(s).map(([n, ref]) => [n, colors[key(ref)]]))]
}))
const ts = head.replace('/*', '//').replace(' */', '') +
  `export const color = ${JSON.stringify(color, null, 2)} as const\n\n` +
  `export const primitive = ${JSON.stringify(primitive, null, 2)} as const\n\n` +
  `/** 테마별로 풀린 의미 토큰(대비 테스트용) */\nexport const themes = ${JSON.stringify(themes, null, 2)} as const\n\n` +
  `export const motion = ${JSON.stringify(t.base.motion, null, 2)} as const\n`

writeFileSync(dir + 'tokens.css', lines.join('\n'))
writeFileSync(dir + 'tokens.ts', ts)
console.log(`tokens: 원색 ${entries(base).length} · 의미 ${entries(sem).length} · 부품 ${entries(t.component).length}묶음 · 테마 ${entries(t.themes).length}`)
