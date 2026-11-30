import type { ReactNode } from 'react'
import s from './Domain.module.css'

// 가안 .del · .add 를 의미 요소로. 많은 스크린리더가 del · ins 를 기본으로 읽지 않아 화면 밖 글자를 넣는다(03 A6)
export function DiffDel({ children }: { children: ReactNode }) {
  return <del className={s.del}><span className="sr-only">삭제: </span>{children}</del>
}

export function DiffIns({ children }: { children: ReactNode }) {
  return <ins className={s.ins}><span className="sr-only">추가: </span>{children}</ins>
}
