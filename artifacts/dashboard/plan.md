# Dashboard 구현 계획

## Architecture Decisions

| 결정 사항 | 선택 | 사유 |
|-----------|------|------|
| 이미지 저장소 | Supabase Storage (public bucket: `screenshots`) | 누구나 이미지 조회 가능, 업로드는 인증 사용자만 |
| 데이터 fetching | Server Component + Server Action | Next.js 16 RSC 활용, 목록/상세는 서버에서 fetch |
| 정렬 상태 관리 | URL searchParams | 정렬 상태가 URL에 반영되어 공유/북마크 가능 |
| 폼 상태 관리 | React 기본 (useActionState) | 외부 라이브러리 없이 Server Action과 연동 |

## Required Skills

| 스킬 | 용도 |
|------|------|
| `vercel-react-best-practices` | React/Next.js 성능 최적화 규칙 |
| `web-design-guidelines` | Web Interface Guidelines 준수 |
| `shadcn` | UI 컴포넌트 사용 규칙 |
| `supabase-postgres-best-practices` | Postgres 스키마 설계, RLS, 쿼리 최적화 |

## UI Components

### 설치 필요

| 컴포넌트 | 설치 명령 |
|----------|-----------|
| Tabs | `bunx shadcn@latest add tabs` |
| Avatar | `bunx shadcn@latest add avatar` |
| Breadcrumb | `bunx shadcn@latest add breadcrumb` |
| Dropzone (Supabase) | `bunx --bun shadcn@latest add @supabase/dropzone-nextjs` |
| Carousel | `bunx shadcn@latest add carousel` |

### 기존 사용 가능

| 컴포넌트 | 용도 |
|----------|------|
| Button | 업보트, 등록, 수정, 삭제 버튼 |
| Card | 프로젝트 카드 |
| Dialog / AlertDialog | 삭제 확인 모달 |
| Input | 제목, 데모 URL 입력 |
| Textarea | 설명, 댓글 입력 |
| Label | 폼 필드 레이블 |
| Badge | 메타 정보 표시 |
| Separator | 구분선 |
| DropdownMenu | 아바타 클릭 메뉴 (마이페이지 진입) |

### 커스텀 컴포넌트

| 컴포넌트 | 역할 |
|----------|------|
| ProjectCard | 프로젝트 카드 (썸네일, 제목, 설명, 업보트 수, 댓글 수) |
| UpvoteButton | 업보트 토글 버튼 (카운트 표시, 활성/비활성 상태) |
| CommentList | 댓글 목록 + 입력 폼 |
| ~~ScreenshotUploader~~ | Supabase Dropzone으로 대체 |
| ~~ScreenshotCarousel~~ | shadcn Carousel로 대체 |

## 실행 프로토콜

- 각 task 시작 전, **참조 규칙**에 나열된 파일을 반드시 읽고 규칙을 준수하며 구현한다

## Tasks

### Task 0: DB 스키마 & Storage 설정

- **시나리오**: 전체 (선행 작업 — DB 테이블이 없으면 모든 기능 구현 불가)
- **참조 규칙**:
  - `CLAUDE.md` (Layer Model, types/ 관리)
  - `.claude/skills/supabase-postgres-best-practices/references/schema-primary-keys.md`
  - `.claude/skills/supabase-postgres-best-practices/references/schema-data-types.md`
  - `.claude/skills/supabase-postgres-best-practices/references/schema-constraints.md`
  - `.claude/skills/supabase-postgres-best-practices/references/schema-foreign-key-indexes.md`
  - `.claude/skills/supabase-postgres-best-practices/references/security-rls-basics.md`
  - `.claude/skills/supabase-postgres-best-practices/references/security-rls-performance.md`
  - `.claude/skills/supabase-postgres-best-practices/references/schema-lowercase-identifiers.md`
- **구현 대상**:
  - Supabase migration: `projects`, `upvotes`, `comments`, `project_screenshots` 테이블
  - RLS 정책: 목록/상세 조회는 누구나, CUD는 본인만
  - Storage bucket `screenshots` (public) + 업로드 RLS
  - `supabase/config.toml`에 `[storage.buckets.screenshots]` 로컬 설정 추가
  - migration SQL에도 `insert into storage.buckets` 포함 (프로덕션 커버)
  - `bun run db:types`로 `types/database.ts` 갱신
