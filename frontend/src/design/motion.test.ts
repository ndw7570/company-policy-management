import { describe, expect, it } from 'vitest'
import tw from './tailwind.css?raw'
import { motion } from './tokens.ts'

// DESIGN.md §5: shadcn 부품도 자기 기본값(duration-100 · tw-animate 기본)이 아니라 우리 모션 토큰으로 움직인다.
// 매핑은 tailwind.css 의 「모션 토큰 적용」 블록(레이어 밖이라 utilities 를 이긴다)
const OVERLAYS = ['alert-dialog-content', 'alert-dialog-overlay', 'dropdown-menu-content', 'tooltip-content', 'accordion-content']
const CONTROLS = ['button', 'badge', 'checkbox', 'radio-group-item', 'switch', 'switch-thumb', 'tabs-trigger', 'input', 'textarea', 'pagination-link', 'dropdown-menu-item', 'accordion-trigger']

describe('모션 토큰 적용 (shadcn)', () => {
  it('열림 · 닫힘 부품은 motion-basic · ease-out 으로 움직인다', () => {
    const block = tw.slice(tw.indexOf('/* 모션 토큰 적용'))
    for (const slot of OVERLAYS) expect(block, slot).toContain(`[data-slot="${slot}"]`)
    expect(block).toContain('animation-duration: var(--motion-basic)')
    expect(block).toContain('animation-timing-function: var(--ease-out)')
  })
  it('올림 · 누름 · 켜짐 전환은 motion-quick 이다', () => {
    const block = tw.slice(tw.indexOf('/* 모션 토큰 적용'))
    for (const slot of CONTROLS) expect(block, slot).toContain(`[data-slot="${slot}"]`)
    expect(block).toContain('transition-duration: var(--motion-quick)')
  })
  it('토큰 값은 세 단계가 커지는 순서다', () => {
    expect(motion.duration.quick).toBeLessThan(motion.duration.basic)
    expect(motion.duration.basic).toBeLessThan(motion.duration.gentle)
  })
})
