# 구현 계획 색인

스펙: `C:\ai-cortex\agent\projects\P017-company-policy-management\plan\specs\20_개발자_도메인브리핑_v2\` (사내 한정. 이 저장소에 복사하지 않는다)

요구사항 · 기능 스펙(speckit): `C:\ai-cortex\agent\projects\P017-company-policy-management\plan\specs\v2\spec.md` (US 9 · FR 66 · SC 12, 2026-12-01 기준. 사내 한정, 이 저장소에 복사하지 않는다). 계획1=US2 · US3, 계획2=US4, 계획3=US1 · US5, 계획4=US6~8, 계획5=US9.

스펙이 하위 시스템 다섯으로 갈라져서 계획도 다섯이다. 앞 계획의 **Interfaces**를 뒤 계획이 쓴다. 순서대로 한다.

| # | 계획 | 배포 | 만드는 것 | 상태 |
|---|---|---|---|---|
| 1 | `2026-11-30-01-core-data-intake.md` | 1회 | 저장소 골격, 사규 · 판 · 조문 · 회차 · 안건 표, 판 모델(확정 불변 · 초안 복제), 관리대장 들여오기 · 내보내기, 로그인 · 역할, 입력 화면 | 작성됨 |
| 2 | `02-articles-intake-review.md` | 1회 | 편집본(구글 문서 · Word) → 초안 판 조문 들여오기, 확정본 PDF 조문 추출(`interx_regulations_information` 파서 재사용), 조 단위 글자 대조 검수, 조문 보기 화면 | 미작성 |
| 3 | `03-search-topics.md` | 1회 | 조문 검색(Kiwi 토크나이저 재사용 · 유의어), 조문 링크, 인용 연결, 상황별 찾기(주제 10개) | 미작성 |
| 4 | `04-stages-diff-notify.md` | 2회 | 기안 · 심의 · 승인 전환, 회차 일괄 전환 · 의결 입력, 판 대조(diff), 구독 · 알림 메일 | 미작성 |
| 5 | `05-dashboard-sop.md` | 2회 | 영역 × 판 × 단계 대시보드, 회차 진행, SOP 활동표 | 미작성 |

권한 · 공개 등급 판정은 HR 연동과 함께 추후. 계획 1은 역할 명단과 필드만 둔다.

## 계획 1에 반영할 설계 검토 결과 (`plan/specs/2026-11-30-사규관리프로그램-설계.md` §10)

실행 전에 계획 1을 아래대로 고친다.

- Task 2 · 3: 불변 트리거 조건에 `revision.extraction_state = 'match'` 추가. `Revision`에 `code_at`, `title_at` 스냅샷 컬럼(승인 때 사규 번호 · 명칭 복사)
- Task 3: `approve()`에 `kind=repeal` 안건이면 사규 `status='repealed'`
- Task 4: 회차 관리대장 **진행 중 회차만** 들여오기. 「제정 중」 행은 사규(`pending`) + 안건 + 빈 초안 판 생성
- Task 4 또는 계획 2: 전환일 82건 확정 판의 조문을 PDF 파서로 넣고 `extraction_state='pending'`
- **Task 4 · 5: 관리대장 열은 열 글자(B, C …)가 아니라 머리글 이름으로 찾는다**(머리글 2행, 데이터 3행부터, 열 순서 변경 이력 있음). 확정본 · 편집본 칸은 하이퍼링크의 파일 ID, 공개범위 빈칸 = 비공개, 개정번호 빈칸 = 확인 필요. 근거 `plan/specs/v2/db/ledger-gap.md`(2026-12-01, PM 관리대장 열 구성 샘플)
- Task 2: 스키마는 `plan/specs/v2/db/db-schema.sql` 이 최신(표 36, 사규 · 회차 · 안건 칸 추가, 회차 일정 표, 큰 절차 아래 하위 절차 step_def · agenda_step). 계획 1 본문의 모델 목록보다 이쪽을 따른다
- 사용자 답 대기 2건(검수 전 조문 노출 여부, Google Workspace 서비스 계정 가능 여부)에 따라 계획 2 · 4의 들여오기 · 내보내기 · 수신자 경로가 갈림
