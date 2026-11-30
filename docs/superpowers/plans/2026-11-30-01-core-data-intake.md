# 계획 1: 코어 데이터 · 관리대장 들여오기 · 입력 화면

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사규 · 판 · 조문 · 회차 · 안건을 프로그램 DB에 담고, 관리대장 시트를 1회 들여와 잠글 수 있고, 법무가 입력 화면에서 사규를 고치고 안건(초안 판)을 만들 수 있는 서버를 세운다.

**Architecture:** FastAPI 단일 서비스 + PostgreSQL 17. 서비스 계층(`app/services`)이 판 상태 규칙을 쥐고, 확정 판 불변은 DB 트리거로 한 번 더 막는다. 화면은 Jinja2 + HTMX 서버 렌더(개발자 1인, 목업이 정적 HTML). 관리대장은 xlsx로 들여오고 같은 열 배치로 내보낸다.

**Tech Stack:** Python 3.12, FastAPI 0.115, SQLAlchemy 2.0, Alembic, psycopg 3, PostgreSQL 17(docker), Jinja2, HTMX, authlib(Google OIDC), openpyxl, pytest + httpx. `interx_regulations_information`의 `app/console.py`(UTF-8 콘솔) 재사용.

**Spec:** `C:\ai-cortex\agent\projects\P017-company-policy-management\plan\specs\20_개발자_도메인브리핑_v2\` (01장 원칙 5, 02장 §4 · §5 · §8 · §11, 03장 §2 · §6, 04장 §2 · §3 · §5)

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
- DB · 컨테이너 포트: PostgreSQL 5434 (`interx_gein` 5432, `interx_reg` 5433과 동시 구동), API 9130
- 코드 주석은 **왜**만. 테스트 이름 · assert 메시지는 한국어, 콘솔은 UTF-8

## Review Focus

1. 관리대장에 **같은 사규번호가 두 행**(재부여 사례)인 경우: 사규ID로 구분해 둘 다 들여와야 하고, 사규번호로 합치면 안 된다. → Task 4 `test_같은_사규번호_두_행은_사규ID로_구분된다`
2. **현행 아님 행에 공개범위 값**이 들어 있는 경우(의결 전 행): 내보내기에 그대로 나가되 `draft` · `review` 판의 값은 절대 나가면 안 된다. → Task 5 `test_초안_판은_내보내기에_나가지_않는다`
3. 확정본 링크가 **PDF가 아닌 구글 시트**인 행: 들여오기가 거부하면 안 되고 파일 형식 무관으로 받는다. → Task 4 `test_확정본이_구글_시트여도_들여온다`
4. 서비스 계층을 우회한 **raw SQL로 확정 판 조문 수정**: DB 트리거가 막아야 한다. → Task 3 `test_확정_판_조문은_raw_SQL로도_못_고친다`
5. 이미 초안이 있는 사규에 **안건을 또 생성**: 409로 거부하고 기존 초안을 알려 준다. → Task 3 `test_초안이_있으면_두_번째_초안은_거부된다`, Task 7 `test_안건_생성_중복이면_409`

---

## 파일 구조

```
company-policy-management/
├ pyproject.toml                  의존성 · pytest 설정(pythonpath=.)
├ docker-compose.yml              db(pg17:5434) · api(9130)
├ Dockerfile
├ .env.example                    PG_DSN, PG_DSN_TEST, GOOGLE_CLIENT_ID/SECRET, AUTH_DEV_USER
├ alembic.ini · alembic/          마이그레이션 (env.py는 app.db.base.Base.metadata)
├ app/
│  ├ config.py                    Settings(pydantic-settings): pg_dsn, pg_dsn_test, auth_dev_user, google_*
│  ├ console.py                   interx_regulations_information에서 복사
│  ├ db/base.py                   Base, AuditMixin, SoftDeleteQuery 헬퍼
│  ├ db/session.py                engine, SessionLocal, get_db()
│  ├ models/regulation.py         Regulation
│  ├ models/revision.py           Revision, RevisionState
│  ├ models/article.py            Article
│  ├ models/round.py              Round, RoundState
│  ├ models/agenda.py             Agenda, AgendaKind
│  ├ models/user.py               User, Role, user_roles
│  ├ models/audit_log.py          AuditLog
│  ├ models/intake.py             ImportRun, ExportRun
│  ├ services/ids.py              next_regulation_id()
│  ├ services/audit.py            record(db, actor, table, row_id, action, before, after)
│  ├ services/revisions.py        create_draft, approve, discard, assert_writable, RevisionFrozen, DraftExists
│  ├ intake/ledger_columns.py     LEDGER_COLUMNS: 글자 → 필드, 값 정규화 규칙
│  ├ intake/ledger_import.py      read_ledger, import_ledger, ImportReport
│  ├ intake/ledger_export.py      export_ledger
│  ├ web/main.py                  create_app(), 라우터 등록, 정적 · 템플릿
│  ├ web/auth.py                  Google OIDC 로그인 · 세션 · current_user · require_role
│  ├ web/regulations.py           /regulations 목록 · 상세 · 편집
│  ├ web/agendas.py               /agendas 생성 · 상세
│  └ templates/                   base.html, regulations/*.html, agendas/*.html
└ tests/
   ├ conftest.py                  console UTF-8, db 픽스처(트랜잭션 롤백), client 픽스처(AUTH_DEV_USER)
   ├ fixtures/ledger_sample.xlsx  가명 관리대장 8행(아래 Task 4에 행 사양)
   ├ test_models.py · test_revisions.py · test_ledger_import.py · test_ledger_export.py
   ├ test_auth.py · test_web_regulations.py · test_web_agendas.py
```

---

### Task 1: 저장소 골격 · DB 연결 · 테스트 픽스처

**Files:**
- Create: `pyproject.toml`, `docker-compose.yml`, `Dockerfile`, `.env.example`, `.gitignore`, `README.md`
- Create: `app/config.py`, `app/console.py`(복사), `app/db/base.py`, `app/db/session.py`, `app/web/main.py`
- Create: `alembic.ini`, `alembic/env.py`
- Test: `tests/conftest.py`, `tests/test_health.py`

**Interfaces:**
- Produces: `app.config.settings: Settings` (`pg_dsn`, `pg_dsn_test`, `auth_dev_user: str | None`, `google_client_id`, `google_client_secret`, `session_secret`)
- Produces: `app.db.base.Base`, `app.db.base.AuditMixin`(컬럼 6종), `app.db.session.get_db() -> Iterator[Session]`
- Produces: `app.web.main.create_app() -> FastAPI`
- Produces: 테스트 픽스처 `db: Session`(테스트마다 트랜잭션 롤백), `client: TestClient`(`AUTH_DEV_USER=legal@test`로 로그인된 상태)

- [ ] **Step 1: 실패하는 테스트 작성** `tests/test_health.py`

```python
def test_health_가_db_연결을_보고한다(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "db": "ok"}
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_health.py -v` Expected: FAIL (ModuleNotFoundError `app`)

- [ ] **Step 3: 골격 작성**
  - `pyproject.toml`: 위 Tech Stack 의존성 고정 버전, `[tool.pytest.ini_options] testpaths=["tests"] pythonpath=["."]`
  - `docker-compose.yml`: `interx_regulations_information`의 것을 본떠 `db`(postgres:17, 포트 5434, `POSTGRES_DB=cpm`, `POSTGRES_INITDB_ARGS=--encoding=UTF8 --locale=C`), `api`(9130). 테스트 DB `cpm_test`는 `db` 컨테이너의 init 스크립트로 같이 생성
  - `app/db/base.py`: `class Base(DeclarativeBase)`, `class AuditMixin`(6컬럼, `created_at`/`updated_at` server_default now, `deleted_at` nullable)
  - `app/db/session.py`: `engine = create_engine(settings.pg_dsn)`, `get_db()`
  - `app/web/main.py`: `create_app()`에 `GET /health` → `SELECT 1` 성공 시 `{"status":"ok","db":"ok"}`
  - `tests/conftest.py`: `settings.pg_dsn_test`로 엔진, 세션 시작 때 `alembic upgrade head`, 테스트마다 커넥션 트랜잭션 열고 끝나면 롤백. `client`는 `create_app()`에 `get_db` 오버라이드 + `AUTH_DEV_USER=legal@test`

- [ ] **Step 4: 통과 확인** Run: `docker compose up -d db && pytest tests/test_health.py -v` Expected: PASS

- [ ] **Step 5: 커밋** `git add -A && git commit -m "chore: 저장소 골격, DB 연결, 테스트 픽스처 (P017-001)"`

---

### Task 2: 데이터 모델 · 마이그레이션

**Files:**
- Create: `app/models/{regulation,revision,article,round,agenda,user,audit_log,intake}.py`, `app/models/__init__.py`
- Create: `alembic/versions/0001_core_tables.py`
- Test: `tests/test_models.py`

**Interfaces:**
- Consumes: `Base`, `AuditMixin` (Task 1)
- Produces(컬럼은 스펙 02장 §11 용어 대조표의 프로그램 데이터 열을 그대로):
  - `Regulation(AuditMixin)`: `id: str` PK(`S0001`), `area: str`, `doc_type: str`, `title: str`, `code: str | None`(사규번호), `status: str`(`current`/`repealed`/`pending`), `first_effective_date: date | None`, `owner_dept: str | None`, `disclosure: str | None`(`public`/`restricted`/`private`), `disclosure_reason`, `read_scope`, `parent_regulation_id: str | None` FK self, `restricted_attachments`, `process_code`
  - `RevisionState(str, Enum)`: `draft, review, approved, discarded`
  - `Revision(AuditMixin)`: `id: int` PK, `regulation_id` FK, `state: RevisionState`, `rev_no: int | None`, `effective_date: date | None`, `final_file_id: str | None`, `final_file_url: str | None`, `draft_doc_url: str | None`, `is_full_amendment: bool=False`, `extraction_state: str`(`none/pending/mismatch/match/unextractable`, 기본 `none`), `approved_at`, `approved_by`. `label` 프로퍼티: `approved`면 `f"{regulation_id}-R{rev_no}"`, 아니면 `f"{regulation_id}-{state}"`
  - 제약: `UNIQUE(regulation_id, rev_no) WHERE rev_no IS NOT NULL`; **부분 유니크 인덱스** `ux_revision_one_open ON revision(regulation_id) WHERE state IN ('draft','review') AND deleted_at IS NULL`
  - `Article(AuditMixin)`: `id: int` PK, `revision_id` FK, `prefix: str=""`(`""`/`부칙`), `article_no: int`, `branch_no: int=0`, `title: str`, `chapter: str`, `section: str`, `body: str`, `paragraphs: JSONB`(`[{"no":"①","text":..,"items":[{"no":"1.","text":..}]}]`), `order_idx: int`, `is_deleted_article: bool=False`(「제5조 삭제」). `UNIQUE(revision_id, prefix, article_no, branch_no)`
  - `Round(AuditMixin)`: `id: str` PK(`2026-08`), `meeting_date: date | None`, `state: str`(`planned/open/closed/recess`)
  - `Agenda(AuditMixin)`: `id: str` PK(`2026-08-03`), `round_id` FK nullable, `regulation_id` FK, `revision_id` FK, `kind: str`(`enact/amend/full_amend/repeal`), `assignee: str | None`, `due_date: date | None`, `progress: int | None`(0~100), `resolution: str | None`(`unconditional/conditional/postponed/rediscuss/rejected/discarded`), `resolved_at`
  - `User`: `id: int`, `email: str` UNIQUE, `name`, `dept`; `Role`: `code`(`employee/owner_dept/exec_view/legal/super_admin`); `user_roles` 연결표
  - `AuditLog`: `id`, `table_name`, `row_id: str`, `action: str`, `actor: str`, `at`, `before: JSONB`, `after: JSONB` (추가만, 수정 · 삭제 없음)
  - `ImportRun`: `id`, `source_file`, `header_row: JSONB`, `row_count`, `issue_count`, `report: JSONB`, `status: str`(`success/failed`), `actor`, `at`; `ExportRun`: `id`, `target`, `row_count`, `status`, `actor`, `at`, `error: str | None`

- [ ] **Step 1: 실패하는 테스트 작성** `tests/test_models.py`

```python
def test_사규와_판과_조문을_만든다(db):
    reg = Regulation(id="S0001", area="총무", doc_type="규정", title="출장여비규정", code="IXP-MP05-035", status="current")
    rev = Revision(regulation=reg, state=RevisionState.approved, rev_no=2, effective_date=date(2026, 2, 1))
    art = Article(revision=rev, article_no=9, title="숙박비", body="① …", order_idx=9)
    db.add_all([reg, rev, art]); db.flush()
    assert rev.label == "S0001-R2"
    assert art.created_at is not None and art.deleted_at is None

def test_한_사규에_열린_판은_하나뿐이다(db):
    reg = Regulation(id="S0002", area="인사", doc_type="규정", title="취업규칙", status="current")
    db.add(reg)
    db.add(Revision(regulation=reg, state=RevisionState.draft)); db.flush()
    db.add(Revision(regulation=reg, state=RevisionState.review))
    with pytest.raises(IntegrityError):
        db.flush()

def test_같은_판에_같은_조_번호는_둘일_수_없다(db): ...  # UNIQUE(revision_id, prefix, article_no, branch_no)
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_models.py -v` Expected: FAIL (ImportError)

- [ ] **Step 3: 모델과 마이그레이션 작성.** `alembic revision --autogenerate` 뒤 부분 유니크 인덱스 두 개는 손으로 `op.create_index(..., postgresql_where=text(...))` 추가

- [ ] **Step 4: 통과 확인** Run: `pytest tests/test_models.py -v` Expected: PASS 3

- [ ] **Step 5: 커밋** `git commit -am "feat: 코어 표(사규·판·조문·회차·안건·사용자·감사) (P017-001)"`

---

### Task 3: 판 서비스 (초안 복제 · 승인 동결 · 불변 트리거)

**Files:**
- Create: `app/services/ids.py`, `app/services/audit.py`, `app/services/revisions.py`
- Create: `alembic/versions/0002_frozen_revision_trigger.py`
- Test: `tests/test_revisions.py`

**Interfaces:**
- Consumes: Task 2 모델
- Produces:
  - `ids.next_regulation_id(db) -> str` : 현재 최대 `S%04d` + 1, 없으면 `S0001`
  - `audit.record(db, *, actor: str, table: str, row_id: str, action: str, before: dict | None, after: dict | None) -> AuditLog`
  - `revisions.create_draft(db, *, regulation_id: str, actor: str, draft_doc_url: str | None = None) -> Revision` : 현행 `approved` 판(최대 `rev_no`)의 조문 전부를 새 `draft` 판으로 **복제**(동일 `prefix/article_no/branch_no/title/chapter/section/body/paragraphs/order_idx`). 현행 판이 없으면 빈 초안. 열린 판이 있으면 `DraftExists(existing_id)`
  - `revisions.approve(db, *, revision_id: int, actor: str, effective_date: date, final_file_url: str) -> Revision` : 상태 `review`(또는 `draft`, 1차에선 둘 다 허용)만 → `approved`, `rev_no` = 직전 최대 + 1(없으면 0), `approved_at/by` 세팅, 사규 `status='current'`. `final_file_url` 빈 값이면 `ValueError("확정본 파일 없음")`
  - `revisions.discard(db, *, revision_id: int, actor: str) -> Revision` : `draft/review` → `discarded`
  - `revisions.assert_writable(rev: Revision) -> None` : `approved/discarded`면 `RevisionFrozen`
  - 예외: `class RevisionFrozen(Exception)`, `class DraftExists(Exception): existing_id: int`
  - 모든 전환은 `audit.record(...)` 한 줄 남김(action: `create_draft/approve/discard`)
  - DB 트리거 `trg_article_frozen`: `BEFORE UPDATE OR DELETE ON article` 에서 대상 판 `state='approved'`면 `RAISE EXCEPTION 'approved revision is frozen'`. `revision` 표도 `approved`면 `state/rev_no/effective_date` 변경 시 같은 예외(감사 컬럼 `updated_*`는 허용)

- [ ] **Step 1: 실패하는 테스트 작성** `tests/test_revisions.py`

```python
def test_초안은_현행_판_조문을_복제한다(db, approved_reg):   # approved_reg: S0001, R2, 조문 3개 픽스처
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

def test_제정_승인은_개정번호_0(db): ...   # 현행 판 없는 사규의 빈 초안 → approve → rev_no == 0

def test_확정본_없이는_승인되지_않는다(db, approved_reg): ...  # final_file_url="" → ValueError

def test_확정_판_조문은_raw_SQL로도_못_고친다(db, approved_reg):
    art = approved_reg.current.articles[0]
    with pytest.raises(DBAPIError, match="frozen"):
        db.execute(text("UPDATE article SET body='x' WHERE id=:id"), {"id": art.id}); db.flush()

def test_전환마다_감사_기록이_남는다(db, approved_reg): ...  # create_draft 뒤 AuditLog(action='create_draft', row_id=str(d.id)) 1건
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_revisions.py -v` Expected: FAIL (ImportError)

- [ ] **Step 3: 구현.** 복제는 ORM 객체 재생성(bulk insert 가능). 트리거는 마이그레이션 0002에 `op.execute("CREATE FUNCTION ... PLPGSQL")` + `CREATE TRIGGER`, downgrade에 DROP

- [ ] **Step 4: 통과 확인** Run: `pytest tests/test_revisions.py -v` Expected: PASS 7

- [ ] **Step 5: 커밋** `git commit -am "feat: 판 서비스 - 초안 복제, 승인 동결, 불변 트리거 (P017-001)"`

---

### Task 4: 관리대장 들여오기 (xlsx, 1회)

**Files:**
- Create: `app/intake/ledger_columns.py`, `app/intake/ledger_import.py`
- Create: `tests/fixtures/ledger_sample.xlsx` (가명 8행, 아래 사양)
- Test: `tests/test_ledger_import.py`

**Interfaces:**
- Consumes: Task 2 모델, `ids.next_regulation_id`, `audit.record`
- Produces:
  - `ledger_columns.LEDGER_COLUMNS: dict[str, ColumnSpec]` : 글자 → `ColumnSpec(field: str, target: "regulation"|"revision"|"agenda", parse: Callable[[Any], tuple[Any, str | None]])`. 글자와 필드는 스펙 02장 §11 표 그대로(B status, C area, D title, E doc_type, F code, G rev_no, H final_file_url, I effective_date, J first_effective_date, Q draft_doc_url, W disclosure, X id, Y owner_dept, Z disclosure_reason, AA read_scope, AB parent_regulation_id, AC restricted_attachments, AD process_code)
  - 값 정규화(`parse`가 `(값, 문제 메시지|None)` 반환): 날짜는 `YYYY-MM-DD` · `YYYY.MM.DD` · `YYYY. M. D` · Excel datetime 허용, 그 밖은 `(None, "날짜 아님: …")`; `rev_no`는 정수 · `R2` 허용, 빈칸은 `(0, "개정번호 빈칸, 0으로")`; `status`는 `현행→current`, `폐지→repealed`, 그 밖 `(pending, "현행 여부 값 미인식: …")`; `disclosure`는 `공개→public`, `제한공개→restricted`, `비공개→private`, 빈칸 `(None, None)`, 그 밖 문제; `doc_type`은 5값 그대로, 미인식은 문제
  - `ledger_import.read_ledger(path: Path) -> tuple[list[str], list[dict[str, Any]]]` : (헤더 행 원문, 행마다 `{글자: 값}`)
  - `ledger_import.import_ledger(db, *, path: Path, actor: str) -> ImportReport`
  - `@dataclass ImportReport: run_id: int, rows: int, created: int, updated: int, issues: list[RowIssue]`; `RowIssue(row: int, column: str, message: str)`
  - 규칙: 행마다 `Regulation` upsert(키 = X열 사규ID, 빈칸이면 `next_regulation_id`로 발급하고 `issues`에 "사규ID 발급: S00NN"), 현행 행(B=현행)은 `Revision(state=approved, rev_no=G, effective_date=I, final_file_url=H, draft_doc_url=Q)` 1개 생성(이미 같은 `rev_no` 판이 있으면 갱신 안 하고 issue "이미 있음"), 비현행 행은 사규만. 조문은 만들지 않음(계획 2). 멱등: 같은 파일 두 번 → 두 번째 `created == 0`
  - 전체를 한 트랜잭션. 예외 시 롤백하고 `ImportRun(status='failed', report={"error": …})` 만 커밋

**픽스처 8행 사양** (`tests/fixtures/ledger_sample.xlsx`, 가명, 헤더 1행 + 데이터 8행):

| 행 | 뜻 |
|---|---|
| 1 | 정상 현행 규정, 개정 2, 날짜 `2026-02-01`, X=`S0001` |
| 2 | 현행 지침, 날짜 `2025. 10. 1`(점 표기), X 빈칸 → 발급 |
| 3 | 폐지 행(B=폐지), W=공개(의결 전 값이 남은 경우) |
| 4 | 현행, 확정본 H가 구글 시트 URL |
| 5 | 현행, G 빈칸 |
| 6 | 현행, I에 글자 `작성중` |
| 7 · 8 | **같은 사규번호 F** `IXP-MP05-001`, X는 `S0007` · `S0008`로 다름 |

- [ ] **Step 1: 실패하는 테스트 작성** `tests/test_ledger_import.py`

```python
def test_여덟_행을_들여와_사규_8건_현행_판_7건(db, sample):
    r = import_ledger(db, path=sample, actor="legal@test")
    assert (r.rows, r.created) == (8, 8)
    assert db.query(Regulation).count() == 8
    assert db.query(Revision).filter_by(state=RevisionState.approved).count() == 7   # 폐지 행 3만 판 없음. 행 6은 날짜 None으로 판을 만들고 issue

def test_점_표기_날짜가_정규화된다(db, sample): ...          # 행2 effective_date == date(2025,10,1)
def test_빈_사규ID는_발급된다(db, sample): ...               # 행2 id == "S0009" (픽스처 최대 S0008 다음). issues에 (2, "X", "사규ID 발급: S0009")
def test_같은_사규번호_두_행은_사규ID로_구분된다(db, sample): # S0007, S0008 둘 다 존재, code 같음
def test_확정본이_구글_시트여도_들여온다(db, sample): ...     # 행4 final_file_url startswith "https://docs.google.com/spreadsheets"
def test_날짜_글자는_문제로_남고_행은_들어온다(db, sample): ... # issues에 (6, "I", "날짜 아님: 작성중")
def test_두_번_들여오면_두_번째는_created_0(db, sample): ...
def test_실패하면_ImportRun_failed만_남는다(db, tmp_path): ... # 깨진 파일 → ImportRun.status == "failed", Regulation 0건
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_ledger_import.py -v` Expected: FAIL

- [ ] **Step 3: 픽스처 xlsx를 `scripts/make_fixture_ledger.py`로 생성(openpyxl, 커밋 포함)하고 모듈 구현**

- [ ] **Step 4: 통과 확인** Run: `pytest tests/test_ledger_import.py -v` Expected: PASS 8

- [ ] **Step 5: 커밋** `git add -A && git commit -m "feat: 관리대장 xlsx 들여오기, 값 정규화, 보고서 (P017-001)"`

---

### Task 5: 관리대장 내보내기 (배포 스크립트용)

**Files:**
- Create: `app/intake/ledger_export.py`
- Test: `tests/test_ledger_export.py`

**Interfaces:**
- Consumes: `LEDGER_COLUMNS`, Task 2 모델
- Produces: `ledger_export.export_ledger(db, *, path: Path, header_row: list[str], actor: str) -> ExportRun` : 사규마다 1행, 열 글자 자리에 값. 판 값은 **현행 `approved` 판(최대 `rev_no`)** 만. `draft/review/discarded` 판은 어떤 열에도 안 씀. 역변환: `current→현행`, `repealed→폐지`, `pending→제정중`, `public→공개` 등. 날짜는 `YYYY-MM-DD`. 열 A와 K~P 등 매핑 밖 열은 빈칸. 실패 시 `ExportRun(status='failed', error=…)`

- [ ] **Step 1: 실패하는 테스트 작성** `tests/test_ledger_export.py`

```python
def test_들여온_것을_내보내면_매핑_열이_같다(db, sample, tmp_path):
    header, rows_in = read_ledger(sample); import_ledger(db, path=sample, actor="legal@test")
    out = tmp_path / "out.xlsx"; export_ledger(db, path=out, header_row=header, actor="legal@test")
    _, rows_out = read_ledger(out)
    for col in ["B","C","D","F","G","H","I","J","Q","W","X"]:
        assert [normalize(r[col]) for r in rows_in] == [normalize(r[col]) for r in rows_out], col
    # normalize: 정규화된 값 기준 비교(행6의 I는 양쪽 None, 행5의 G는 0)

def test_초안_판은_내보내기에_나가지_않는다(db, sample, tmp_path):
    import_ledger(db, path=sample, actor="legal@test")
    d = create_draft(db, regulation_id="S0001", actor="legal@test", draft_doc_url="https://docs.google.com/document/d/DRAFT")
    _, rows = read_ledger(export_and_read(...))
    row = next(r for r in rows if r["X"] == "S0001")
    assert row["G"] == 2 and "DRAFT" not in str(row["Q"])

def test_내보내기_실패는_failed로_남는다(db, tmp_path): ...   # 쓰기 불가 경로 → ExportRun.status == "failed"
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_ledger_export.py -v` Expected: FAIL

- [ ] **Step 3: 구현** (openpyxl, 열 글자 → `column_index_from_string`)

- [ ] **Step 4: 통과 확인** Run: `pytest tests/test_ledger_export.py -v` Expected: PASS 3

- [ ] **Step 5: 커밋** `git commit -am "feat: 관리대장 배치 내보내기 (P017-001)"`

---

### Task 6: 로그인 · 역할

**Files:**
- Create: `app/web/auth.py`, `app/templates/base.html`, `app/templates/login.html`
- Modify: `app/web/main.py` (세션 미들웨어, 라우터)
- Test: `tests/test_auth.py`

**Interfaces:**
- Consumes: `User`, `Role` (Task 2), `settings`
- Produces:
  - `GET /login` → Google OIDC 리다이렉트(authlib), `GET /auth/callback` → `User` upsert(email 기준, 처음이면 `employee` 역할), 세션 쿠키. `GET /logout`
  - `current_user(request, db) -> User` 의존성: 세션에 없으면 401(HTML이면 `/login` 리다이렉트). `settings.auth_dev_user`가 있으면 그 이메일로 자동 로그인(테스트 · 로컬 전용, 역할 `legal`)
  - `require_role(*codes: str)` 의존성: 하나라도 있으면 통과, 없으면 403
  - 역할 부여 · 회수는 `super_admin`만: `POST /admin/users/{id}/roles` (코드 추가 · 제거, `audit.record` action `grant_role/revoke_role`)

- [ ] **Step 1: 실패하는 테스트 작성** `tests/test_auth.py`

```python
def test_로그인_없이는_목록이_login으로_간다(app_no_dev_user):   # AUTH_DEV_USER 없는 앱
    r = TestClient(app_no_dev_user, follow_redirects=False).get("/regulations")
    assert r.status_code in (302, 303) and r.headers["location"].startswith("/login")

def test_legal_역할만_편집_화면을_연다(client, client_employee):
    assert client.get("/regulations/S0001/edit").status_code == 200
    assert client_employee.get("/regulations/S0001/edit").status_code == 403

def test_역할_부여는_super_admin만(client, client_super): ...   # legal → 403, super → 200 + AuditLog(action="grant_role")
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_auth.py -v` Expected: FAIL

- [ ] **Step 3: 구현.** 픽스처 `client_employee`, `client_super`는 `AUTH_DEV_USER`와 역할을 바꿔 앱을 새로 만든다

- [ ] **Step 4: 통과 확인** Run: `pytest tests/test_auth.py -v` Expected: PASS 3

- [ ] **Step 5: 커밋** `git commit -am "feat: Google OIDC 로그인, 역할, 역할 부여 감사 (P017-001)"`

---

### Task 7: 입력 화면 (사규 목록 · 편집 · 상세, 안건 생성)

**Files:**
- Create: `app/web/regulations.py`, `app/web/agendas.py`
- Create: `app/templates/regulations/{list,detail,edit}.html`, `app/templates/agendas/{new,detail}.html`
- Modify: `app/web/main.py`
- Test: `tests/test_web_regulations.py`, `tests/test_web_agendas.py`

**Interfaces:**
- Consumes: `require_role`, `current_user` (Task 6), `create_draft`, `DraftExists` (Task 3), 모델
- Produces:
  - `GET /regulations?area=&doc_type=&q=` : 목록(모든 로그인 사용자). 열: 사규ID · 영역 · 유형 · 명칭 · 사규번호 · 현행 판 · 시행일 · 공개 등급. `legal/owner_dept`에게만 「열린 판」 열(초안 · 심의 라벨) 추가
  - `GET /regulations/{id}` : 상세. 사규 속성, 판 목록(상태 · rev_no · 시행일 · 확정본 링크), 열린 판 있으면 「수정안 진행 중」 배지, `legal`이면 「안건 생성」 · 「편집」 버튼
  - `GET /regulations/{id}/edit`, `POST /regulations/{id}` (`legal`): 폼 필드 = `Regulation` 속성 전부(id · status 제외). 저장 시 `audit.record(action="update_regulation", before, after)`. HTMX 부분 갱신 없이 전체 페이지(1차)
  - `GET /regulations/new`, `POST /regulations` (`legal`): 신설. `id`는 `next_regulation_id`, `status=pending`
  - `GET /agendas/new?regulation_id=`, `POST /agendas` (`legal`): 필드 `regulation_id, kind, assignee, due_date, draft_doc_url, round_id(선택)`. 처리 = `create_draft` → `Agenda(id=f"{round_id or 'NR'}-{seq:02d}", revision_id=draft.id)` → 303 `/agendas/{id}`. `DraftExists`면 **409** + 기존 초안 링크를 본문에
  - `GET /agendas/{id}` : 안건 · 판 상태 · 담당 · 기한 · 조문 수
  - 모든 HTML에 `base.html`(좌측 남색 메뉴 · 흰 본문 · 주황 주 버튼, 스펙 05장 화면 틀). 디자인 세부는 구현자 재량

- [ ] **Step 1: 실패하는 테스트 작성**

```python
# tests/test_web_regulations.py
def test_목록에_사규가_나온다(client, approved_reg):
    html = client.get("/regulations").text
    assert "출장여비규정" in html and "S0001" in html and "개정 2" in html

def test_편집_저장이_속성을_바꾸고_감사가_남는다(client, db, approved_reg):
    r = client.post("/regulations/S0001", data={..., "owner_dept": "총무"}, follow_redirects=False)
    assert r.status_code == 303
    assert db.get(Regulation, "S0001").owner_dept == "총무"
    assert db.query(AuditLog).filter_by(action="update_regulation", row_id="S0001").count() == 1

def test_신설은_사규ID를_발급한다(client, db): ...   # POST /regulations → 303 /regulations/S0001, status == "pending"

# tests/test_web_agendas.py
def test_안건_생성이_초안_판을_만든다(client, db, approved_reg):
    r = client.post("/agendas", data={"regulation_id": "S0001", "kind": "amend"}, follow_redirects=False)
    assert r.status_code == 303
    assert db.query(Revision).filter_by(regulation_id="S0001", state=RevisionState.draft).count() == 1
    assert "수정안 진행 중" in client.get("/regulations/S0001").text

def test_안건_생성_중복이면_409(client, approved_reg):
    client.post("/agendas", data={"regulation_id": "S0001", "kind": "amend"})
    r = client.post("/agendas", data={"regulation_id": "S0001", "kind": "amend"})
    assert r.status_code == 409 and "/agendas/" in r.text

def test_임직원은_안건을_만들_수_없다(client_employee, approved_reg): ...  # 403
```

- [ ] **Step 2: 실패 확인** Run: `pytest tests/test_web_regulations.py tests/test_web_agendas.py -v` Expected: FAIL

- [ ] **Step 3: 구현**

- [ ] **Step 4: 통과 확인** Run: `pytest -v` Expected: 전부 PASS

- [ ] **Step 5: 커밋** `git commit -am "feat: 사규 목록·편집·상세, 안건 생성(초안 복제) 화면 (P017-001)"`

---

### Task 8: 실행 가능 상태 · README

**Files:**
- Modify: `README.md`(실행법 · 포트 · 환경 변수 · 테스트), `docker-compose.yml`(api 서비스), `Dockerfile`
- Create: `scripts/import_ledger.py`(CLI: `python scripts/import_ledger.py <xlsx> --actor <email>` → 보고서 출력), `scripts/export_ledger.py`

**Interfaces:**
- Consumes: Task 4 · 5

- [ ] **Step 1: 검증 명령 정의.** `docker compose up -d --build` 뒤 `curl http://localhost:9130/health` → `{"status":"ok","db":"ok"}`; `python scripts/import_ledger.py tests/fixtures/ledger_sample.xlsx --actor legal@test` → 표준출력에 `rows=8 created=8 issues=3`(행2 사규ID 발급, 행5 개정번호 빈칸, 행6 날짜 글자)

- [ ] **Step 2: 구현 · README 작성** (실행법, 전환일 절차 3줄: 들여오기 → 보고서 확인 → 시트 잠금 · 내보내기)

- [ ] **Step 3: 전체 테스트** Run: `pytest -v` Expected: 전부 PASS. Run: 위 curl · 스크립트 Expected: 위 출력

- [ ] **Step 4: 커밋** `git commit -am "chore: 실행 스크립트, README (P017-001)"`

---

## 자체 점검 결과

- 스펙 대비: 01장 원칙 1 · 2 · 5 → Task 3 · 4 · 5. 02장 §4 → Task 3 `ids`, §5 → Task 2 · 3, §11 → Task 4. 03장 §6 전환일 → Task 4 · 5 · 8. 04장 §3 상태 전이 중 **심의 전환 · 의결 입력은 계획 4**, 이 계획은 `draft → approved/discarded`만. 04장 §4 역할 → Task 6. 원칙 3(권한 판정)은 스펙대로 보류
- 이름 일관성: `create_draft/approve/discard/assert_writable`, `RevisionState`, `LEDGER_COLUMNS`, `read_ledger/import_ledger/export_ledger`, `require_role/current_user` 를 모든 Task가 같은 이름으로 씀
- 계획 2가 쓰는 것: `Article` 스키마(`paragraphs` JSONB 구조 포함), `Revision.extraction_state`, `assert_writable`
