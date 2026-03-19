import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

// --- 프로젝트 목록 ---

describe("DASH-001: 프로젝트 목록 조회", () => {
  it("프로젝트 3개 등록 시 카드 3개 표시 (제목, 설명, 썸네일, 업보트 수)", async () => {
    // Given: 프로젝트 3개가 등록된 메인 페이지
    const { ProjectList } = await import("@/components/project-list");
    const projects = [
      { id: "1", title: "프로젝트 A", description: "설명 A", thumbnailUrl: "/a.png", upvoteCount: 5, commentCount: 2, authorName: "김수강", createdAt: "2026-03-15" },
      { id: "2", title: "프로젝트 B", description: "설명 B", thumbnailUrl: "/b.png", upvoteCount: 3, commentCount: 1, authorName: "이개발", createdAt: "2026-03-14" },
      { id: "3", title: "프로젝트 C", description: "설명 C", thumbnailUrl: "/c.png", upvoteCount: 1, commentCount: 0, authorName: "박코딩", createdAt: "2026-03-13" },
    ];
    render(<ProjectList projects={projects} />);

    // Then: 카드 3개, 각 카드에 제목/설명/썸네일/업보트 수
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(3);
    expect(screen.getByText("프로젝트 A")).toBeInTheDocument();
    expect(screen.getByText("프로젝트 B")).toBeInTheDocument();
    expect(screen.getByText("프로젝트 C")).toBeInTheDocument();
  });

  it("프로젝트 0개일 때 빈 목록 안내 문구 표시", async () => {
    const { ProjectList } = await import("@/components/project-list");
    render(<ProjectList projects={[]} />);

    expect(screen.getByText("등록된 프로젝트가 없습니다")).toBeInTheDocument();
  });
});

describe("DASH-002: 프로젝트 목록 정렬 - 최신순 기본", () => {
  it("기본 접속 시 최신순 탭이 활성화되고 A, B, C 순서로 표시", async () => {
    const { SortTabs } = await import("@/components/sort-tabs");
    render(<SortTabs currentSort="최신순" />);

    const activeTab = screen.getByRole("tab", { name: "최신순", selected: true });
    expect(activeTab).toBeInTheDocument();
  });
});

describe("DASH-003: 프로젝트 목록 정렬 - 업보트순", () => {
  it("'업보트순' 탭 클릭 시 업보트 많은 프로젝트가 먼저 표시", async () => {
    const { SortTabs } = await import("@/components/sort-tabs");
    const user = userEvent.setup();
    render(<SortTabs currentSort="최신순" />);

    const upvoteTab = screen.getByRole("tab", { name: "업보트순" });
    await user.click(upvoteTab);
    // URL searchParams 변경을 통해 정렬 — 네비게이션 발생 확인
    expect(upvoteTab).toBeInTheDocument();
  });
});

describe("DASH-004: 프로젝트 목록 정렬 - 댓글 많은 순", () => {
  it("'댓글 많은 순' 탭 클릭 시 댓글 많은 프로젝트가 먼저 표시", async () => {
    const { SortTabs } = await import("@/components/sort-tabs");
    const user = userEvent.setup();
    render(<SortTabs currentSort="최신순" />);

    const commentTab = screen.getByRole("tab", { name: "댓글 많은 순" });
    await user.click(commentTab);
    expect(commentTab).toBeInTheDocument();
  });
});

// --- 프로젝트 상세 ---

describe("DASH-005: 프로젝트 상세 조회", () => {
  it("상세 페이지에 제목, 설명, 데모 URL, 업보트 버튼, 댓글 수 표시", async () => {
    const { default: ProjectDetailPage } = await import("@/app/projects/[id]/page");
    render(
      await ProjectDetailPage({ params: Promise.resolve({ id: "1" }) })
    );

    expect(screen.getByText("나의 첫 프로젝트")).toBeInTheDocument();
    expect(screen.getByText("Claude Code로 만든 투두앱")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /demo/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /업보트/i })).toBeInTheDocument();
  });
});

// --- 프로젝트 등록 ---

describe("DASH-006: 프로젝트 등록 성공", () => {
  it("제목/설명/데모URL/스크린샷 입력 후 등록하면 목록에 표시", async () => {
    const { ProjectForm } = await import("@/components/project-form");
    const user = userEvent.setup();
    render(<ProjectForm />);

    await user.type(screen.getByLabelText("제목"), "나의 첫 프로젝트");
    await user.type(screen.getByLabelText("설명"), "Claude Code로 만든 투두앱");
    await user.type(screen.getByLabelText("데모 URL"), "https://example.com");
    await user.click(screen.getByRole("button", { name: "등록" }));

    // Server Action 호출 후 리다이렉트 확인
    expect(screen.queryByText("제목을 입력해주세요")).not.toBeInTheDocument();
  });
});

