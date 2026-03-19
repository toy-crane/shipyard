# Harness Engineering Template

Next.js 16 + React 19 프로젝트 템플릿

## 기술 스택

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS 4, shadcn/ui, Radix UI, Base UI
- **Icons**: Lucide React
- **Backend/Auth**: Supabase (Auth, Database)
- **Testing**: Vitest, Testing Library
- **Lint**: ESLint
- **Package Manager**: Bun

## 시작하기

```bash
bun install
bun dev
```

[http://localhost:3000](http://localhost:3000)에서 결과를 확인할 수 있습니다.

## Supabase 로컬 개발

### 사전 요구사항

- Docker가 실행 중이어야 합니다

### 셋업

```bash
supabase start          # 로컬 Supabase 서비스 시작
```

`.env.local.example`을 참조하여 `.env.local` 파일을 생성합니다:

```bash
cp .env.local.example .env.local
```

`supabase start` 출력값에서 API URL과 Publishable Key를 `.env.local`에 설정합니다.

### OAuth 프로바이더 설정

#### GitHub

1. [github.com/settings/developers](https://github.com/settings/developers) → **OAuth Apps** → **New OAuth App**
2. 입력값:
   - **Application name**: 자유
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://127.0.0.1:54321/auth/v1/callback`
3. **Register application** → Client ID 복사
4. **Generate a new client secret** → Secret 복사

#### Google

1. [console.cloud.google.com](https://console.cloud.google.com) → 프로젝트 선택 (또는 생성)
2. **API 및 서비스** → **OAuth 동의 화면** 설정 (User Type: 외부)
3. **API 및 서비스** → **사용자 인증 정보** → **사용자 인증 정보 만들기** → **OAuth 클라이언트 ID**
4. 입력값:
   - **애플리케이션 유형**: 웹 애플리케이션
   - **승인된 JavaScript 원본**: `http://localhost:3000`, `http://127.0.0.1:3000`
   - **승인된 리디렉션 URI**: `http://127.0.0.1:54321/auth/v1/callback`
5. **만들기** → Client ID, Client Secret 복사

#### 환경변수 적용

`supabase/.env` 파일을 생성하고 복사한 값을 입력합니다:

```
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

그리고 Supabase를 재시작합니다:

```bash
supabase stop
supabase start
```

## Supabase Cloud 배포

### 1. 프로젝트 생성

[supabase.com/dashboard](https://supabase.com/dashboard)에서 새 프로젝트를 생성합니다.

### 2. 환경변수 설정

배포 플랫폼(Vercel 등)에 환경변수를 추가합니다:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<프로젝트 publishable key>
```

값은 Supabase Dashboard → **Settings** → **API**에서 확인할 수 있습니다.

### 3. OAuth 프로바이더 설정

Supabase Dashboard → **Authentication** → **Providers**에서 GitHub, Google을 각각 활성화하고 Client ID / Client Secret을 입력합니다.

각 OAuth 앱의 **Authorization callback URL**을 프로덕션 값으로 변경합니다:

```
https://<project-ref>.supabase.co/auth/v1/callback
```

### 4. Redirect URL 설정

Supabase Dashboard → **Authentication** → **URL Configuration**에서:

- **Site URL**: `https://your-domain.com`
- **Redirect URLs**: `https://your-domain.com/auth/oauth` 추가

### 5. 데이터베이스 마이그레이션

```bash
supabase link --project-ref <project-ref>
supabase db push
```

### 서비스 종료

```bash
supabase stop           # 로컬 Supabase 서비스 종료
```

## 스크립트

| 명령어 | 설명 |
|---|---|
| `bun dev` | 개발 서버 실행 |
| `bun run build` | 프로덕션 빌드 |
| `bun start` | 프로덕션 서버 실행 |
| `bun run lint` | ESLint 실행 |
| `bun run test` | 테스트 실행 |
| `bun run test:watch` | 테스트 워치 모드 |
| `bun run db:types` | Supabase 타입 자동 생성 |

## Hooks

Claude Code hooks 기반 자동 품질 게이트 (`.claude/settings.json`)

| 단계 | 트리거 | 동작 |
|---|---|---|
| **PostToolUse** | `Write\|Edit` | `lint.sh` — ESLint auto-fix |
| **Stop** | 작업 완료 시 | `test-gate.sh` — 전체 테스트 실행, 실패 시 최대 3회 재시도 후 중단 |

## 테스트 파일 컨벤션

| 파일 패턴 | 용도 |
|---|---|
| `*.spec.test.tsx` | 수용 기준 테스트 (`artifacts/spec.yaml`에서 파생) |
| `*.test.tsx` | 구현 테스트 (단위/통합) |

## Sprint Agent Team

`/executing-plan` 스킬로 plan.md의 태스크를 병렬 실행하는 에이전트 팀 구성 (`.claude/agents/`)

| 에이전트 | 역할 |
|---|---|
| **backend-developer** | Supabase 스키마, RLS, Server Action, AI 라우트 TDD 구현 |
| **frontend-developer** | React 컴포넌트, 페이지, 클라이언트 로직 TDD 구현 |
| **visual-qa** | 구현된 페이지가 wireframe 구조를 반영하는지 브라우저 검증 |
| **code-reviewer** | 완료된 커밋의 코드 품질 검토 |
| **spec-reviewer** | spec.yaml 독립 검토, 누락 시나리오 탐색 |
| **plan-reviewer** | plan.md 독립 검토, spec/wireframe 정합성 검증 |

## Claude Code 워크플로우

이 프로젝트는 `/writing-spec` → `/sketching-wireframe` → `/writing-plan` → `/executing-plan` 순서로 개발합니다.

`artifacts/spec.yaml`이 전체 앱의 **단일 불변 계약**입니다. spec.yaml의 시나리오에서 spec 테스트를 파생하고, 구현이 spec.yaml과 맞지 않으면 구현을 수정합니다.

### 1. Spec (`/writing-spec`)

기능의 요구사항을 구조화합니다. [상황]/[동작] 형식의 시나리오, 성공 기준, 전제 조건을 정의하고 `artifacts/<feature>/spec.md`에 저장합니다. 승인 후 `artifacts/spec.yaml`에 구조화된 시나리오를 추출합니다.

### 2. Wireframe (`/sketching-wireframe`)

spec을 기반으로 HTML 와이어프레임을 생성합니다. Tailwind + 시스템 monospace로 레이아웃과 컴포넌트 구조를 브라우저에서 빠르게 검증하고 `artifacts/<feature>/wireframe.html`에 저장합니다.

### 3. Plan Mode (`/writing-plan`)

spec.yaml과 wireframe을 참조하여 구현 계획을 수립합니다. spec.yaml 기반 spec 테스트(`*.spec.test.tsx`) 생성을 첫 번째 태스크로 배치하고, 각 태스크에 수용 기준을 포함합니다.

### 4. Implementation (`/executing-plan`)

Sprint Agent Team이 plan.md의 태스크를 병렬로 TDD 구현합니다.

1. spec.yaml 기반 spec 테스트 생성 (`*.spec.test.tsx`) — 수용 기준 정의 (Red)
2. 구현 테스트 작성 (`*.test.tsx`) — 단위 로직 검증 (Red)
3. 최소 코드 구현 (Green)
4. 리팩터링

> spec 테스트(`*.spec.test.tsx`)는 생성 이후 수정 금지. 테스트가 실패하면 구현을 수정합니다.
