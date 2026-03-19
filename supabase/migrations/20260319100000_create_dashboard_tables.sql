-- dashboard 테이블 생성
-- projects, upvotes, comments, project_screenshots

-- ============================================================
-- projects 테이블
-- ============================================================
create table public.projects (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  description text,
  demo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- profiles FK (author join 용)
alter table public.projects
  add constraint projects_user_id_profiles_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

-- FK 인덱스 (CASCADE 및 JOIN 성능)
create index projects_user_id_idx on public.projects (user_id);
-- 최신순 정렬 인덱스
create index projects_created_at_idx on public.projects (created_at desc);

-- RLS
alter table public.projects enable row level security;

-- 누구나 조회 가능
create policy "projects_select_policy"
  on public.projects for select
  using (true);

-- 인증 사용자만 등록
create policy "projects_insert_policy"
  on public.projects for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 본인만 수정
create policy "projects_update_policy"
  on public.projects for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 본인만 삭제
create policy "projects_delete_policy"
  on public.projects for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- project_screenshots 테이블
-- ============================================================
create table public.project_screenshots (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  storage_path text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- FK 인덱스
create index project_screenshots_project_id_idx on public.project_screenshots (project_id);

-- RLS
alter table public.project_screenshots enable row level security;

-- 누구나 조회 가능
create policy "project_screenshots_select_policy"
  on public.project_screenshots for select
  using (true);

-- 인증 사용자만 등록 (프로젝트 소유자만)
create policy "project_screenshots_insert_policy"
  on public.project_screenshots for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects
      where id = project_id and user_id = (select auth.uid())
    )
  );

-- 프로젝트 소유자만 삭제
create policy "project_screenshots_delete_policy"
  on public.project_screenshots for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects
      where id = project_id and user_id = (select auth.uid())
    )
  );

-- ============================================================
-- upvotes 테이블
-- ============================================================
create table public.upvotes (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  constraint upvotes_project_user_unique unique (project_id, user_id)
);

-- FK 인덱스
create index upvotes_project_id_idx on public.upvotes (project_id);
create index upvotes_user_id_idx on public.upvotes (user_id);

-- RLS
alter table public.upvotes enable row level security;

-- 누구나 조회 가능
create policy "upvotes_select_policy"
  on public.upvotes for select
  using (true);

-- 인증 사용자만 업보트 (본인 프로젝트 DB 레벨 차단)
create policy "upvotes_insert_policy"
  on public.upvotes for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and not exists (
      select 1 from public.projects
      where id = project_id and user_id = (select auth.uid())
    )
  );

-- 본인만 업보트 취소
create policy "upvotes_delete_policy"
  on public.upvotes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- comments 테이블
-- ============================================================
create table public.comments (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- profiles FK (author join 용)
alter table public.comments
  add constraint comments_user_id_profiles_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

-- FK 인덱스
create index comments_project_id_idx on public.comments (project_id);
create index comments_user_id_idx on public.comments (user_id);

-- RLS
alter table public.comments enable row level security;

-- 누구나 조회 가능
create policy "comments_select_policy"
  on public.comments for select
  using (true);

-- 인증 사용자만 작성
create policy "comments_insert_policy"
  on public.comments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 본인만 수정
create policy "comments_update_policy"
  on public.comments for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 본인만 삭제
create policy "comments_delete_policy"
  on public.comments for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- Storage: screenshots bucket 생성 (프로덕션 커버)
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'screenshots',
  'screenshots',
  true,
  52428800, -- 50MiB
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- Storage RLS: 누구나 다운로드 가능 (public bucket)
create policy "screenshots_objects_select_policy"
  on storage.objects for select
  using (bucket_id = 'screenshots');

-- 인증 사용자만 업로드 (경로 첫 번째 폴더 = user_id 강제)
create policy "screenshots_objects_insert_policy"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'screenshots'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 본인이 업로드한 파일만 삭제
create policy "screenshots_objects_delete_policy"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'screenshots'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );
