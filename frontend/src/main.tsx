import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// shadcn/ui(v6) 용 Tailwind. 레이어 안에 있어 레이어 밖의 global.css · CSS Modules 가 이긴다
import './design/tailwind.css'
import './design/global.css'
import App from './App.tsx'
import { Catalog } from './catalog/Catalog.tsx'

// 화면이 아직 없어 /catalog 에서 부품 카탈로그를 연다(라우터 도입 전 임시 분기)
const isCatalog = location.pathname.endsWith('/catalog') || location.hash === '#catalog'
// 탭 제목에 화면 이름을 앞세운다(같은 앱 탭 여러 개를 구분)
if (isCatalog) document.title = '디자인 부품 카탈로그 - 사규 홈페이지'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isCatalog ? <Catalog /> : <App />}</StrictMode>,
)
