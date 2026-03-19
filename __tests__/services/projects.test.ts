import { vi, describe, it, expect, beforeEach } from 'vitest'

// ---- Supabase mock setup ----
const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  })),
}))

import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getMyProjects,
} from '@/services/projects'

// Helper: creates a chainable Supabase query builder mock
function makeQueryBuilder(resolvedValue: unknown) {
  const builder: Record<string, unknown> = {}
  const methods = [
    'select', 'insert', 'update', 'delete',
    'eq', 'order', 'single', 'maybeSingle',
  ]
  for (const m of methods) {
    builder[m] = (..._args: unknown[]) => builder
  }
  // Terminal methods return the resolved value
  builder['single'] = () => Promise.resolve(resolvedValue)
  builder['maybeSingle'] = () => Promise.resolve(resolvedValue)
  // Allow chaining back to builder for non-terminal calls
  for (const m of ['select', 'insert', 'update', 'delete', 'eq', 'order']) {
    builder[m] = (..._args: unknown[]) => builder
  }
  return builder
}

describe('getProjects', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns empty array when no data', async () => {
    mockFrom.mockReturnValue({
      select: () => ({ order: () => Promise.resolve({ data: null, error: null }) }),
    })
    const result = await getProjects()
    expect(result).toEqual([])
  })

  it('returns projects sorted by latest (default)', async () => {
    const rows = [
      { id: 1, title: 'A', upvote_count: [{ count: 2 }], comment_count: [{ count: 1 }], screenshots: [], user_id: 'u1', description: null, demo_url: null, created_at: '2026-01-03', updated_at: '2026-01-03' },
      { id: 2, title: 'B', upvote_count: [{ count: 5 }], comment_count: [{ count: 3 }], screenshots: [], user_id: 'u2', description: null, demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-01' },
    ]
    mockFrom.mockReturnValue({
      select: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }),
    })
    const result = await getProjects({ sortBy: 'latest' })
    expect(result[0].title).toBe('A')
    expect(result[1].title).toBe('B')
  })

  it('returns projects sorted by upvotes', async () => {
    const rows = [
      { id: 1, title: 'A', upvote_count: [{ count: 2 }], comment_count: [{ count: 1 }], screenshots: [], user_id: 'u1', description: null, demo_url: null, created_at: '2026-01-03', updated_at: '2026-01-03' },
      { id: 2, title: 'B', upvote_count: [{ count: 5 }], comment_count: [{ count: 3 }], screenshots: [], user_id: 'u2', description: null, demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-01' },
      { id: 3, title: 'C', upvote_count: [{ count: 1 }], comment_count: [{ count: 0 }], screenshots: [], user_id: 'u3', description: null, demo_url: null, created_at: '2026-01-02', updated_at: '2026-01-02' },
    ]
    mockFrom.mockReturnValue({
      select: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }),
    })
    const result = await getProjects({ sortBy: 'upvotes' })
    expect(result.map((p) => p.title)).toEqual(['B', 'A', 'C'])
  })

  it('returns projects sorted by comment count', async () => {
    const rows = [
      { id: 1, title: 'A', upvote_count: [{ count: 0 }], comment_count: [{ count: 1 }], screenshots: [], user_id: 'u1', description: null, demo_url: null, created_at: '2026-01-03', updated_at: '2026-01-03' },
      { id: 2, title: 'B', upvote_count: [{ count: 0 }], comment_count: [{ count: 3 }], screenshots: [], user_id: 'u2', description: null, demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-01' },
      { id: 3, title: 'C', upvote_count: [{ count: 0 }], comment_count: [{ count: 0 }], screenshots: [], user_id: 'u3', description: null, demo_url: null, created_at: '2026-01-02', updated_at: '2026-01-02' },
    ]
    mockFrom.mockReturnValue({
      select: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }),
    })
    const result = await getProjects({ sortBy: 'comments' })
    expect(result.map((p) => p.title)).toEqual(['B', 'A', 'C'])
  })
})

describe('getProjectById', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns null when project not found', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: { code: 'PGRST116' } }) }) }),
    })
    const result = await getProjectById(999)
    expect(result).toBeNull()
  })

  it('returns project with meta when found (unauthenticated)', async () => {
    const row = {
      id: 1, title: 'Test', user_id: 'u1', description: 'desc', demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-01',
      upvote_count: [{ count: 3 }], comment_count: [{ count: 2 }], screenshots: [],
    }
    mockGetUser.mockResolvedValue({ data: { user: null } })
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: row, error: null }) }) }),
    })
    const result = await getProjectById(1)
    expect(result).not.toBeNull()
    expect(result?.upvote_count).toBe(3)
    expect(result?.comment_count).toBe(2)
    expect(result?.is_upvoted).toBe(false)
  })
})

describe('createProject', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws when unauthenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(createProject({ title: 'T', description: null, demo_url: null })).rejects.toThrow('Unauthenticated')
  })

  it('inserts and returns project', async () => {
    const created = { id: 1, title: 'T', user_id: 'u1', description: null, demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-01' }
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: created, error: null }) }) }),
    })
    const result = await createProject({ title: 'T', description: null, demo_url: null })
    expect(result).toEqual(created)
  })
})

describe('updateProject', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws when unauthenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(updateProject(1, { title: 'New' })).rejects.toThrow('Unauthenticated')
  })

  it('returns null when project not found or not owner', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      update: () => ({ eq: () => ({ eq: () => ({ select: () => ({ single: () => Promise.resolve({ data: null, error: { code: 'PGRST116' } }) }) }) }) }),
    })
    const result = await updateProject(999, { title: 'X' })
    expect(result).toBeNull()
  })

  it('updates and returns project for owner', async () => {
    const updated = { id: 1, title: 'New', user_id: 'u1', description: null, demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-02' }
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      update: () => ({ eq: () => ({ eq: () => ({ select: () => ({ single: () => Promise.resolve({ data: updated, error: null }) }) }) }) }),
    })
    const result = await updateProject(1, { title: 'New' })
    expect(result?.title).toBe('New')
  })
})

describe('deleteProject', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws when unauthenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(deleteProject(1)).rejects.toThrow('Unauthenticated')
  })

  it('returns true on success', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
    })
    const result = await deleteProject(1)
    expect(result).toBe(true)
  })
})

describe('getMyProjects', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns only the user projects', async () => {
    const rows = [
      { id: 1, title: 'Mine', upvote_count: [{ count: 0 }], comment_count: [{ count: 0 }], screenshots: [], user_id: 'u1', description: null, demo_url: null, created_at: '2026-01-01', updated_at: '2026-01-01' },
    ]
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }) }),
    })
    const result = await getMyProjects('u1')
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('Mine')
  })
})
