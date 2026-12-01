# DESIGN.md - 사규 관리 프로그램 디자인 시스템 (v8, 2026-12-01)

이 문서는 **코드와 같은 커밋에서 바뀌는 디자인 약속**이다. 값의 정본은 `src/design/tokens.json`, 생성물은 `tokens.css` · `tokens.ts`(`npm run tokens`).
결정의 경위(왜 이 값인가)는 프로젝트 폴더 `design/components/`(00~06)와 `design/experience/P017-002.md`에 있다.

구조는 토스 TDS 의 공개 원칙을 빌렸다: 토큰 3층 + 테마 덮어쓰기, 이징 2종 · 이름 토큰 · 한 대상 한 모션, 단순 API + 조립 API 하이브리드, "디자인 시스템도 제품".
기초 값은 회사 디자인 시스템 IXDE v0.1.5 다.

## 1. 모드와 태도

- 화면 종류: **Operate(업무 도구) + Read(조문 읽기)**. 장식보다 정확성 · 예측 가능성 · 밀도.
- 색은 신호다. 넓은 면은 무채색, 채도 높은 색은 「할 일(주황)」과 「상태(초록 · 호박 · 빨강)」에만. 예산은 §3.
- 상태는 색에만 기대지 않는다: 글자 · 점 · 모양 · 화면 밖 글자를 같이 준다.

## 2. 토큰 3층 + 테마

| 층 | 이름 꼴 | 누가 쓰나 | 예 |
|---|---|---|---|
| 1 base | `--gray-50` `--orange-50` `--space-4` `--text-body` `--motion-quick` `--ease-out` | 2 · 3층만(화면 코드는 원칙적으로 금지. 예외: 상태 점 · 짙은 채움처럼 역할이 곧 값인 곳) | IXDE 원색 27, 간격 6단, 글자 8역할, 모션 |
| 2 semantic | `--color-<역할>` | 화면 CSS · shadcn 테마 변수(`tailwind.css`) | `--color-primary-bg` `--color-selected-bg` `--color-focus` |
| 3 component | `--c-<부품>-<자리>` | 그 부품 코드만 | `--c-nav-fill` `--c-badge-dot-danger` `--c-table-row-selected-fill` |
| 테마 | `[data-theme="<이름>"]` | 문서 루트 속성 하나 | `paper`(종이와 먹): 1층 값 일부 + 2층 역할 7개 덮어씀 |

규칙
- 참조 방향은 아래로만: 3층 → 2층 → 1층. 생성기가 역참조 · 없는 참조를 빌드 때 막는다.
- 테마는 **1 · 2층만** 덮어쓴다. 3층은 2층을 가리키므로 자동으로 따라온다. 테마마다 대비 테스트(`contrast.test.ts`)가 같은 쌍으로 돈다.
- 값을 바꿀 곳은 `tokens.json` 한 곳. 설계 사본 `design/components/design-tokens.json`은 생성 때 같이 쓴다.
- CSS 모듈에 px · ms · hex 를 직접 적으면 `css-guard.test.ts`가 막는다.

## 3. 색 예산 (06_팔레트_정의 §3 요약)

1. 주황 채움은 한 화면에 1곳(주 버튼). 주황 선은 2곳까지(탭 밑줄 · 포커스). GNB 묶음 제목은 IXDE 규칙이라 예산 밖.
2. 선택 · 현재 위치는 무채색 면 + 굵은 글자.
3. 상태색은 글자 · 6px 점 · 1px 선에만. 면 채움 금지. 큰 글자 상태색은 1곳(KPI).
4. 막대 · 그래프 · 체크 · 라디오 · 스위치 켜짐은 무채색.
5. 주황 옆에 다른 채도 높은 색을 붙이지 않는다.

## 4. 글자 · 간격 · 반경 · 높이

| 역할 | 값 | 쓰는 곳 |
|---|---|---|
| caption / -strong | 12/16 | 라벨 · 배지 · 도움말 |
| body / -strong | 14/20 | 본문 · 입력 · 버튼 |
| heading | 16/22 · 700 | 카드 제목 · 소제목 |
| article | 16/26 | 조문 본문(한 줄 42em 이내) |
| title | 18/24 · 700 | 구획 제목 |
| display | 24/30 · 700 | 페이지 제목 |

v10(2026-12-01, 사용자 결정): 전체가 커 보여 IXDE 단계(13 · 15 · 17 · 19)에서 한 단 내렸다. 페이지 제목 24 는 위계를 위해 그대로.

