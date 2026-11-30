import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './design/global.css'
import App from './App.tsx'
import { Catalog } from './catalog/Catalog.tsx'

// 화면이 아직 없어 /catalog 에서 부품 카탈로그를 연다(라우터 도입 전 임시 분기)
const isCatalog = location.pathname.endsWith('/catalog') || location.hash === '#catalog'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isCatalog ? <Catalog /> : <App />}</StrictMode>,
)
