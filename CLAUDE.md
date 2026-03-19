## 패키지 매니저 bun

### 테스트 실행: 
- `bun run test`

## 개발 워크플로우

### 불변 계약
- `artifacts/spec.yaml`이 전체 앱의 단일 불변 계약이다
- spec.yaml의 시나리오에서 spec 테스트(`*.spec.test.tsx`)를 파생한다
- 구현이 spec.yaml과 맞지 않으면, 구현을 수정한다

### TDD
1. spec.yaml 기반으로 spec 테스트(*.spec.test.tsx) 생성 (Red)
2. 구현 테스트(*.test.tsx)로 순수 로직 단위 테스트 작성 (Red)
3. 테스트를 통과하는 최소 코드 구현 (Green)
4. 양쪽 테스트 통과를 유지하며 리팩터링

### 테스트 파일 컨벤션

| 파일 패턴 | 용도 |
|---|---|
| `*.spec.test.tsx` | 수용 기준 테스트 (spec.yaml에서 파생) |
| `*.test.tsx` | 구현 테스트 (단위/통합) |

### spec 테스트 작성 규칙
- spec 테스트(`*.spec.test.tsx`)는 생성 task 이후 수정 금지. 테스트가 실패하면 구현을 수정한다
- 요소 선택은 `getByRole`, `getByLabelText` 등 구현 구조에 의존하지 않는 안정적 패턴을 사용한다
- wireframe의 컴포넌트 타입(Select, Switch, Progress 등)에 맞는 인터랙션 패턴으로 작성한다

### 커밋 규칙
- 기능 단위로 커밋, 여러 기능을 섞지 않는다
- Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`

### 작업 규칙
- 모든 작업에 수용 기준(Acceptance Criteria)을 포함한다:
  1. 구현 검증을 위한 구체적 테스트/명령을 정의한다
  2. 구체적 입력과 기대 출력을 명시한다
  3. 구현 후 모든 수용 기준을 실행하고 통과를 확인한다

## Layer Model

### 디렉토리 구조와 의존성 방향

types/ → lib/ → services/ → app/ → components/
(1)     (3)     (4)          (5)     (6)

| 레이어 | 역할 | 허용 의존 |
|---|---|---|
| `types/` | 순수 타입, 도메인 DTO | 없음 |
| `lib/` | 인프라 연결 (Supabase client, middleware, utils) | types/ |
| `services/` | 비즈니스 로직, 쿼리 구성 | types/, lib/ |
| `app/` | 라우트, 서버 컴포넌트, HTTP 번역 | types/, lib/, services/, components/ |
| `components/` | 클라이언트 UI | types/, lib/supabase/client (auth 예외) |

### 금지 의존성
- `components/`에서 `services/` 직접 import 금지
- `lib/`에서 `services/` import 금지
- `types/`에서 다른 레이어 import 금지
- `lib/`에 비즈니스 로직 배치 금지

### 타입 관리
- `types/database.ts`: `bun run db:types`로만 생성 (수동 수정 금지)
- `types/*.ts`: 도메인 DTO, 공유 인터페이스

### 테스트 디렉토리 매핑
- `__tests__/services/` → services/ 테스트
- `__tests__/lib/` → lib/ 테스트