간격 4 · 8 · 12 · 16 · 24 · 32(`--space-1..8`). 반경 control 4 · card 8 · panel 12 · pill. 높이 sm 24 · md 32 · lg 48, 배지 20, 헤더 44, 메뉴 240 / 접힘 56, 메뉴 줄 40(터치 48).

## 5. 모션

토스 규칙 차용. 값은 `tokens.json › base.motion`.

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--motion-quick` | 160ms | 올림 · 누름 · 색 바뀜 · 툴팁 · 표 가장자리 신호 |
| `--motion-basic` | 240ms | 열림 · 닫힘(메뉴 · 대화상자 · 아코디언) · 메뉴 접기 |
| `--motion-gentle` | 360ms | 판 · 서랍 이동, 화면 전환 |
| `--ease-out` | cubic-bezier(0.16, 1, 0.3, 1) | 기본. 나타나고 멈추는 것 |
| `--ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | 자리 이동 |
| `--ease-spring-quick` / `-basic` | linear() 근사 | 토글 · 체크 · 끌어 놓기 같은 「손맛」. 레이아웃에는 쓰지 않는다 |
| `--stagger` | 40ms | 목록이 순서대로 나타날 때 항목 간격(최대 8개까지, 그 뒤는 동시에) |

규칙
1. 이징은 베지어와 스프링 두 종류뿐이고 **이름으로만** 쓴다. CSS 에 ms · cubic-bezier 를 직접 적지 않는다(가드).
2. **한 대상에 모션 하나.** 색과 위치를 같이 바꾸려면 하나의 transition 선언에 묶는다.
3. 여러 대상은 `--stagger` 로 순서를 준다. 한 화면에 순차 등장은 한 묶음까지.
4. `prefers-reduced-motion`이면 전부 즉시(global.css). 상태 변화는 색 · 글자로 남는다.
5. 아직 쓰지 않는 것: 화면 전환 애니메이션(라우터 도입 뒤 `--motion-gentle` · `--ease-out` 으로 본문 페이드 하나만), 스크롤 연동.

## 6. 부품과 상태

API 는 하이브리드: 단순한 경우는 우리 래퍼(`Button` `Field` `Badge` …)의 평평한 props, 복잡한 경우는 shadcn 조립형(`ui/*`)을 직접. 둘 다 같은 토큰 위에 선다.

상태 기호: ● 구현 + 테스트 · ○ 구현 · - 해당 없음 · ✗ 없음

| 부품 | 기본 | 올림 | 누름 | 포커스 | 비활성 | 불러오는 중 | 오류 | 빈 상태 | 비고 |
|---|---|---|---|---|---|---|---|---|---|
| Button (default · primary · danger) | ● | ○ | ○ | ● | ● 이유 글자 | ● | - | - | 크기 1종(32). 48 은 터치 환경 자동 |
| IconButton | ● | ○ | ○ | ● | ○ | - | - | - | 이름 필수 |
| Badge (4축) | ● | - | - | - | - | - | - | - | 흰 면 + 선 + 상태 점 |
| Field (input · textarea · select) | ● | - | - | ● | ○ | - | ● | - | 라벨 · 도움말 · 오류 연결 |
| Checkbox · RadioGroup · Switch | ● | ○ | ○ | ● | ○ | - | - | - | 켜짐 gray-90 |
| SearchPill | ● | - | - | ● | - | - | - | ✗ | 결과 없음 → EmptyState 와 조합 |
| Tabs | ● | ○ | - | ● | - | - | - | - | 화살표 · Home · End |
| Table | ● | ● 행 | - | ● 스크롤 영역 | - | ✗ Skeleton 조합 | - | ✗ EmptyState 조합 | 가장자리 신호 |
| Pagination | ● | ○ | - | ● | - | - | - | - | |
| Card · KpiCard · ProgressBar | ● | - | - | - | - | - | - | - | 막대 무채색 |
| Steps | ● | - | - | - | ● 준비 중 | - | - | - | |
| ConditionList | ● | - | - | - | - | - | ● 미충족 | - | |
| Banner · Toast · Tooltip · ConfirmDialog | ● | - | - | ● | - | - | ● | - | 토스트 polite/alert 분리 |
| Toc · ArticleBox · DiffText · CopyLink | ● | ○ | - | ● | - | - | - | - | 현재 조 회색 테두리 |
| Tile · TopicColumn | ● | ○ | - | ● | - | - | ● 조문 없음 | - | |
| SideNav | ● | ● | - | ● | - | - | - | - | 접기 레일 · 모바일 접기 |
| Switch · Skeleton · ActionMenu · Accordion · EmptyState | ● | ○ | - | ● | ○ | ● | - | ● | v8 추가 |
| Popover | ● | - | - | ● 복귀 | - | - | - | - | 제목 = 이름. 되돌릴 수 없는 일은 대화상자 |
| DatePicker | ● | ○ | ● 고른 날 | ● | ○ | - | ● | - | 한국어 달력(date-fns ko), 글자 입력 없음 |
| Table 정렬 · 일괄 선택 | ● | ● | ● aria-sort · 선택 행 | ● | - | - | - | - | 머리 버튼, 전체 선택(indeterminate), 「n건 선택」 도구줄 |

