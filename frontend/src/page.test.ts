import { describe, expect, it } from 'vitest'
import html from '../index.html?raw'

// audit 2026-12-01 P1: 스크린리더 발음 언어(WCAG 3.1.1)와 탭 제목(2.4.2)
describe('index.html', () => {
  it('페이지 언어가 한국어다', () => {
    expect(html).toMatch(/<html lang="ko">/)
  })
  it('제목이 제품 이름이다(빌드 도구 기본값 아님)', () => {
    expect(html).toMatch(/<title>사규 홈페이지<\/title>/)
  })
})
