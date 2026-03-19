import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  })),
}))

import { getComments, createComment, deleteComment } from '@/services/comments'

describe('getComments', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns comments with author info', async () => {
    const rows = [
      {
        id: 1, project_id: 10, user_id: 'u1', content: 'Hello!', created_at: '2026-01-01', updated_at: '2026-01-01',
        profiles: { full_name: 'Alice', avatar_url: null },
      },
    ]
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }) }),
    })
    const result = await getComments(10)
    expect(result).toHaveLength(1)
    expect(result[0].author_name).toBe('Alice')
    expect(result[0].content).toBe('Hello!')
  })

  it('returns empty array when no comments', async () => {
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: null, error: null }) }) }),
    })
    const result = await getComments(10)
    expect(result).toEqual([])
  })
})

describe('createComment', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws when unauthenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(createComment(1, 'text')).rejects.toThrow('Unauthenticated')
  })

  it('inserts and returns comment', async () => {
    const created = { id: 1, project_id: 1, user_id: 'u1', content: 'Great!', created_at: '2026-01-01', updated_at: '2026-01-01' }
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: created, error: null }) }) }),
    })
    const result = await createComment(1, 'Great!')
    expect(result).toEqual(created)
  })
})

describe('deleteComment', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws when unauthenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(deleteComment(1)).rejects.toThrow('Unauthenticated')
  })

  it('returns true on successful delete', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
    })
    const result = await deleteComment(1)
    expect(result).toBe(true)
  })

  it('returns false on error', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockFrom.mockReturnValue({
      delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: { message: 'not allowed' } }) }) }),
    })
    const result = await deleteComment(999)
    expect(result).toBe(false)
  })
})
