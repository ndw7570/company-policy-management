# 계획 1: 코어 데이터 · 관리대장 들여오기 · 입력 화면

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사규 · 판 · 조문 · 회차 · 안건을 프로그램 DB에 담고, 관리대장 시트를 1회 들여와 잠글 수 있고, 법무가 React 화면에서 사규를 고치고 안건(초안 판)을 만들 수 있는 서버와 화면을 세운다.

**Architecture:** `backend/` FastAPI JSON API(`/api/*`) + PostgreSQL 17, `frontend/` React SPA(Vite + TypeScript). 서비스 계층(`backend/app/services`)이 판 상태 규칙을 쥐고, 확정 판 불변은 DB 트리거로 한 번 더 막는다. 프론트는 백엔드 OpenAPI에서 TS 타입을 생성해 쓴다. 개발은 Vite 프록시(`/api` → 9130), 운영은 FastAPI가 `frontend/dist`를 정적으로 서빙(규정봇과 같은 방식). 관리대장은 xlsx로 들여오고 같은 열 배치로 내보낸다.

**Tech Stack:** 백엔드 Python 3.12, FastAPI 0.115, SQLAlchemy 2.0, Alembic, psycopg 3, PostgreSQL 17(docker), authlib(Google OIDC), itsdangerous 세션 쿠키, openpyxl, pytest + httpx. 프론트 React 18, Vite 5, TypeScript, react-router, TanStack Query, openapi-typescript(타입 생성), vitest + Testing Library + msw. `interx_regulations_information`의 `app/console.py`(UTF-8 콘솔) 재사용.