- **수용 기준**:
  - [ ] migration 적용 후 `projects`, `upvotes`, `comments`, `project_screenshots` 테이블 존재
  - [ ] 비인증 사용자가 projects SELECT 가능
  - [ ] 인증 사용자만 INSERT/UPDATE/DELETE 가능 (본인 row만)
  - [ ] `screenshots` bucket이 public으로 생성됨 (config.toml + migration 양쪽)
- **커밋**: `feat: add database schema for dashboard`

---

### Task 1: Spec 테스트 생성

- **시나리오**: DASH-001 ~ DASH-023
- **참조 규칙**: `CLAUDE.md` (spec 테스트 작성 규칙), `artifacts/spec.yaml`
- **구현 대상**:
  - `__tests__/dashboard.spec.test.tsx` — spec.yaml의 모든 시나리오를 수용 기준 테스트로 변환
- **수용 기준**:
  - [ ] DASH-001 ~ DASH-023 각 시나리오별 최소 1개 테스트 케이스
  - [ ] 모든 테스트가 Red 상태 (구현 전이므로 실패)
  - [ ] `getByRole`, `getByLabelText` 등 구현 비종속 선택자 사용
  - [ ] 정렬 UI는 shadcn Tabs 기반 — `getByRole('tab')` 선택자 사용
- **커밋**: `test: add spec tests for dashboard (DASH-001 ~ DASH-023)`

---

### Task 2: shadcn 컴포넌트 설치

- **시나리오**: 전체 (선행 작업 — UI 컴포넌트가 있어야 frontend task 진행 가능)
- **참조 규칙**: `.claude/skills/shadcn/rules/composition.md`, `.claude/skills/shadcn/rules/styling.md`
- **구현 대상**:
  - `bunx shadcn@latest add tabs avatar breadcrumb carousel`
  - `bunx --bun shadcn@latest add @supabase/dropzone-nextjs`
- **수용 기준**:
  - [ ] `components/ui/tabs.tsx`, `components/ui/avatar.tsx`, `components/ui/breadcrumb.tsx`, `components/ui/carousel.tsx` 파일 존재
  - [ ] Supabase Dropzone 컴포넌트 파일 존재
- **커밋**: `chore: add shadcn tabs, avatar, breadcrumb components`

---

### Task 3: 프로젝트 서비스 레이어

- **시나리오**: DASH-001 ~ DASH-012, DASH-022
- **참조 규칙**:
  - `CLAUDE.md` (Layer Model — services/)
  - `.claude/skills/vercel-react-best-practices/rules/async-parallel.md`
  - `.claude/skills/supabase-postgres-best-practices/references/data-n-plus-one.md`
  - `.claude/skills/supabase-postgres-best-practices/references/data-pagination.md`
  - `.claude/skills/supabase-postgres-best-practices/references/query-missing-indexes.md`
- **구현 대상**:
  - `services/projects.ts` — CRUD, 정렬 조회, 내 프로젝트 조회
  - `services/upvotes.ts` — 업보트 토글, 카운트 조회
  - `services/comments.ts` — 댓글 CRUD
  - `services/screenshots.ts` — Storage 업로드/삭제, URL 생성
  - 단위 테스트: `__tests__/services/projects.test.ts` 등
- **수용 기준**:
  - [ ] `getProjects({ sortBy })` → 정렬된 프로젝트 배열 반환
  - [ ] `getProjectById(id)` → 프로젝트 + 스크린샷 + 업보트 수 + 댓글 수 반환
  - [ ] `createProject(data)` → 프로젝트 생성
  - [ ] `updateProject(id, data)` → 본인 프로젝트만 수정
  - [ ] `deleteProject(id)` → 본인 프로젝트만 삭제 (cascade)
  - [ ] `toggleUpvote(projectId)` → 업보트 추가/취소
  - [ ] `getMyProjects(userId)` → 본인 프로젝트만 반환
- **커밋**: `feat: add service layer for projects, upvotes, comments`

---

### Task 4: Server Actions

