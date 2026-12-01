import { Bell, BookOpen, Briefcase, ClipboardCheck, Gauge, Home, Plane, Repeat, Search, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { AppShell } from '../components/AppShell'
import { ArticleBox } from '../components/ArticleBox'
import { Badge } from '../components/Badge'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Checkbox, RadioGroup } from '../components/Choice'
import { ConditionList } from '../components/ConditionList'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { CopyLink } from '../components/CopyLink'
import { DiffDel, DiffIns } from '../components/DiffText'
import { Field } from '../components/Field'
import { IconButton } from '../components/IconButton'
import { KpiCard, ProgressBar } from '../components/Kpi'
import { MetaLine, PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { SearchPill } from '../components/SearchPill'
import { SideNav, type NavItem } from '../components/SideNav'
import { Steps } from '../components/Steps'
import { Table } from '../components/Table'
import { Tabs } from '../components/Tabs'
import { Toc } from '../components/Toc'
import { ToastProvider } from '../components/Toast'
import { Tile, TopicColumn } from '../components/Topic'
import { Tooltip } from '../components/Tooltip'
import { useToast } from '../components/useToast'
import { Copy, Link2, Trash2 } from 'lucide-react'
import { Accordion } from '../components/Accordion'
import { DatePicker } from '../components/DatePicker'
import { Popover } from '../components/Popover'
import type { Sort } from '../components/Table'
import { Icon } from '../components/Icon'
import { ActionMenu } from '../components/ActionMenu'
import { EmptyState } from '../components/EmptyState'
import { Skeleton } from '../components/Skeleton'
import { Switch } from '../components/Switch'
import s from './Catalog.module.css'

// 개발자 · 디자이너가 부품의 모든 상태를 한 화면에서 확인하는 곳. 데이터는 가안 화면에서 가져온 가상 값
const MENU: NavItem[] = [
  { group: '', items: [{ href: '#home', label: '홈', roles: 'EOXLS', icon: Home }, { href: '#find', label: '사규 찾기', roles: 'EOXLS', icon: Search }, { href: '#alerts', label: '내 알림', roles: 'EOXLS', count: 2, icon: Bell }] },
  { group: '운영 현황', items: [{ href: '#dash', label: '정비 현황', roles: 'XL', icon: Gauge }, { href: '#rounds', label: '회차 진행', roles: 'XL', icon: Repeat }] },
  { group: '관리', items: [{ href: '#review', label: '조문 검수', roles: 'L', count: 4, icon: ClipboardCheck }, { href: '#ledger', label: '관리대장', roles: 'L', icon: BookOpen, children: [{ href: '#ledger-list', label: '사규 목록' }, { href: '#ledger-forms', label: '서식' }] }] },
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={s.section} aria-labelledby={id}>
      <h2 id={id} className={s.h2}>{title}</h2>
      {children}
    </section>
  )
}

function ToastDemo() {
  const toast = useToast()
  return (
    <div className={s.row}>
      <Button onClick={() => toast.show('저장했습니다')}>정보 토스트</Button>
      <Button onClick={() => toast.show('보내지 못했습니다. 다시 시도하세요', 'error')}>오류 토스트</Button>
    </div>
  )
}