○ 는 shadcn 기본 스타일에 맡긴 상태라 시각 검수가 남아 있다. ✗ 는 조합으로 만들 수 있으나 전용 모양이 없다.

### 6.1 버튼 정의

크기 3단. 한 줄에 놓이는 입력 · 선택과 높이를 맞추는 것이 기준이다.

| 크기 | 높이 | 글자 | 가로 여백 | 아이콘 | 쓰는 곳 |
|---|---|---|---|---|---|
| `sm` | 24 (`--control-sm`) | caption 13 | 8 | 14 | 표 행 안 · 배지 옆 · 인라인 필터 |
| `md` (기본) | 32 (`--control-md`) | body 15 | 10 | 16 | 폼 · 도구줄 · 카드. 입력과 같은 줄 |
| `lg` | 48 (`--control-lg`) | body-strong 15 | 16 | 20 | 화면 끝 주 동작(확정 · 제출) · 터치 환경은 모든 버튼이 자동으로 48 |

변형 3종과 상태. 값은 3층 토큰 `--c-button-*`.

| 상태 | default(테두리형) | primary(주황 채움) | danger(빨강 테두리) |
|---|---|---|---|
| 기본 | 흰 면 · `border` · 글자 text | `fill-primary` · 글자 `text-primary`(먹, 흰 글자는 2.4:1 미달) · 굵게 | 흰 면 · `text-danger` 테두리 · 글자 |
| 올림(hover) | 면 `button-hover-bg`(gray-5) | `fill-primary-hover`(orange-60) | 면 `fill-danger-hover`(danger-5) |
| 누름(active) | 면 `button-pressed-bg`(gray-10), 1px 아래로 | 같은 면 + 안쪽 그림자 | 면 danger-5 |
| 포커스 | 주황 2px 링 + 간격 2px(전역) | 같음 | 같음 |
| 비활성 | `fill-disabled` 면 · `text-disabled` 글자 · 옆에 이유 글자 · 포커스 가능(aria-disabled) | 같음 | 같음 |
| 처리 중 | aria-busy · 커서 progress · 다시 누를 수 없음 | 같음 | 같음 |

배치 규칙
- 한 화면에 primary 는 1개. 두 번째 주 동작이 생기면 하나를 default 로 내린다.
- danger 는 primary 바로 옆에 두지 않는다(간격 16 이상 또는 반대편).
- 아이콘만 있는 버튼(`IconButton`)은 정사각이고 이름(`label`)이 필수다. 마우스 사용자에겐 `title` 로 보인다.
- 글자는 동사로 끝난다: 「확정」 「검수 끝내기」 「보내기」. 「확인」 「예」 같은 빈 말은 쓰지 않는다.

### 6.2 다른 부품의 상태 정의

