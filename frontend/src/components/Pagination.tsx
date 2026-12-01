import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Pagination as UiPagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination'
import { cn } from '@/lib/utils'

type Props = { page: number; pages: number; summary?: string; hrefFor: (p: number) => string }

// 쪽 이동 링크는 버튼처럼 보인다: 전역 링크 밑줄 · 파랑을 끈다
const LINK = 'no-underline text-[var(--color-text)]'

// v6: shadcn Pagination. 「이전 · 다음」 글자는 shadcn 기본(영어) 대신 한국어 이름을 단다
export function Pagination({ page, pages, summary, hrefFor }: Props) {
  const nums = Array.from({ length: pages }, (_, i) => i + 1)
  return (
    <UiPagination aria-label="쪽 이동" className="mx-0 mt-2 justify-end">
      <PaginationContent className="gap-1">
        {summary && <li className="mr-1 text-[var(--color-text-muted)] [font:var(--text-caption)]">{summary}</li>}
        {page > 1 && <PaginationItem><PaginationLink href={hrefFor(page - 1)} aria-label="이전 쪽" className={LINK}><ChevronLeft aria-hidden="true" /></PaginationLink></PaginationItem>}
        {nums.map((n) => (
          <PaginationItem key={n}>
            <PaginationLink href={hrefFor(n)} aria-label={`${n}쪽`} isActive={n === page}
              className={cn(LINK, 'data-[active=true]:bg-[var(--gray-90)] data-[active=true]:text-[var(--white)] data-[active=true]:border-transparent')}>{n}</PaginationLink>
          </PaginationItem>
        ))}
        {page < pages && <PaginationItem><PaginationLink href={hrefFor(page + 1)} aria-label="다음 쪽" className={LINK}><ChevronRight aria-hidden="true" /></PaginationLink></PaginationItem>}
      </PaginationContent>
    </UiPagination>
  )
}
