// tokens.json 하나에서 CSS 변수와 TS 상수를 만든다. 값을 손으로 두 곳에 적으면 반드시 어긋난다.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('../src/design/', import.meta.url))
const t = JSON.parse(readFileSync(dir + 'tokens.json', 'utf8'))
const prim = t.color.primitive
const sem = t.color.semantic
const key = (ref) => ref.replace(/[{}]/g, '')

for (const [name, ref] of Object.entries(sem)) {
  if (!prim[key(ref)]) throw new Error(`의미 토큰 ${name} 의 참조 ${ref} 가 원색에 없습니다`)
}

const head = '/* 생성 파일 — 직접 고치지 말고 tokens.json 을 고친 뒤 npm run tokens */\n'
const css = [
  head + ':root {',
  ...Object.entries(prim).map(([n, v]) => `  --${n}: ${v.value};`),
  ...Object.entries(sem).map(([n, ref]) => `  --color-${n}: var(--${key(ref)});`),
  `  --font: ${t.font.family};`,
  ...Object.entries(t.radius).map(([n, v]) => `  --radius-${n}: ${v}px;`),
  ...Object.entries(t.shadow).map(([n, v]) => `  --shadow-${n}: ${v};`),
  ...Object.entries(t.text).map(([n, [size, line, weight]]) => `  --text-${n}: ${weight} ${size}px/${line}px var(--font);`),
  ...Object.entries(t.space).map(([n, v]) => `  --space-${n}: ${v}px;`),
  ...Object.entries(t.size).map(([n, v]) => `  --${n}: ${v}px;`),
  '}',
  '',
].join('\n')

const resolved = Object.fromEntries(Object.entries(sem).map(([n, ref]) => [n, prim[key(ref)].value]))
const ts = head.replace('/*', '//').replace(' */', '') +
  `export const color = ${JSON.stringify(resolved, null, 2)} as const\n\n` +
  `export const primitive = ${JSON.stringify(Object.fromEntries(Object.entries(prim).map(([n, v]) => [n, v.value])), null, 2)} as const\n`

writeFileSync(dir + 'tokens.css', css)
writeFileSync(dir + 'tokens.ts', ts)
console.log(`tokens: 원색 ${Object.keys(prim).length} · 의미 ${Object.keys(sem).length}`)