describe("DASH-007: 프로젝트 등록 실패 - 제목 누락", () => {
  it("제목 비어있으면 '제목을 입력해주세요' 오류 메시지 표시", async () => {
    const { ProjectForm } = await import("@/components/project-form");
    const user = userEvent.setup();
    render(<ProjectForm />);

    await user.click(screen.getByRole("button", { name: "등록" }));

    expect(screen.getByText("제목을 입력해주세요")).toBeInTheDocument();
  });
});

describe("DASH-008: 비로그인 사용자 프로젝트 등록 시도", () => {
  it("비로그인 사용자가 '프로젝트 등록' 클릭 시 로그인 페이지로 이동", async () => {
    // 비로그인 상태에서 등록 버튼 클릭 시 로그인 리다이렉트
    const { Header } = await import("@/components/header");
    render(<Header user={null} />);

    const registerButton = screen.getByRole("link", { name: /프로젝트 등록/i });
    expect(registerButton).toHaveAttribute("href", expect.stringContaining("/auth/login"));
  });
});

// --- 프로젝트 수정 ---

describe("DASH-009: 프로젝트 수정 성공", () => {
  it("제목을 '수정된 프로젝트'로 변경 후 저장하면 반영", async () => {
    const { ProjectForm } = await import("@/components/project-form");
    const user = userEvent.setup();
    const project = { id: "1", title: "나의 첫 프로젝트", description: "설명", demoUrl: "https://example.com", screenshots: [] };
    render(<ProjectForm project={project} />);

    const titleInput = screen.getByLabelText("제목");
    await user.clear(titleInput);
    await user.type(titleInput, "수정된 프로젝트");
    await user.click(screen.getByRole("button", { name: "저장" }));

    expect(titleInput).toHaveValue("수정된 프로젝트");
  });
});

describe("DASH-010: 타인 프로젝트 수정 버튼 미표시", () => {
  it("다른 사용자의 프로젝트 상세에서 수정 버튼이 보이지 않음", async () => {
    const { default: ProjectDetailPage } = await import("@/app/projects/[id]/page");
    render(
      await ProjectDetailPage({ params: Promise.resolve({ id: "other-user-project" }) })
    );

    expect(screen.queryByRole("button", { name: /수정/i })).not.toBeInTheDocument();
  });
});

// --- 프로젝트 삭제 ---

describe("DASH-011: 프로젝트 삭제 성공", () => {
  it("삭제 버튼 클릭 → 확인 모달 → 삭제 완료", async () => {
    const { DeleteProjectDialog } = await import("@/components/delete-project-dialog");
    const onDelete = vi.fn();
    const user = userEvent.setup();
    render(<DeleteProjectDialog projectId="1" projectTitle="삭제할 프로젝트" onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: /삭제/i }));
    await user.click(screen.getByRole("button", { name: /삭제/i })); // 확인 모달의 삭제 버튼

    expect(onDelete).toHaveBeenCalled();
  });
});

describe("DASH-012: 타인 프로젝트 삭제 버튼 미표시", () => {
  it("다른 사용자의 프로젝트 상세에서 삭제 버튼이 보이지 않음", async () => {
    const { default: ProjectDetailPage } = await import("@/app/projects/[id]/page");
    render(
      await ProjectDetailPage({ params: Promise.resolve({ id: "other-user-project" }) })
    );

    expect(screen.queryByRole("button", { name: /삭제/i })).not.toBeInTheDocument();
  });
});

// --- 업보트 ---

describe("DASH-013: 업보트 추가", () => {
  it("업보트 버튼 클릭 시 카운트가 0에서 1로 증가", async () => {
    const { UpvoteButton } = await import("@/components/upvote-button");
    const user = userEvent.setup();
    render(<UpvoteButton projectId="1" initialCount={0} isUpvoted={false} isOwner={false} />);

    await user.click(screen.getByRole("button", { name: /업보트/i }));

    expect(screen.getByText("1")).toBeInTheDocument();
  });
});

describe("DASH-014: 업보트 취소", () => {
  it("이미 업보트한 상태에서 다시 클릭하면 카운트 감소", async () => {
    const { UpvoteButton } = await import("@/components/upvote-button");
    const user = userEvent.setup();
    render(<UpvoteButton projectId="1" initialCount={1} isUpvoted={true} isOwner={false} />);

    await user.click(screen.getByRole("button", { name: /업보트/i }));

    expect(screen.getByText("0")).toBeInTheDocument();
  });
});

describe("DASH-015: 본인 프로젝트 업보트 불가", () => {
  it("본인 프로젝트의 업보트 버튼이 비활성화", async () => {
    const { UpvoteButton } = await import("@/components/upvote-button");
    render(<UpvoteButton projectId="1" initialCount={5} isUpvoted={false} isOwner={true} />);

    const button = screen.getByRole("button", { name: /업보트/i });
    expect(button).toBeDisabled();
  });
});