- **시나리오**: DASH-006 ~ DASH-011, DASH-013 ~ DASH-014, DASH-017, DASH-020
- **참조 규칙**:
  - `CLAUDE.md` (Layer Model — app/)
  - `.claude/skills/vercel-react-best-practices/rules/server-auth-actions.md`
  - `.claude/skills/supabase-postgres-best-practices/references/security-privileges.md`
  - `.claude/skills/supabase-postgres-best-practices/references/data-upsert.md`
- **구현 대상**:
  - `app/actions/projects.ts` — createProject, updateProject, deleteProject
  - `app/actions/upvotes.ts` — toggleUpvote
  - `app/actions/comments.ts` — createComment, deleteComment
  - `app/actions/screenshots.ts` — uploadScreenshot, deleteScreenshot
- **수용 기준**:
  - [ ] `createProjectAction({ title: "테스트" })` → projects 테이블에 row 삽입 후 `/` revalidate
  - [ ] `createProjectAction({ title: "" })` → 에러 반환, DB 변경 없음
  - [ ] `toggleUpvoteAction(projectId)` → upvotes 테이블에 upsert/delete
  - [ ] 비인증 상태에서 action 호출 → redirect to 로그인
  - [ ] 성공 시 revalidatePath로 캐시 무효화
- **커밋**: `feat: add server actions for project CRUD, upvote, comments`

---

### Task 5: 메인 페이지 (프로젝트 목록)

- **시나리오**: DASH-001, DASH-002, DASH-003, DASH-004, DASH-008
- **참조 규칙**: `.claude/skills/shadcn/rules/composition.md`, `.claude/skills/shadcn/rules/icons.md`, `.claude/skills/vercel-react-best-practices/rules/server-parallel-fetching.md`, `web-design-guidelines`
- **구현 대상**:
  - `app/layout.tsx` 수정 — 공통 헤더 배치
  - `components/header.tsx` — 로고, "프로젝트 등록" 버튼, Avatar + DropdownMenu (마이페이지/로그아웃)
  - `app/page.tsx` — 서버 컴포넌트, 프로젝트 목록 fetch
  - `components/project-card.tsx` — ProjectCard (카드 UI, 업보트 수는 표시 전용 — 클릭 불가)
  - `components/sort-tabs.tsx` — shadcn Tabs로 정렬 (최신순/업보트순/댓글 많은 순)
  - `components/project-list.tsx` — 카드 목록 + 빈 상태 (rocket 아이콘 + "등록된 프로젝트가 없습니다" + 등록 유도 버튼)
- **아이콘**: `plus` (등록 버튼), `chevron-up` (업보트 수 표시), `message-square` (댓글 수), `rocket` (빈 상태)
- **수용 기준**:
  - [ ] 프로젝트 3개 → 카드 3개 표시 (제목, 설명, 썸네일, 업보트 수)
  - [ ] 프로젝트 0개 → "등록된 프로젝트가 없습니다" 안내 + "프로젝트 등록하기" 유도 버튼
  - [ ] 정렬 탭 클릭 → URL searchParams 변경 → 재정렬
  - [ ] "프로젝트 등록" 버튼 → 비로그인 시 로그인 페이지 이동
  - [ ] 헤더 아바타 클릭 → DropdownMenu에 "마이페이지", "로그아웃" 표시
- **커밋**: `feat: add main page with project list and sort tabs`

---

### Task 6: 프로젝트 상세 페이지

- **시나리오**: DASH-005, DASH-010, DASH-012, DASH-013, DASH-014, DASH-015, DASH-016
- **참조 규칙**: `.claude/skills/shadcn/rules/composition.md`, `.claude/skills/vercel-react-best-practices/rules/async-suspense-boundaries.md`, `web-design-guidelines`
- **구현 대상**:
  - `app/projects/[id]/page.tsx` — 서버 컴포넌트, 상세 fetch, Breadcrumb 포함
  - 스크린샷 표시: shadcn Carousel 활용 (`setApi`로 썸네일 인디케이터 연동)
  - `components/upvote-button.tsx` — 업보트 토글 버튼 (`chevron-up` 아이콘)