| 부품 | 기본 | 올림 | 켜짐 · 선택 · 현재 | 포커스 | 비활성 · 오류 |
|---|---|---|---|---|---|
| Field(입력) | 테두리 `border-input`(gray-40) | 없음 | - | 주황 링 | 비활성: 면 bg-subtle · 글자 muted. 오류: 테두리 `danger` + 아래 오류 글자(aria-describedby) |
| Checkbox · Radio · Switch | 테두리 gray-40 · 흰 면 | 없음 | 면 gray-90 · 표시 흰색(스프링 전환) | 주황 링 | 50% 투명 |
| Tabs | 글자 muted | 글자 text | 글자 text 굵게 + 밑줄 orange-70 2px | 주황 링 | - |
| Table 행 | 흰 면 | 면 `row-hover-fill`(gray-5) | 면 `row-selected-fill`(gray-10) + 굵게 | 스크롤 영역에 링 | - |
| SideNav 항목 | 글자 nav-text | 면 `nav-fill-active` · 글자 strong | 면 fill-active · 글자 strong 굵게(옆 막대 없음) | 주황 링 | - |
| Link | info-60 + 밑줄(3px 아래) | 같은 색(밑줄이 이미 구분) | 방문: 구분 안 함(업무 도구) | 주황 링 | - |
| Badge | 흰 면 · gray-20 선 · gray-70 글자 · 상태 점 | - | - | - | 폐기: 취소선 |
| Card · Tile | 선 gray-20 · 흰 면 | Tile: 선 gray-40 | 강조: 선 current-article-border | Tile: 주황 링 | - |
| Toc 항목 | 글자 text | 면 row-hover | 면 current-bg(gray-10) + 굵게 | 주황 링 | - |

공통: 포커스는 늘 전역 `:focus-visible` 한 가지다(주황 2px + 간격 2px). 부품이 따로 포커스 모양을 만들지 않는다. 올림 · 누름 전환은 `--motion-quick` `--ease-out`.

아직 없는 부품(필요해지는 화면이 나올 때 만든다): FileUpload, Sheet(서랍), SegmentedControl, Avatar, Breadcrumb 부품(지금은 헤더 안 마크업), Command(단축 검색), 표 필터(지금은 Popover + Checkbox 조합), 날짜 범위 선택.

## 7. 왼쪽 메뉴와 화면 틀

- Shell = GNB(왼쪽) + Header(위) + 본문. IXDE 규칙.
- **넓은 화면(≥900)**: GNB 240px 떠 있는 판, sticky. 머리의 「메뉴 접기」로 56px 아이콘 레일. 접혀도 링크 이름 · 건수 · 현재 표시는 `title` + 화면 밖 글자로 남는다. 폭 전환 `--motion-basic` `--ease-out`.
- **좁은 화면(<900)**: 위쪽 한 줄(로고 + 「메뉴」 버튼, `aria-expanded`). 레일 접기는 쓰지 않는다.
- 현재 메뉴 = 면 + 굵은 글자.
- 하위 메뉴는 **한 단계만**(`children`). 들여쓰기 12, 글자 caption. 펼침 버튼(`aria-expanded`)은 링크 옆에 따로 둔다(한 요소에 이동 + 펼침을 겹치지 않는다). 현재 위치가 하위에 있으면 처음부터 펼쳐지고 상위에 `aria-current="true"`가 남는다. 접힌 레일에서는 하위 메뉴를 숨긴다. 펼침 화살표 회전은 `--motion-quick`.
- 헤더 = 위치 표시(breadcrumb) + 오른쪽 도구(테마 전환은 카탈로그 전용). 높이 52.
- 본문 = 캔버스(gray-5) 위 흰 패널. 패널 안에 패널을 넣지 않는다(카탈로그는 예외).
- 화면 전환: 라우터 도입 전. 도입 시 본문만 페이드 1회(`--motion-gentle`), 메뉴 · 헤더는 고정.

## 8. 접근성 기본선

- 글자 4.5:1, 비텍스트 3:1. 토큰 쌍으로 테스트(테마 포함).
- 포커스 링 2px 주황(orange-70) + 간격 2px, 다른 테두리에 주황을 쓰지 않아 늘 구분된다.
- 상태는 색 + 글자/점/모양. 화면 밖 접두(「판 상태: 」「완료 」「충족: 」).
- 키보드: 탭 · 메뉴 · 라디오는 화살표, 대화상자는 Tab 가둠 · Esc · 포커스 복귀, 표 스크롤 영역은 tabIndex.
- 터치: `pointer: coarse` 에서 버튼 · 메뉴 · 쪽 번호 48.
- `lang="ko"`, 페이지 제목에 화면 이름.

## 9. 검증과 운영

- `npm test`: 대비(테마별) · CSS 가드(값 · 모션) · 토큰 참조 · 부품 접근성(axe).
- `impeccable detect` 렌더 스캔, critique/audit 는 `.impeccable/` 에 기록.
- 버전은 태그 `design-system-vN`, 비교는 `localhost:4320/catalog/vN`(드롭다운).
- 새 부품: 래퍼 + 테스트(역할 · 이름 · 키보드 · axe) + 카탈로그 구획 + 이 문서 §6 한 줄. 부품을 쪼갤지는 디자이너와 같이 정한다.
