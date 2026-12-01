/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  // 기본 5173 은 다른 프로젝트와 겹쳐 엉뚱한 앱이 뜬다. P017 전용 고정 포트, 사용 중이면 실패시킨다.
  server: { port: 5317, strictPort: true },
  preview: { port: 5317, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