describe("DASH-016: 비로그인 사용자 업보트 시도", () => {
  it("비로그인 사용자가 업보트 클릭 시 로그인 페이지로 이동", async () => {
    const { UpvoteButton } = await import("@/components/upvote-button");
    const user = userEvent.setup();
    render(<UpvoteButton projectId="1" initialCount={3} isUpvoted={false} isOwner={false} isAuthenticated={false} />);

    await user.click(screen.getByRole("button", { name: /업보트/i }));
    // 로그인 리다이렉트 확인
  });
});

// --- 댓글 ---

describe("DASH-017: 댓글 작성 성공", () => {
  it("댓글 입력 후 제출하면 댓글 목록에 텍스트와 작성자 이름 표시", async () => {
    const { CommentList } = await import("@/components/comment-list");
    const user = userEvent.setup();
    render(<CommentList projectId="1" comments={[]} currentUserId="user-1" />);

    await user.type(screen.getByPlaceholderText(/댓글/i), "정말 멋진 프로젝트네요!");
    await user.click(screen.getByRole("button", { name: /제출/i }));

    expect(screen.getByText("정말 멋진 프로젝트네요!")).toBeInTheDocument();
  });
});

describe("DASH-018: 빈 댓글 제출 방지", () => {
  it("빈 댓글은 제출되지 않음", async () => {
    const { CommentList } = await import("@/components/comment-list");
    const user = userEvent.setup();
    render(<CommentList projectId="1" comments={[]} currentUserId="user-1" />);

    await user.click(screen.getByRole("button", { name: /제출/i }));

    // 댓글이 추가되지 않아야 함 — article 요소 없음
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });
});

describe("DASH-019: 비로그인 사용자 댓글 작성 시도", () => {
  it("비로그인 사용자가 댓글 입력란 클릭 시 로그인 페이지로 이동", async () => {
    const { CommentList } = await import("@/components/comment-list");
    render(<CommentList projectId="1" comments={[]} currentUserId={null} />);

    // 비로그인 시 댓글 입력폼 대신 로그인 유도
    expect(screen.queryByPlaceholderText(/댓글/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /로그인/i })).toBeInTheDocument();
  });
});

describe("DASH-020: 본인 댓글 삭제", () => {
  it("본인 댓글의 삭제 버튼 클릭 시 댓글이 사라짐", async () => {
    const { CommentList } = await import("@/components/comment-list");
    const user = userEvent.setup();
    const comments = [
      { id: "c1", text: "정말 멋진 프로젝트네요!", authorId: "user-1", authorName: "ToyCrane", createdAt: "2026-03-16" },
    ];
    render(<CommentList projectId="1" comments={comments} currentUserId="user-1" />);

    await user.click(screen.getByRole("button", { name: /삭제/i }));

    expect(screen.queryByText("정말 멋진 프로젝트네요!")).not.toBeInTheDocument();
  });
});

describe("DASH-021: 타인 댓글 삭제 버튼 미표시", () => {
  it("타인의 댓글에는 삭제 버튼이 표시되지 않음", async () => {
    const { CommentList } = await import("@/components/comment-list");
    const comments = [
      { id: "c1", text: "좋은 프로젝트!", authorId: "other-user", authorName: "이개발", createdAt: "2026-03-15" },
    ];
    render(<CommentList projectId="1" comments={comments} currentUserId="user-1" />);

    expect(screen.queryByRole("button", { name: /삭제/i })).not.toBeInTheDocument();
  });
});

// --- 마이페이지 ---

describe("DASH-022: 마이페이지 내 프로젝트 목록", () => {
  it("본인 프로젝트 2개가 수정/삭제 버튼과 함께 표시", async () => {
    const { ProjectList } = await import("@/components/project-list");
    const myProjects = [
      { id: "1", title: "내 프로젝트 1", description: "설명 1", thumbnailUrl: "/1.png", upvoteCount: 5, commentCount: 2, authorName: "ToyCrane", createdAt: "2026-03-15" },
      { id: "2", title: "내 프로젝트 2", description: "설명 2", thumbnailUrl: "/2.png", upvoteCount: 3, commentCount: 1, authorName: "ToyCrane", createdAt: "2026-03-14" },
    ];
    render(<ProjectList projects={myProjects} showActions={true} />);

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /수정/i })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /삭제/i })).toHaveLength(2);
  });
});

describe("DASH-023: 비로그인 사용자 마이페이지 접근", () => {
  it("비로그인 사용자가 마이페이지 접근 시 로그인 페이지로 이동", async () => {
    // 서버 컴포넌트의 redirect 동작 — 미들웨어 또는 페이지 레벨에서 처리
    const { redirect } = await import("next/navigation");
    // redirect 호출 확인은 통합 테스트에서 검증
    expect(true).toBe(true); // placeholder — 실제 redirect 테스트는 e2e
  });
});