- **아이콘**: `chevron-up` (업보트), `external-link` (데모 URL), `trash-2` (댓글 삭제)
- **수용 기준**:
  - [ ] 카드 클릭 → 상세 페이지에 제목, 설명, 스크린샷, 데모 URL 표시
  - [ ] 업보트 클릭 → 카운트 증가/감소
  - [ ] 본인 프로젝트 → 업보트 버튼 비활성화
  - [ ] 비로그인 → 업보트 클릭 시 로그인 이동
  - [ ] 타인 프로젝트 → 수정/삭제 버튼 미표시
- **커밋**: `feat: add project detail page with upvote`

---

### Task 7: 댓글 기능

- **시나리오**: DASH-017, DASH-018, DASH-019, DASH-020, DASH-021
- **참조 규칙**: `.claude/skills/shadcn/rules/forms.md`, `web-design-guidelines`
- **구현 대상**:
  - `components/comment-list.tsx` — 댓글 목록 + 입력 폼
  - `components/comment-item.tsx` — 개별 댓글 (삭제 버튼 조건부 표시)
- **수용 기준**:
  - [ ] 댓글 "정말 멋진 프로젝트네요!" 입력 → 목록에 표시 + 작성자 이름
  - [ ] 빈 댓글 제출 → 추가되지 않음
  - [ ] 비로그인 → 댓글 입력란 클릭 시 로그인 이동
  - [ ] 본인 댓글 → 삭제 버튼 표시, 클릭 시 삭제
  - [ ] 타인 댓글 → 삭제 버튼 미표시
- **커밋**: `feat: add comment list and comment form`

---

### Task 8: 프로젝트 등록/수정 폼

- **시나리오**: DASH-006, DASH-007, DASH-009
- **참조 규칙**: `.claude/skills/shadcn/rules/forms.md`, `.claude/skills/shadcn/rules/styling.md`, `web-design-guidelines`
- **구현 대상**:
  - `app/projects/new/page.tsx` — 등록 페이지 (Breadcrumb 포함)
  - `app/projects/[id]/edit/page.tsx` — 수정 페이지 (Breadcrumb 포함)
  - `components/project-form.tsx` — 등록/수정 공용 폼 (Supabase Dropzone 활용)
    - `useSupabaseUpload({ bucketName: 'screenshots', path, maxFiles: 5, allowedMimeTypes: ['image/png', 'image/jpeg'] })`
- **수용 기준**:
  - [ ] 제목/설명/데모URL/스크린샷 입력 후 등록 → 목록에 표시
  - [ ] 제목 비어있으면 "제목을 입력해주세요" 오류
  - [ ] 수정 페이지 → 기존 데이터 프리필
  - [ ] 스크린샷 최대 5장, 업로드 미리보기, X 버튼으로 제거
  - [ ] 수정 폼에서 잔여 업로드 가능 수 안내 표시 (예: "2장 더 가능")
- **커밋**: `feat: add project create/edit form with screenshot upload`

---

### Task 9: 프로젝트 삭제

- **시나리오**: DASH-011, DASH-012
- **참조 규칙**: `.claude/skills/shadcn/rules/composition.md`
- **구현 대상**:
  - `components/delete-project-dialog.tsx` — AlertDialog로 삭제 확인
- **수용 기준**:
  - [ ] 삭제 버튼 → 확인 모달 → "삭제" 클릭 → 목록에서 제거
  - [ ] 타인 프로젝트 → 삭제 버튼 미표시
- **커밋**: `feat: add project delete with confirmation dialog`

---

### Task 10: 마이페이지

- **시나리오**: DASH-022, DASH-023
- **참조 규칙**: `.claude/skills/vercel-react-best-practices/rules/server-auth-actions.md`, `web-design-guidelines`
- **구현 대상**:
  - `app/my/page.tsx` — 내 프로젝트 목록 (서버 컴포넌트)
  - 기존 ProjectCard 재사용 + 수정/삭제 버튼 표시
- **수용 기준**:
  - [ ] 로그인 사용자 → 본인 프로젝트만 표시, 수정/삭제 버튼 표시
  - [ ] 비로그인 → 로그인 페이지로 리다이렉트
- **커밋**: `feat: add my projects page`

---

## 미결정 사항

- 없음