**Spec:** `C:\ai-cortex\agent\projects\P017-company-policy-management\plan\specs\20_개발자_도메인브리핑_v2\` (01장 원칙 5, 02장 §4 · §5 · §8 · §11, 03장 §2 · §6, 04장 §2 · §3 · §5, 05장 화면 틀)

## Global Constraints

- 모든 표에 감사 컬럼 6종: `created_by, created_at, updated_by, updated_at, deleted_by, deleted_at`. 삭제는 `deleted_at` 세팅(소프트 삭제)만. 물리 DELETE 금지 (01장 원칙 5)
- 사규ID `S0001` 형식, 프로그램이 발급, 불변 (02장 §4)
- 판 상태 4개: `draft`(초안) · `review`(심의) · `approved`(확정) · `discarded`(폐기). 화면 표기는 한국어 (02장 §5)
- 한 사규에 `draft` 또는 `review` 판은 동시에 하나만 (02장 §5)
- `approved` 판과 그 조문은 UPDATE · DELETE 불가 (01장 원칙 1)
- 개정번호(`rev_no`)는 승인 순간에만 부여, 제정 = 0 (02장 §5)
- 관리대장 들여오기는 열 **글자**(B, C, D, E, F, G, H, I, J, Q, W, X, Y, Z, AA, AB, AC, AD) 기준. 헤더 글은 보고서에 기록만 (02장 §11, 03장 §2)
- 내보내기는 배포 스크립트가 읽는 열(B, C, D, F, G, H, I, J, Q, W)을 같은 자리로. `approved` 판만 나감 (03장 §3 · §6)
- 상태 전환 · 들여오기 · 내보내기는 실제 결과대로 기록, 실패를 성공으로 적지 않음 (01장 원칙 5)
- JSON 라우트는 전부 `/api/` 접두. 오류 본문은 `{"detail": "<한국어 메시지>", "code": "<snake_case>"}`
- 포트: PostgreSQL 5434(`interx_gein` 5432, `interx_reg` 5433과 동시 구동), API 9130, Vite 5173
- 화면 틀: 좌측 남색 메뉴 · 흰 본문 · 주황 주 버튼(05장). 디자인 세부는 구현자 재량
- 코드 주석은 **왜**만. 테스트 이름 · assert 메시지는 한국어, 콘솔은 UTF-8

## Review Focus

1. 관리대장에 **같은 사규번호가 두 행**(재부여 사례)인 경우: 사규ID로 구분해 둘 다 들여와야 하고, 사규번호로 합치면 안 된다. → Task 4 `test_같은_사규번호_두_행은_사규ID로_구분된다`
2. **현행 아님 행에 공개범위 값**이 들어 있는 경우(의결 전 행): 내보내기에 그대로 나가되 `draft` · `review` 판의 값은 절대 나가면 안 된다. → Task 5 `test_초안_판은_내보내기에_나가지_않는다`
3. 확정본 링크가 **PDF가 아닌 구글 시트**인 행: 들여오기가 거부하면 안 되고 파일 형식 무관으로 받는다. → Task 4 `test_확정본이_구글_시트여도_들여온다`
4. 서비스 계층을 우회한 **raw SQL로 확정 판 조문 수정**: DB 트리거가 막아야 한다. → Task 3 `test_확정_판_조문은_raw_SQL로도_못_고친다`
5. 이미 초안이 있는 사규에 **안건을 또 생성**: 409로 거부하고 기존 초안 ID를 알려 준다. → Task 3 `test_초안이_있으면_두_번째_초안은_거부된다`, Task 7 `test_안건_생성_중복이면_409`

---

## 파일 구조

```
company-policy-management/
├ docker-compose.yml              db(pg17:5434) · api(9130, frontend/dist 서빙)
├ README.md
├ backend/
│  ├ pyproject.toml               의존성 · pytest 설정(pythonpath=.)
│  ├ Dockerfile                   2단계: node로 frontend 빌드 → python 이미지에 dist 복사
│  ├ .env.example                 PG_DSN, PG_DSN_TEST, GOOGLE_CLIENT_ID/SECRET, SESSION_SECRET, AUTH_DEV_USER
│  ├ alembic.ini · alembic/
│  ├ app/
│  │  ├ config.py                 Settings(pydantic-settings)
│  │  ├ console.py                interx_regulations_information에서 복사
│  │  ├ db/base.py                Base, AuditMixin
│  │  ├ db/session.py             engine, SessionLocal, get_db()
│  │  ├ models/{regulation,revision,article,round,agenda,user,audit_log,intake}.py
│  │  ├ schemas/{regulation,revision,agenda,user}.py   Pydantic 응답 · 요청 모델
│  │  ├ services/ids.py           next_regulation_id()
│  │  ├ services/audit.py         record(...)
│  │  ├ services/revisions.py     create_draft, approve, discard, assert_writable, RevisionFrozen, DraftExists
│  │  ├ intake/ledger_columns.py  LEDGER_COLUMNS, 값 정규화
│  │  ├ intake/ledger_import.py   read_ledger, import_ledger, ImportReport
│  │  ├ intake/ledger_export.py   export_ledger
│  │  ├ api/main.py               create_app(): 라우터 · 세션 미들웨어 · 예외 → JSON · dist 정적 서빙
│  │  ├ api/deps.py               get_db, current_user, require_role
│  │  ├ api/auth.py               /api/auth/login · callback · logout, /api/me, /api/admin/users/{id}/roles
│  │  ├ api/regulations.py        /api/regulations
│  │  └ api/agendas.py            /api/agendas
│  ├ scripts/{import_ledger,export_ledger,make_fixture_ledger}.py
│  └ tests/
│     ├ conftest.py               console UTF-8, db(트랜잭션 롤백), client(AUTH_DEV_USER=legal@test), client_employee, client_super, approved_reg, sample
│     ├ fixtures/ledger_sample.xlsx
│     └ test_{health,models,revisions,ledger_import,ledger_export,auth,api_regulations,api_agendas}.py
└ frontend/
   ├ package.json · vite.config.ts(proxy /api → http://localhost:9130) · tsconfig.json
   ├ src/
   │  ├ api/schema.d.ts           openapi-typescript 생성물(커밋)
   │  ├ api/client.ts             fetch 래퍼(credentials: include, 401 → /login)
   │  ├ api/hooks.ts              useMe, useRegulations, useRegulation, useCreateAgenda …
   │  ├ app/router.tsx · app/Layout.tsx(좌측 메뉴) · app/RequireRole.tsx
   │  ├ pages/Login.tsx
   │  ├ pages/regulations/{List,Detail,Form}.tsx
   │  ├ pages/agendas/{New,Detail}.tsx
   │  └ main.tsx
   └ src/__tests__/{layout,regulationList,agendaNew}.test.tsx (msw)
```

---

### Task 1: 저장소 골격 (백엔드 · 프론트) · DB 연결 · 테스트 픽스처

**Files:**
- Create: `docker-compose.yml`, `README.md`, `.gitignore`
- Create: `backend/pyproject.toml`, `backend/Dockerfile`, `backend/.env.example`, `backend/alembic.ini`, `backend/alembic/env.py`
- Create: `backend/app/config.py`, `backend/app/console.py`(복사), `backend/app/db/base.py`, `backend/app/db/session.py`, `backend/app/api/main.py`, `backend/app/api/deps.py`
- Create: `frontend/package.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/src/main.tsx`, `frontend/src/app/Layout.tsx`, `frontend/src/app/router.tsx`, `frontend/src/api/client.ts`
- Test: `backend/tests/conftest.py`, `backend/tests/test_health.py`, `frontend/src/__tests__/layout.test.tsx`

**Interfaces:**
- Produces: `app.config.settings: Settings` (`pg_dsn`, `pg_dsn_test`, `auth_dev_user: str | None`, `google_client_id`, `google_client_secret`, `session_secret`, `frontend_dist: Path | None`)
- Produces: `app.db.base.Base`, `app.db.base.AuditMixin`(컬럼 6종), `app.db.session.get_db() -> Iterator[Session]`
- Produces: `app.api.main.create_app() -> FastAPI` : `GET /api/health`, 예외 핸들러(`HTTPException` → `{"detail","code"}`), `settings.frontend_dist`가 있으면 `/`에 정적 마운트 + SPA fallback
- Produces: 백엔드 픽스처 `db: Session`(테스트마다 롤백), `client: TestClient`(`AUTH_DEV_USER=legal@test`)
- Produces: 프론트 `apiFetch<T>(path, init?) -> Promise<T>` (`/api` 접두, `credentials: "include"`, 401이면 `/login`으로 이동), `Layout`(좌측 메뉴 항목: 홈 · 사규 찾기 · 안건, 하단 사용자 이름)
- 명령: `cd backend && pytest`, `cd frontend && npm test`, `npm run gen:api`(`openapi-typescript http://localhost:9130/openapi.json -o src/api/schema.d.ts`)

- [ ] **Step 1: 실패하는 테스트 작성**

```python
# backend/tests/test_health.py
def test_health_가_db_연결을_보고한다(client):
    r = client.get("/api/health")
    assert r.status_code == 200 and r.json() == {"status": "ok", "db": "ok"}
```

```tsx
// frontend/src/__tests__/layout.test.tsx
test("레이아웃에 메뉴 세 개가 보인다", () => {
  render(<MemoryRouter><Layout /></MemoryRouter>);
  for (const m of ["홈", "사규 찾기", "안건"]) expect(screen.getByText(m)).toBeInTheDocument();
});
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_health.py -v` Expected: FAIL (ModuleNotFoundError). Run: `cd frontend && npm test` Expected: FAIL (모듈 없음)

- [ ] **Step 3: 골격 작성**
  - `docker-compose.yml`: `interx_regulations_information`의 것을 본떠 `db`(postgres:17, 5434, `POSTGRES_DB=cpm`, `POSTGRES_INITDB_ARGS=--encoding=UTF8 --locale=C`, init 스크립트로 `cpm_test`도 생성), `api`(9130, `FRONTEND_DIST=/app/dist`)
  - `backend/app/db/base.py`: `Base(DeclarativeBase)`, `AuditMixin`(6컬럼, `created_at/updated_at` server_default now, `deleted_at` nullable)
  - `backend/app/api/main.py`: `create_app()`, `/api/health` → `SELECT 1`
  - `backend/tests/conftest.py`: `pg_dsn_test` 엔진, 세션 시작 때 `alembic upgrade head`, 테스트마다 커넥션 트랜잭션 → 롤백, `client`는 `get_db` 오버라이드 + `AUTH_DEV_USER=legal@test`
  - `frontend/`: `npm create vite@latest -- --template react-ts`, vitest + Testing Library + msw 설치, `vite.config.ts` 프록시, `Layout.tsx`, `router.tsx`(`/` 홈 자리, `/login`, `/regulations`, `/agendas` 라우트 자리)

- [ ] **Step 4: 통과 확인** Run: `docker compose up -d db && cd backend && pytest tests/test_health.py -v` Expected: PASS. Run: `cd frontend && npm test` Expected: PASS 1

- [ ] **Step 5: 커밋** `git add -A && git commit -m "chore: 백엔드·프론트 골격, DB 연결, 테스트 픽스처 (P017-001)"`

---

### Task 2: 데이터 모델 · 마이그레이션

**Files:**
- Create: `backend/app/models/{regulation,revision,article,round,agenda,user,audit_log,intake}.py`, `backend/app/models/__init__.py`
- Create: `backend/alembic/versions/0001_core_tables.py`
- Test: `backend/tests/test_models.py`

**Interfaces:**
- Consumes: `Base`, `AuditMixin` (Task 1)
- Produces(컬럼은 스펙 02장 §11 프로그램 데이터 열 그대로):
  - `Regulation(AuditMixin)`: `id: str` PK(`S0001`), `area: str`, `doc_type: str`, `title: str`, `code: str | None`, `status: str`(`current/repealed/pending`), `first_effective_date: date | None`, `owner_dept: str | None`, `disclosure: str | None`(`public/restricted/private`), `disclosure_reason`, `read_scope`, `parent_regulation_id: str | None` FK self, `restricted_attachments`, `process_code`
  - `RevisionState(str, Enum)`: `draft, review, approved, discarded`
  - `Revision(AuditMixin)`: `id: int` PK, `regulation_id` FK, `state: RevisionState`, `rev_no: int | None`, `effective_date: date | None`, `final_file_id: str | None`, `final_file_url: str | None`, `draft_doc_url: str | None`, `is_full_amendment: bool=False`, `extraction_state: str`(`none/pending/mismatch/match/unextractable`, 기본 `none`), `approved_at`, `approved_by`. `label` 프로퍼티: `approved`면 `f"{regulation_id}-R{rev_no}"`, 아니면 `f"{regulation_id}-{state}"`
  - 제약: `UNIQUE(regulation_id, rev_no) WHERE rev_no IS NOT NULL`; 부분 유니크 인덱스 `ux_revision_one_open ON revision(regulation_id) WHERE state IN ('draft','review') AND deleted_at IS NULL`
  - `Article(AuditMixin)`: `id: int` PK, `revision_id` FK, `prefix: str=""`(`""`/`부칙`), `article_no: int`, `branch_no: int=0`, `title: str`, `chapter: str`, `section: str`, `body: str`, `paragraphs: JSONB`(`[{"no":"①","text":..,"items":[{"no":"1.","text":..}]}]`), `order_idx: int`, `is_deleted_article: bool=False`. `UNIQUE(revision_id, prefix, article_no, branch_no)`
  - `Round(AuditMixin)`: `id: str` PK(`2026-08`), `meeting_date: date | None`, `state: str`(`planned/open/closed/recess`)
  - `Agenda(AuditMixin)`: `id: str` PK(`2026-08-03`), `round_id` FK nullable, `regulation_id` FK, `revision_id` FK, `kind: str`(`enact/amend/full_amend/repeal`), `assignee: str | None`, `due_date: date | None`, `progress: int | None`, `resolution: str | None`(`unconditional/conditional/postponed/rediscuss/rejected/discarded`), `resolved_at`
  - `User`: `id: int`, `email: str` UNIQUE, `name`, `dept`; `Role`: `code`(`employee/owner_dept/exec_view/legal/super_admin`); `user_roles` 연결표
  - `AuditLog`: `id`, `table_name`, `row_id: str`, `action: str`, `actor: str`, `at`, `before: JSONB`, `after: JSONB` (추가만)
  - `ImportRun`: `id`, `source_file`, `header_row: JSONB`, `row_count`, `issue_count`, `report: JSONB`, `status: str`(`success/failed`), `actor`, `at`; `ExportRun`: `id`, `target`, `row_count`, `status`, `actor`, `at`, `error: str | None`

- [ ] **Step 1: 실패하는 테스트 작성** `backend/tests/test_models.py`

```python
def test_사규와_판과_조문을_만든다(db):
    reg = Regulation(id="S0001", area="총무", doc_type="규정", title="출장여비규정", code="IXP-MP05-035", status="current")
    rev = Revision(regulation=reg, state=RevisionState.approved, rev_no=2, effective_date=date(2026, 2, 1))
    art = Article(revision=rev, article_no=9, title="숙박비", body="① …", order_idx=9)
    db.add_all([reg, rev, art]); db.flush()
    assert rev.label == "S0001-R2"
    assert art.created_at is not None and art.deleted_at is None

def test_한_사규에_열린_판은_하나뿐이다(db):
    reg = Regulation(id="S0002", area="인사", doc_type="규정", title="취업규칙", status="current"); db.add(reg)
    db.add(Revision(regulation=reg, state=RevisionState.draft)); db.flush()
    db.add(Revision(regulation=reg, state=RevisionState.review))
    with pytest.raises(IntegrityError): db.flush()

def test_같은_판에_같은_조_번호는_둘일_수_없다(db): ...
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_models.py -v` Expected: FAIL (ImportError)

- [ ] **Step 3: 모델과 마이그레이션 작성.** `alembic revision --autogenerate` 뒤 부분 유니크 인덱스 두 개는 손으로 `op.create_index(..., postgresql_where=text(...))`

- [ ] **Step 4: 통과 확인** Run: `cd backend && pytest tests/test_models.py -v` Expected: PASS 3

- [ ] **Step 5: 커밋** `git commit -am "feat: 코어 표(사규·판·조문·회차·안건·사용자·감사) (P017-001)"`

---

### Task 3: 판 서비스 (초안 복제 · 승인 동결 · 불변 트리거)

**Files:**
- Create: `backend/app/services/ids.py`, `backend/app/services/audit.py`, `backend/app/services/revisions.py`
- Create: `backend/alembic/versions/0002_frozen_revision_trigger.py`
- Test: `backend/tests/test_revisions.py`

**Interfaces:**
- Consumes: Task 2 모델
- Produces:
  - `ids.next_regulation_id(db) -> str` : 현재 최대 `S%04d` + 1, 없으면 `S0001`
  - `audit.record(db, *, actor: str, table: str, row_id: str, action: str, before: dict | None, after: dict | None) -> AuditLog`
  - `revisions.create_draft(db, *, regulation_id: str, actor: str, draft_doc_url: str | None = None) -> Revision` : 현행 `approved` 판(최대 `rev_no`)의 조문 전부를 새 `draft` 판으로 복제(`prefix/article_no/branch_no/title/chapter/section/body/paragraphs/order_idx` 동일). 현행 판 없으면 빈 초안. 열린 판 있으면 `DraftExists(existing_id)`
  - `revisions.approve(db, *, revision_id: int, actor: str, effective_date: date, final_file_url: str) -> Revision` : `draft/review` → `approved`, `rev_no` = 직전 최대 + 1(없으면 0), `approved_at/by`, 사규 `status='current'`. `final_file_url` 빈 값이면 `ValueError("확정본 파일 없음")`
  - `revisions.discard(db, *, revision_id: int, actor: str) -> Revision` : `draft/review` → `discarded`
  - `revisions.assert_writable(rev: Revision) -> None` : `approved/discarded`면 `RevisionFrozen`
  - 예외: `RevisionFrozen(Exception)`, `DraftExists(Exception)` with `existing_id: int`
  - 모든 전환은 `audit.record(...)` (action `create_draft/approve/discard`)
  - 트리거 `trg_article_frozen`: `BEFORE UPDATE OR DELETE ON article`에서 대상 판 `state='approved'`면 `RAISE EXCEPTION 'approved revision is frozen'`. `revision` 표도 `approved`면 `state/rev_no/effective_date` 변경 시 같은 예외(감사 컬럼 `updated_*`는 허용)

- [ ] **Step 1: 실패하는 테스트 작성** `backend/tests/test_revisions.py`

```python
def test_초안은_현행_판_조문을_복제한다(db, approved_reg):   # approved_reg: S0001, R2, 조문 3개
    d = create_draft(db, regulation_id="S0001", actor="legal@test")
    assert d.state == RevisionState.draft and d.rev_no is None
    assert [(a.article_no, a.body) for a in d.articles] == [(a.article_no, a.body) for a in approved_reg.current.articles]
    assert d.articles[0].id != approved_reg.current.articles[0].id

def test_초안이_있으면_두_번째_초안은_거부된다(db, approved_reg):
    first = create_draft(db, regulation_id="S0001", actor="legal@test")
    with pytest.raises(DraftExists) as e: create_draft(db, regulation_id="S0001", actor="legal@test")
    assert e.value.existing_id == first.id

def test_승인하면_개정번호가_하나_오르고_동결된다(db, approved_reg):
    d = create_draft(db, regulation_id="S0001", actor="legal@test")
    a = approve(db, revision_id=d.id, actor="legal@test", effective_date=date(2026,10,1), final_file_url="https://drive/x")
    assert a.rev_no == 3 and a.label == "S0001-R3"
    with pytest.raises(RevisionFrozen): assert_writable(a)

def test_제정_승인은_개정번호_0(db): ...
def test_확정본_없이는_승인되지_않는다(db, approved_reg): ...

def test_확정_판_조문은_raw_SQL로도_못_고친다(db, approved_reg):
    art = approved_reg.current.articles[0]
    with pytest.raises(DBAPIError, match="frozen"):
        db.execute(text("UPDATE article SET body='x' WHERE id=:id"), {"id": art.id}); db.flush()

def test_전환마다_감사_기록이_남는다(db, approved_reg): ...
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_revisions.py -v` Expected: FAIL

- [ ] **Step 3: 구현.** 트리거는 마이그레이션 0002에 `op.execute("CREATE FUNCTION … LANGUAGE plpgsql")` + `CREATE TRIGGER`, downgrade에 DROP

- [ ] **Step 4: 통과 확인** Run: `cd backend && pytest tests/test_revisions.py -v` Expected: PASS 7

- [ ] **Step 5: 커밋** `git commit -am "feat: 판 서비스 - 초안 복제, 승인 동결, 불변 트리거 (P017-001)"`

---

### Task 4: 관리대장 들여오기 (xlsx, 1회)

**Files:**
- Create: `backend/app/intake/ledger_columns.py`, `backend/app/intake/ledger_import.py`
- Create: `backend/scripts/make_fixture_ledger.py`, `backend/tests/fixtures/ledger_sample.xlsx`
- Test: `backend/tests/test_ledger_import.py`

**Interfaces:**
- Consumes: Task 2 모델, `ids.next_regulation_id`, `audit.record`
- Produces:
  - `ledger_columns.LEDGER_COLUMNS: dict[str, ColumnSpec]` : 글자 → `ColumnSpec(field, target: "regulation"|"revision", parse: Callable[[Any], tuple[Any, str | None]])`. 글자 · 필드는 02장 §11 그대로(B status, C area, D title, E doc_type, F code, G rev_no, H final_file_url, I effective_date, J first_effective_date, Q draft_doc_url, W disclosure, X id, Y owner_dept, Z disclosure_reason, AA read_scope, AB parent_regulation_id, AC restricted_attachments, AD process_code)
  - 정규화(`parse`가 `(값, 문제|None)`): 날짜 `YYYY-MM-DD` · `YYYY.MM.DD` · `YYYY. M. D` · Excel datetime 허용, 그 밖 `(None, "날짜 아님: …")`; `rev_no` 정수 · `R2` 허용, 빈칸 `(0, "개정번호 빈칸, 0으로")`; `status` `현행→current`, `폐지→repealed`, 그 밖 `(pending, "현행 여부 미인식: …")`; `disclosure` `공개→public`, `제한공개→restricted`, `비공개→private`, 빈칸 `(None, None)`; `doc_type` 5값 그대로, 미인식은 문제
  - `ledger_import.read_ledger(path: Path) -> tuple[list[str], list[dict[str, Any]]]` : (헤더 행, 행마다 `{글자: 값}`)
  - `ledger_import.import_ledger(db, *, path: Path, actor: str) -> ImportReport`; `ImportReport(run_id, rows, created, updated, issues: list[RowIssue])`; `RowIssue(row, column, message)`
  - 규칙: 행마다 `Regulation` upsert(키 = X열, 빈칸이면 발급 + issue "사규ID 발급: S00NN"). 현행 행은 `Revision(approved, rev_no=G, effective_date=I, final_file_url=H, draft_doc_url=Q)` 1개(같은 `rev_no` 판 있으면 issue "이미 있음"). 비현행 행은 사규만. 조문은 안 만듦(계획 2). 멱등. 한 트랜잭션, 실패 시 롤백 후 `ImportRun(status='failed')`만 커밋

**픽스처 8행** (가명, 헤더 1행 + 8행):

| 행 | 뜻 |
|---|---|
| 1 | 정상 현행 규정, 개정 2, `2026-02-01`, X=`S0001` |
| 2 | 현행 지침, 날짜 `2025. 10. 1`, X 빈칸 → 발급 |
| 3 | 폐지 행(B=폐지), W=공개 |
| 4 | 현행, H가 구글 시트 URL |
| 5 | 현행, G 빈칸 |
| 6 | 현행, I에 글자 `작성중` |
| 7 · 8 | 같은 사규번호 `IXP-MP05-001`, X는 `S0007` · `S0008` |

- [ ] **Step 1: 실패하는 테스트 작성** `backend/tests/test_ledger_import.py`

```python
def test_여덟_행을_들여와_사규_8건_현행_판_7건(db, sample):
    r = import_ledger(db, path=sample, actor="legal@test")
    assert (r.rows, r.created) == (8, 8)
    assert db.query(Regulation).count() == 8
    assert db.query(Revision).filter_by(state=RevisionState.approved).count() == 7   # 폐지 행 3만 판 없음

def test_점_표기_날짜가_정규화된다(db, sample): ...            # 행2 effective_date == date(2025,10,1)
def test_빈_사규ID는_발급된다(db, sample): ...                 # 행2 id == "S0009", issues에 (2, "X", "사규ID 발급: S0009")
def test_같은_사규번호_두_행은_사규ID로_구분된다(db, sample): ... # S0007, S0008 둘 다, code 같음
def test_확정본이_구글_시트여도_들여온다(db, sample): ...
def test_날짜_글자는_문제로_남고_행은_들어온다(db, sample): ...   # (6, "I", "날짜 아님: 작성중"), 판 effective_date None
def test_두_번_들여오면_두_번째는_created_0(db, sample): ...
def test_실패하면_ImportRun_failed만_남는다(db, tmp_path): ...
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_ledger_import.py -v` Expected: FAIL

- [ ] **Step 3: 픽스처 생성 스크립트(openpyxl)와 모듈 구현**

- [ ] **Step 4: 통과 확인** Run: `cd backend && pytest tests/test_ledger_import.py -v` Expected: PASS 8

- [ ] **Step 5: 커밋** `git add -A && git commit -m "feat: 관리대장 xlsx 들여오기, 값 정규화, 보고서 (P017-001)"`

---

### Task 5: 관리대장 내보내기 (배포 스크립트용)

**Files:**
- Create: `backend/app/intake/ledger_export.py`
- Test: `backend/tests/test_ledger_export.py`

**Interfaces:**
- Consumes: `LEDGER_COLUMNS`, Task 2 모델
- Produces: `ledger_export.export_ledger(db, *, path: Path, header_row: list[str], actor: str) -> ExportRun` : 사규마다 1행, 열 글자 자리에 값. 판 값은 현행 `approved` 판만. `draft/review/discarded` 판은 어떤 열에도 안 씀. 역변환 `current→현행` 등, 날짜 `YYYY-MM-DD`, 매핑 밖 열 빈칸. 실패 시 `ExportRun(status='failed', error=…)`

- [ ] **Step 1: 실패하는 테스트 작성** `backend/tests/test_ledger_export.py`

```python
def test_들여온_것을_내보내면_매핑_열이_같다(db, sample, tmp_path):
    header, rows_in = read_ledger(sample); import_ledger(db, path=sample, actor="legal@test")
    out = tmp_path / "out.xlsx"; export_ledger(db, path=out, header_row=header, actor="legal@test")
    _, rows_out = read_ledger(out)
    for col in ["B","C","D","F","G","H","I","J","Q","W","X"]:
        assert [normalize(r[col]) for r in rows_in] == [normalize(r[col]) for r in rows_out], col

def test_초안_판은_내보내기에_나가지_않는다(db, sample, tmp_path):
    import_ledger(db, path=sample, actor="legal@test")
    create_draft(db, regulation_id="S0001", actor="legal@test", draft_doc_url="https://docs.google.com/document/d/DRAFT")
    row = next(r for r in export_and_read(db, tmp_path) if r["X"] == "S0001")
    assert row["G"] == 2 and "DRAFT" not in str(row["Q"])

def test_내보내기_실패는_failed로_남는다(db, tmp_path): ...
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_ledger_export.py -v` Expected: FAIL

- [ ] **Step 3: 구현** (openpyxl, `column_index_from_string`)

- [ ] **Step 4: 통과 확인** Run: `cd backend && pytest tests/test_ledger_export.py -v` Expected: PASS 3

- [ ] **Step 5: 커밋** `git commit -am "feat: 관리대장 배치 내보내기 (P017-001)"`

---

### Task 6: 로그인 · 역할 (API + 프론트 가드)

**Files:**
- Create: `backend/app/api/auth.py`, `backend/app/schemas/user.py`
- Modify: `backend/app/api/main.py`(세션 미들웨어), `backend/app/api/deps.py`
- Create: `frontend/src/api/hooks.ts`(`useMe`), `frontend/src/app/RequireRole.tsx`, `frontend/src/pages/Login.tsx`
- Test: `backend/tests/test_auth.py`, `frontend/src/__tests__/requireRole.test.tsx`

**Interfaces:**
- Consumes: `User`, `Role` (Task 2), `settings`
- Produces(API):
  - `GET /api/auth/login` → Google OIDC 리다이렉트(authlib). `GET /api/auth/callback` → `User` upsert(email, 처음이면 `employee`), 서명 세션 쿠키(`itsdangerous`, HttpOnly, SameSite=Lax), `302 /`. `POST /api/auth/logout`
  - `GET /api/me` → `MeOut{email, name, dept, roles: list[str]}`. 미로그인 `401 {"detail":"로그인이 필요합니다","code":"login_required"}`
  - `deps.current_user(request, db) -> User` : `settings.auth_dev_user`가 있으면 그 이메일로 자동 로그인(역할은 `AUTH_DEV_ROLES` 환경 변수, 기본 `legal`)
  - `deps.require_role(*codes) -> Depends` : 없으면 `403 {"detail":"권한이 없습니다","code":"forbidden"}`
  - `POST /api/admin/users/{id}/roles` body `{"add": [..], "remove": [..]}` (`super_admin`), `audit.record` action `grant_role/revoke_role`
- Produces(프론트): `useMe()` (`{data: MeOut | null, isLoading}`), `<RequireRole roles={["legal"]}>` (없으면 "권한이 없습니다" 화면), `/login` 페이지(버튼 → `/api/auth/login`)

- [ ] **Step 1: 실패하는 테스트 작성**

```python
# backend/tests/test_auth.py
def test_로그인_없이는_401(app_no_dev_user):
    r = TestClient(app_no_dev_user).get("/api/me")
    assert r.status_code == 401 and r.json()["code"] == "login_required"

def test_me_는_역할을_돌려준다(client):
    assert client.get("/api/me").json()["roles"] == ["legal"]

def test_legal_역할만_사규를_수정한다(client, client_employee, approved_reg):
    assert client_employee.put("/api/regulations/S0001", json={"owner_dept": "총무"}).status_code == 403

def test_역할_부여는_super_admin만(client, client_super, db): ...   # legal 403, super 200 + AuditLog(action="grant_role")
```

```tsx
// frontend/src/__tests__/requireRole.test.tsx
test("역할이 없으면 권한 안내가 보인다", async () => {
  server.use(http.get("/api/me", () => HttpResponse.json({ email: "e@test", name: "e", dept: "", roles: ["employee"] })));
  render(<RequireRole roles={["legal"]}><div>비밀</div></RequireRole>, { wrapper });
  expect(await screen.findByText("권한이 없습니다")).toBeInTheDocument();
});
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_auth.py -v` Expected: FAIL. Run: `cd frontend && npm test` Expected: FAIL

- [ ] **Step 3: 구현.** 픽스처 `client_employee`, `client_super`는 `AUTH_DEV_USER/AUTH_DEV_ROLES`를 바꿔 앱을 새로 만듦. (Task 7의 PUT이 아직 없으므로 `test_legal_역할만_사규를_수정한다`는 Task 7에서 통과시킨다. 여기선 xfail 표시)

- [ ] **Step 4: 통과 확인** Run: `cd backend && pytest tests/test_auth.py -v` Expected: PASS 3, xfail 1. Run: `cd frontend && npm test` Expected: PASS

- [ ] **Step 5: 커밋** `git add -A && git commit -m "feat: Google OIDC 로그인, 역할, 프론트 가드 (P017-001)"`

---

### Task 7: 사규 · 안건 API와 React 화면

**Files:**
- Create: `backend/app/api/regulations.py`, `backend/app/api/agendas.py`, `backend/app/schemas/{regulation,revision,agenda}.py`
- Modify: `backend/app/api/main.py`
- Create: `frontend/src/pages/regulations/{List,Detail,Form}.tsx`, `frontend/src/pages/agendas/{New,Detail}.tsx`, `frontend/src/api/schema.d.ts`(생성), `frontend/src/api/hooks.ts`(추가)
- Test: `backend/tests/test_api_regulations.py`, `backend/tests/test_api_agendas.py`, `frontend/src/__tests__/{regulationList,agendaNew}.test.tsx`

**Interfaces:**
- Consumes: `current_user`, `require_role` (Task 6), `create_draft`, `DraftExists` (Task 3), `next_regulation_id`, `audit.record`
- Produces(API, 전부 로그인 필요):
  - `GET /api/regulations?area=&doc_type=&q=` → `list[RegulationListItem{id, area, doc_type, title, code, status, disclosure, current_rev_no, current_effective_date, open_revision: {id, state} | null}]`. `open_revision`은 `legal/owner_dept`에게만 채우고 그 밖엔 `null`
  - `GET /api/regulations/{id}` → `RegulationDetail{...속성 전부, revisions: list[RevisionOut{id, state, rev_no, label, effective_date, final_file_url, draft_doc_url, article_count}]}`. 없으면 404
  - `POST /api/regulations` (`legal`) body `RegulationIn`(id · status 제외 속성) → 201 `RegulationDetail`, `id`는 발급, `status='pending'`, audit `create_regulation`
  - `PUT /api/regulations/{id}` (`legal`) body `RegulationIn` 부분 → 200, audit `update_regulation`(before/after)
  - `POST /api/agendas` (`legal`) body `AgendaIn{regulation_id, kind, assignee?, due_date?, draft_doc_url?, round_id?}` → 201 `AgendaOut{id, regulation_id, revision_id, kind, assignee, due_date, round_id, revision_state}`. `id = f"{round_id or 'NR'}-{seq:02d}"`. `DraftExists`면 **409** `{"detail":"이미 진행 중인 수정안이 있습니다","code":"draft_exists","existing_revision_id": N}`
  - `GET /api/agendas/{id}` → `AgendaOut` + `article_count`
- Produces(프론트): 페이지 `/regulations`(필터 · 표, 열: 사규ID · 영역 · 유형 · 명칭 · 사규번호 · 현행 판 · 시행일 · 공개 등급, legal이면 「열린 판」 열), `/regulations/:id`(속성 · 판 목록 · 「수정안 진행 중」 배지 · legal이면 「편집」 「안건 생성」 버튼), `/regulations/new`, `/regulations/:id/edit`(폼), `/agendas/new?regulation_id=`(폼, 409면 기존 초안 링크 표시), `/agendas/:id`

- [ ] **Step 1: 실패하는 테스트 작성**

```python
# backend/tests/test_api_regulations.py
def test_목록에_사규가_나온다(client, approved_reg):
    items = client.get("/api/regulations").json()
    assert items[0]["id"] == "S0001" and items[0]["current_rev_no"] == 2

def test_임직원에게는_열린_판이_보이지_않는다(client, client_employee, approved_reg):
    create_draft(...)  # 픽스처 db로
    assert client.get("/api/regulations").json()[0]["open_revision"]["state"] == "draft"
    assert client_employee.get("/api/regulations").json()[0]["open_revision"] is None

def test_수정이_속성을_바꾸고_감사가_남는다(client, db, approved_reg):
    assert client.put("/api/regulations/S0001", json={"owner_dept": "총무"}).status_code == 200
    assert db.get(Regulation, "S0001").owner_dept == "총무"
    assert db.query(AuditLog).filter_by(action="update_regulation", row_id="S0001").count() == 1

def test_신설은_사규ID를_발급한다(client, db): ...   # 201, id == "S0001", status == "pending"

# backend/tests/test_api_agendas.py
def test_안건_생성이_초안_판을_만든다(client, db, approved_reg):
    r = client.post("/api/agendas", json={"regulation_id": "S0001", "kind": "amend"})
    assert r.status_code == 201 and r.json()["revision_state"] == "draft"

def test_안건_생성_중복이면_409(client, approved_reg):
    first = client.post("/api/agendas", json={"regulation_id": "S0001", "kind": "amend"}).json()
    r = client.post("/api/agendas", json={"regulation_id": "S0001", "kind": "amend"})
    assert r.status_code == 409 and r.json()["existing_revision_id"] == first["revision_id"]

def test_임직원은_안건을_만들_수_없다(client_employee, approved_reg): ...  # 403
```

```tsx
// frontend/src/__tests__/regulationList.test.tsx
test("목록 표에 사규가 나온다", async () => {
  server.use(http.get("/api/regulations", () => HttpResponse.json([{ id: "S0001", area: "총무", doc_type: "규정", title: "출장여비규정", code: "IXP-MP05-035", status: "current", disclosure: "public", current_rev_no: 2, current_effective_date: "2026-02-01", open_revision: null }])));
  render(<List />, { wrapper });
  expect(await screen.findByText("출장여비규정")).toBeInTheDocument();
  expect(screen.getByText("개정 2")).toBeInTheDocument();
});

// frontend/src/__tests__/agendaNew.test.tsx
test("409면 기존 초안 링크를 보여준다", async () => {
  server.use(http.post("/api/agendas", () => HttpResponse.json({ detail: "이미 진행 중인 수정안이 있습니다", code: "draft_exists", existing_revision_id: 7 }, { status: 409 })));
  render(<New />, { wrapper, route: "/agendas/new?regulation_id=S0001" });
  await user.click(screen.getByRole("button", { name: "안건 생성" }));
  expect(await screen.findByText("이미 진행 중인 수정안이 있습니다")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /기존 초안/ })).toHaveAttribute("href", expect.stringContaining("7"));
});
```

- [ ] **Step 2: 실패 확인** Run: `cd backend && pytest tests/test_api_regulations.py tests/test_api_agendas.py -v` Expected: FAIL. Run: `cd frontend && npm test` Expected: FAIL

- [ ] **Step 3: API 구현 → `npm run gen:api`로 타입 생성 → 페이지 구현.** Task 6의 xfail 제거

- [ ] **Step 4: 통과 확인** Run: `cd backend && pytest -v` Expected: 전부 PASS. Run: `cd frontend && npm test` Expected: 전부 PASS

- [ ] **Step 5: 커밋** `git add -A && git commit -m "feat: 사규·안건 API와 React 화면 (P017-001)"`

---

### Task 8: 실행 가능 상태 · README

**Files:**
- Modify: `README.md`, `docker-compose.yml`(api 서비스), `backend/Dockerfile`(2단계 빌드)
- Create: `backend/scripts/import_ledger.py`(`python scripts/import_ledger.py <xlsx> --actor <email>`), `backend/scripts/export_ledger.py`

**Interfaces:**
- Consumes: Task 4 · 5

- [ ] **Step 1: 검증 명령 정의.** `docker compose up -d --build` 뒤 `curl http://localhost:9130/api/health` → `{"status":"ok","db":"ok"}`, `curl -s http://localhost:9130/ | grep -c "<div id=\"root\">"` → `1`. `cd backend && python scripts/import_ledger.py tests/fixtures/ledger_sample.xlsx --actor legal@test` → `rows=8 created=8 issues=3`

- [ ] **Step 2: 구현 · README 작성** (실행법, `npm run dev` + `uvicorn` 개발 절차, 전환일 절차 3줄: 들여오기 → 보고서 확인 → 시트 잠금 · 내보내기)

- [ ] **Step 3: 전체 검증** Run: `cd backend && pytest -v && cd ../frontend && npm test && npm run build` Expected: 전부 PASS, `dist/` 생성. 위 curl · 스크립트 출력 확인

- [ ] **Step 4: 커밋** `git add -A && git commit -m "chore: 실행 스크립트, 컨테이너 빌드, README (P017-001)"`

---

## 자체 점검 결과

- 스펙 대비: 01장 원칙 1 · 2 · 5 → Task 3 · 4 · 5. 02장 §4 → Task 3 `ids`, §5 → Task 2 · 3, §11 → Task 4. 03장 §6 전환일 → Task 4 · 5 · 8. 04장 §3 상태 전이 중 **심의 전환 · 의결 입력은 계획 4**, 이 계획은 `draft → approved/discarded`만. 04장 §4 역할 → Task 6. 원칙 3(권한 판정)은 스펙대로 보류. 05장 화면 틀 → Task 1 `Layout`
- 이름 일관성: `create_draft/approve/discard/assert_writable`, `RevisionState`, `LEDGER_COLUMNS`, `read_ledger/import_ledger/export_ledger`, `require_role/current_user`, `useMe/RequireRole/apiFetch` 를 모든 Task가 같은 이름으로 씀
- 계획 2가 쓰는 것: `Article` 스키마(`paragraphs` JSONB 구조 포함), `Revision.extraction_state`, `assert_writable`, `RevisionOut.article_count`, 프론트 `apiFetch` · `RequireRole`
- Task 6의 수정 권한 테스트는 PUT이 Task 7에 있어 xfail로 두었다가 Task 7에서 푼다