export function Catalog() {
  const [dialog, setDialog] = useState(false)
  const [q, setQ] = useState('출장 숙박비')
  // 주소 ?theme=paper 로도 연다(시안 비교 · 스크린샷용)
  const [sort, setSort] = useState<Sort>({ key: 'due', dir: 'asc' })
  const [picked, setPicked] = useState<string[]>([])
  const [theme, setTheme] = useState(() => new URLSearchParams(location.search).get('theme') ?? '')
  useEffect(() => { if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme }, [theme])
  return (
    <ToastProvider>
      <div className={s.page}>
        <AppShell
          nav={<SideNav menu={MENU} role="L" current="#review" user={{ name: '시연', roleLabel: '법무' }} />}
          header={<>
            <nav aria-label="현재 위치"><ol className={s.crumb}><li>관리</li><li aria-current="page">디자인 부품 카탈로그</li></ol></nav>
            <span className={s.sp} />
            {/* 테마 = 토큰 2층 덮어쓰기(DESIGN.md §2). 문서 루트의 data-theme 하나로 바뀐다 */}
            <Button aria-pressed={theme === 'paper'} onClick={() => setTheme(theme === 'paper' ? '' : 'paper')}>종이 테마</Button>
          </>}
        >
          <PageHeader title="디자인 부품 카탈로그" meta={<MetaLine items={['부품 31', '2026-11-30']} />} />

          <Section id="c-btn" title="Button · IconButton">
            <div className={s.row}>
              <Button>기본</Button><Button variant="primary">확정</Button><Button variant="danger">폐기</Button>
              <Button disabledReason="차이 1건이 남았습니다">검수 끝내기</Button><Button loading>보내는 중</Button>
            </div>
            <div className={s.row}>
              <span className={s.k}>크기</span>
              <Button size="sm">작게 24</Button><Button>기본 32</Button><Button size="lg" variant="primary">크게 48</Button>
              <IconButton icon={Link2} label="링크 복사" size="sm" /><IconButton icon={Link2} label="링크 복사" /><IconButton icon={Link2} label="링크 복사" size="lg" />
              <IconButton icon={Link2} label="제9조 링크 복사" />
              <Tooltip text="확정본 첨부 · 책임자 승인이 남았습니다"><Button>확정 조건 보기</Button></Tooltip>
            </div>
          </Section>

          <Section id="c-badge" title="Badge — 축별 색">
            <div className={s.row}><b className={s.k}>판 상태</b>
              <Badge axis="revision" value="draft" /><Badge axis="revision" value="review" /><Badge axis="revision" value="approved" />
              <Badge axis="revision" value="discarded" /><Badge axis="revision" value="unreviewed" /><Badge axis="revision" value="noBody" /></div>
            <div className={s.row}><b className={s.k}>변경</b>
              <Badge axis="change" value="added" /><Badge axis="change" value="modified" /><Badge axis="change" value="deleted" /><Badge axis="change" value="rewritten" /></div>
            <div className={s.row}><b className={s.k}>운영</b>
              <Badge axis="ops" value="normal" /><Badge axis="ops" value="running" /><Badge axis="ops" value="late">지연 9일</Badge>
              <Badge axis="ops" value="done" /><Badge axis="ops" value="failed" /><Badge axis="ops" value="recess" /></div>
            <div className={s.row}><b className={s.k}>분류</b>
              <Badge axis="class">규정</Badge><Badge axis="class">총무</Badge><Badge axis="class">전사공개</Badge><Badge axis="class">개정 2</Badge></div>
          </Section>

          <Section id="c-form" title="Field · Checkbox · Radio · SearchPill">
            <div className={s.grid3}>
              <Field label="명칭" defaultValue="출장여비규정" />
              <Field label="사규번호" defaultValue="IXP-MP05-035" help="번호가 바뀌어도 연결은 사규ID로 유지됩니다" />
              <Field label="사유" required error="사유를 입력하세요" />
              <Field as="select" label="영역"><option>총무</option><option>인사</option></Field>
              <Field as="textarea" label="개정 요지" defaultValue="반차 사용 단위 명확화" />
              <div><Checkbox label="총무" count={7} defaultChecked /><Checkbox label="회계자금" count={3} /><RadioGroup legend="공개 등급" name="d" options={['전사공개', '제한공개', '비공개']} defaultValue="전사공개" /></div>
            </div>
            <div className={s.search}>
              <SearchPill label="사규 · 조문 통합 검색" value={q} onChange={setQ} onSelect={() => {}}
                suggestions={[{ id: '1', label: '출장여비규정 제9조(숙박비)', kind: '조문' }, { id: '2', label: '상황별 찾기 · 출장 · 경비', kind: '주제' }]} />
            </div>
          </Section>

          <Section id="c-feedback" title="Banner · Card · ConditionList · 대화상자 · 토스트">
            <Banner tone="info">정본: 확정 판(개정 2) · 확정본 PDF는 승인 문서</Banner>
            <Banner tone="warn" action={<a href="#diff">현행과 대조</a>}>수정안이 심의 중입니다 · 안건 2026-12-03</Banner>
            <Banner tone="error" action={<a href="#review-diff">불일치 보기</a>}>확정할 수 없습니다. 검수에서 불일치 1건이 남았습니다.</Banner>
            <div className={s.grid3}>
              <Card title="확정 조건" headingLevel={3}>
                <ConditionList items={[{ state: 'ok', text: '검수 일치 (차이 0)' }, { state: 'fail', text: '확정본 첨부', hint: '확정본 링크를 붙여 넣으세요' }, { state: 'wait', text: '책임자 승인' }]} />
              </Card>
              <Card title="대화상자" headingLevel={3}><Button variant="primary" onClick={() => setDialog(true)}>확정</Button></Card>
              <Card title="토스트" headingLevel={3}><ToastDemo /></Card>
            </div>
            <ConfirmDialog open={dialog} title="확정" confirmLabel="확정" onConfirm={() => setDialog(false)} onCancel={() => setDialog(false)}>
              판이 잠기고 개정 3이 현행이 됩니다. 되돌릴 수 없습니다.
            </ConfirmDialog>
          </Section>

          <Section id="c-data" title="Steps · KpiCard · ProgressBar · Table · Pagination · Tabs">
            <Steps label="안건 단계" steps={['기안', '심의', '승인']} current={1} />
            <Steps label="회차 단계" steps={['안건 확정', 'CIO 1차 협의', 'CIO 2차 협의', '협의본 업로드', '발표 자료 마감', '회의', '시행 공지']} current={3} unavailable={[6]} />
            <div className={s.grid3}>
              <KpiCard label="지연 안건" value={3} unit="건" note="작성기한이 지났고 진척 100% 미만" tone="danger" action={{ href: '#late', label: '지연 안건 보기' }} />
              <KpiCard label="협의본 미업로드" value={5} unit="건" note="9건 중 4건 업로드" action={{ href: '#missing', label: '미업로드 안건 보기' }} />
              <KpiCard label="상정 안건" value={9} unit="건" note="제정 6 · 개정 3" action={{ href: '#round', label: '회차 안건 전체' }} />
            </div>
            <Table caption="회차 안건" columns={[{ key: 'reg', label: '사규' }, { key: 'type', label: '유형' }, { key: 'due', label: '작성기한' }, { key: 'prog', label: '진척' }, { key: 'st', label: '상태' }]}
              rows={[
                { id: '1', selected: true, cells: { reg: '사규 분류 및 명칭 지침', type: '제정', due: '2026-12-10', prog: <ProgressBar value={60} label="사규 분류 및 명칭 지침 진척" />, st: <Badge axis="ops" value="normal" /> } },
                { id: '2', cells: { reg: '지원사업비운영관리지침', type: '제정', due: '2026-11-18', prog: <ProgressBar value={50} tone="late" label="지원사업비운영관리지침 진척" />, st: <Badge axis="ops" value="late">지연 9일</Badge> } },
                { id: '3', cells: { reg: '윤리규정', type: '개정', due: '2026-12-01', prog: <ProgressBar value={100} tone="done" label="윤리규정 진척" />, st: <Badge axis="ops" value="done">업로드 완료</Badge> } },
              ]} />
            <Pagination page={1} pages={3} summary="26건 중 1–9" hrefFor={(p) => `#p${p}`} />
            <Tabs label="사규 보기" items={[{ id: 'b', label: '본문', panel: <p>제1장 총칙부터 별표까지 16개 조</p> }, { id: 'h', label: '판 이력', count: 3, panel: <p>개정 2 · 2026-02-01 시행(현행), 개정 1 · 2025-03-01, 제정 · 2023-03-01</p> }]} />
          </Section>

          <Section id="c-article" title="Toc · ArticleBox · DiffText · CopyLink">
            <div className={s.article}>
              <Toc label="조문 목차" items={[{ chapter: '제3장 국내 출장 여비' }, { href: '#a-8', label: '제8조 식비' }, { href: '#a-9', label: '제9조 숙박비', current: true, change: 'modified' }, { chapter: '제5장 정산' }, { href: '#a-12-2', label: '제12조의2 정산 기한 경과', change: 'added' }]} />
              <div>
                <ArticleBox anchorId="a-8" no="제8조" title="식비" paragraphs={['국내 출장의 식비는 출장 일수에 따라 [별표 1]의 정액을 지급한다.']} />
                <ArticleBox anchorId="a-9" no="제9조" title="숙박비" current change="modified" onCopyLink={() => {}} onPropose={() => {}} onCompare={() => {}}
                  paragraphs={['① 국내 출장의 숙박비는 [별표 1]의 지역별 기준 금액 이내에서 실비로 지급한다.', '② 제1항의 기준 금액을 넘는 숙박비는 출장 명령권자의 사전 승인을 받은 경우에 한하여 지급한다.']} />
                <p>연차휴가는 사용일 <DiffDel>3일</DiffDel><DiffIns>1영업일</DiffIns> 전까지 <DiffDel>서면으로</DiffDel><DiffIns>전자결재로</DiffIns> 신청한다.</p>
                <CopyLink url="https://example.invalid/r/S0001/a/9" target="제9조" />
              </div>
            </div>
          </Section>

          <Section id="c-topic" title="Tile · TopicColumn">
            <div className={s.grid4}>
              <Tile href="#t1" title="입사 · 퇴사" count={9} icon={Briefcase} />
              <Tile href="#t2" title="출장 · 경비" count={7} icon={Plane} />
              <Tile href="#t3" title="보안 · 개인정보" count={9} icon={ShieldCheck} />
            </div>
            <ol className={s.topics}>
              <TopicColumn order={1} title="출장 전" items={[{ href: '#x', title: '출장여비규정 제4조', summary: '출장 명령권자 사전 승인 뒤 출장' }]} />
              <TopicColumn order={2} title="출장 중" items={[{ href: '#y', title: '출장여비규정 제9조', summary: '숙박비: 지역별 기준 이내 실비' }]} />
              <TopicColumn order={4} title="해외 출장" items={[{ missing: true, href: '#reg' }]} />
            </ol>
          </Section>

          <Section id="c-grid" title="Popover · DatePicker · 데이터 그리드(정렬 · 일괄 선택)">
            <div className={s.row}>
              <Popover title="필터" trigger={<Button>필터</Button>}>
                <Checkbox label="총무" defaultChecked /><Checkbox label="회계자금" /><Checkbox label="인사" />
              </Popover>
              <div className="w-64"><DatePicker label="작성기한" defaultValue={new Date(2026, 11, 10)} help="달력에서 고릅니다" /></div>
            </div>
            <Table caption="회차 안건(정렬 · 선택)" sort={sort} onSort={setSort} selectedIds={picked} onSelectionChange={setPicked}
              bulkActions={<><Button size="sm">내보내기</Button><Button size="sm" variant="danger">보류</Button></>}
              columns={[{ key: 'reg', label: '사규', sortable: true }, { key: 'type', label: '유형' }, { key: 'due', label: '작성기한', sortable: true }, { key: 'st', label: '상태' }]}
              rows={[
                { id: 'g1', cells: { reg: '사규 분류 및 명칭 지침', type: '제정', due: '2026-12-10', st: <Badge axis="ops" value="normal" /> } },
                { id: 'g2', cells: { reg: '지원사업비운영관리지침', type: '제정', due: '2026-11-18', st: <Badge axis="ops" value="late">지연 9일</Badge> } },
                { id: 'g3', cells: { reg: '윤리규정', type: '개정', due: '2026-12-01', st: <Badge axis="ops" value="done">업로드 완료</Badge> } },
              ].sort((a, b) => {
                const k = sort.key as 'reg' | 'due'
                const v = String(a.cells[k]).localeCompare(String(b.cells[k]), 'ko')
                return sort.dir === 'asc' ? v : -v
              })} />
          </Section>

          <Section id="c-extra" title="Switch · Skeleton · ActionMenu · Accordion · EmptyState">
            <div className={s.grid3}>
              <Card title="설정" headingLevel={3}>
                <Switch label="개정 알림 받기" description="확정 때 메일" defaultChecked />
                <Switch label="비공개로 전환" />
              </Card>
              <Card title="불러오는 중" headingLevel={3}><Skeleton lines={3} /></Card>
              <Card title="행 동작 메뉴" headingLevel={3}>
                <ActionMenu label="출장여비규정 더 보기" items={[
                  { label: '복제', icon: <Icon icon={Copy} />, onSelect: () => {} },
                  'separator',
                  { label: '폐기', icon: <Icon icon={Trash2} />, danger: true, onSelect: () => {} },
                ]} />
              </Card>
            </div>
            <div className={s.grid3}>
              <Accordion label="부칙" defaultOpen={['a1']} items={[
                { id: 'a1', title: '부칙 (2026-01-01)', body: '이 규정은 2026년 1월 1일부터 시행한다.' },
                { id: 'a2', title: '부칙 (2024-07-01)', body: '종전 규정에 따라 지급된 여비는 이 규정에 따른 것으로 본다.' },
              ]} />
              <Card headingLevel={3}>
                <EmptyState title="검색 결과가 없습니다" description="사규 이름 · 조문 내용 · 상황별 찾기에서 「숙박」 같은 짧은 말로 다시 찾아보세요" action={<Button onClick={() => setQ('')}>조건 지우기</Button>} />
              </Card>
            </div>
          </Section>
        </AppShell>
      </div>
    </ToastProvider>
  )
}
