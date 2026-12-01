import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom 에 없는 ResizeObserver: Radix 툴팁 · 팝오버가 위치를 잴 때 쓴다(v6 shadcn). 테스트에서는 재는 일이 필요 없어 빈 구현
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
