---
name: executing-plan
description: plan.md의 task들을 Sprint Agent Team으로 병렬 실행한다. Backend/Frontend Developer, Visual QA, Code Reviewer를 오케스트레이션한다. "/executing-plan", "실행", "스프린트", "구현 실행" 등으로 실행합니다.
argument-hint: "feature 이름"
---

# Sprint 실행

## Sprint 팀 구성

```
Team Lead (메인 세션) — 오케스트레이션, task 배분, 머지 관리
├── Backend Developer (1) — Supabase 스키마, RLS, Server Action, AI 라우트
├── Frontend Developer (2) — React 컴포넌트, 페이지, 클라이언트 로직
├── Visual QA (1) — 섹션 단위 wireframe 구조 비교
└── Code Reviewer (1) — task 완료 시마다 코드 리뷰
```

## Step 1: 전제 조건 확인

$ARGUMENTS에서 feature명을 추출한다.

다음 파일이 모두 존재하는지 확인한다:
- `artifacts/spec.yaml` — 없으면 "먼저 `/writing-spec <feature>`를 실행하세요." 출력 후 종료
- `artifacts/<feature>/wireframe.html` — 없으면 "먼저 `/sketching-wireframe <feature>`를 실행하세요." 출력 후 종료
- `artifacts/<feature>/plan.md` — 없으면 "먼저 `/writing-plan <feature>`를 실행하세요." 출력 후 종료

## Step 2: plan.md 분석

`artifacts/<feature>/plan.md`를 읽고 task를 분석한다:

1. **역할 분류**: 각 task를 backend / frontend로 분류한다
   - Supabase 스키마, RLS, Server Action, API Route, AI 라우트 → backend
   - React 컴포넌트, 페이지, 클라이언트 로직, UI → frontend
   - spec 테스트 생성 → Team Lead가 직접 수행
2. **섹션 그룹핑**: wireframe 기반으로 task를 섹션(화면/영역) 단위로 그룹핑한다 (Visual QA 검증 단위)
3. **의존성 식별**: frontend → backend 의존성을 식별한다
   - 스키마/API에 의존하는 frontend task는 해당 backend task 완료 후 시작
   - 스키마/API에 의존하지 않는 frontend task (순수 UI)는 즉시 시작 가능

## Step 3: 팀 생성

TeamCreate로 `sprint-<feature>` 팀을 생성한다.

## Step 4: Task 등록

plan.md의 모든 task를 TaskCreate로 등록한다.
각 task에 다음 정보를 포함한다:
- task 제목
- 역할 (backend / frontend)
- 의존하는 task (있으면)
- 해당 섹션 (Visual QA 그룹)

## Step 5: spec 테스트 생성

plan.md에 spec 테스트 생성 task가 있으면, Team Lead가 직접 실행한다.
- `artifacts/spec.yaml`에서 해당 feature의 시나리오를 읽는다
- spec 테스트(`*.spec.test.tsx`)를 생성한다
- 커밋한다

## Step 6: Backend Developer 스폰

backend task가 있으면 Backend Developer agent를 스폰한다.

스폰 시 프롬프트에 다음을 포함한다:
- 팀 이름: `sprint-<feature>`
- 배정된 backend task 목록 (task ID 포함)
- `artifacts/spec.yaml` 경로
- `artifacts/<feature>/plan.md` 경로
- 참조할 규칙 파일 경로 (plan.md의 각 task에 명시된 참조 규칙)

## Step 7: Frontend Developer 스폰

frontend task의 의존성 상태에 따라 Frontend Developer agent를 스폰한다:

- **backend 의존성이 없는 frontend task가 있으면**: backend 완료를 기다리지 않고 즉시 스폰
- **backend 의존성이 있는 frontend task만 있으면**: 해당 backend task 완료 후 스폰

Frontend Developer는 최대 2명까지 스폰한다 (task 수에 따라 1~2명).

스폰 시 프롬프트에 다음을 포함한다:
- 팀 이름: `sprint-<feature>`
- 배정된 frontend task 목록 (task ID 포함)
- `artifacts/spec.yaml` 경로
- `artifacts/<feature>/wireframe.html` 경로
- `artifacts/<feature>/plan.md` 경로
- 참조할 규칙 파일 경로

## Step 8: 스프린트 관리 루프

Team Lead는 다음 이벤트에 반응한다:

### task 완료 시 → Code Reviewer 스폰
- builder가 task 완료를 보고하면, Code Reviewer agent를 비동기로 스폰한다
- builder는 다음 task를 바로 진행한다 (리뷰 대기하지 않음)
- Code Reviewer 프롬프트에 커밋 hash와 task 정보를 포함한다

### 섹션 완료 시 → Visual QA 스폰
- 한 섹션의 모든 task가 완료되면, Visual QA agent를 스폰한다
- Visual QA 프롬프트에 wireframe 경로와 검증 대상 섹션 정보를 포함한다

### Code Reviewer 피드백 처리
- APPROVE → 기록만 하고 진행
- REQUEST_CHANGES → 피드백 내용을 해당 builder에게 SendMessage로 전달

### Visual QA 불일치 처리
- PASS → 기록만 하고 진행
- FAIL → 불일치 항목으로 fix task를 TaskCreate하고 해당 builder에게 할당

### 해결 불가 상황
- builder가 해결 불가를 보고하면, 사용자에게 상황을 보고하고 판단을 요청한다
- spec 테스트가 잘못되었다는 보고가 오면, 사용자에게 확인 후 판단한다

## Step 9: 완료 및 정리

모든 task가 completed 상태가 되면:

1. `bun run test`로 전체 테스트를 실행한다
2. 테스트 결과를 사용자에게 보고한다
3. 실패한 테스트가 있으면 해당 builder를 스폰하여 수정한다
4. 모든 테스트가 통과하면 TeamDelete로 팀을 정리한다
5. 스프린트 요약을 출력한다:
   - 완료된 task 수
   - 생성된 커밋 수
   - Code Review 이슈 요약
   - Visual QA 결과 요약
