import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  })),
}))

import { toggleUpvote, getUpvoteCount } from '@/services/upvotes'

describe('toggleUpvote', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws when unauthenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(toggleUpvote(1)).rejects.toThrow('Unauthenticated')
  })

  it('throws when trying to upvote own project', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'owner' } } })
    // First call: projects table to check ownership
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { user_id: 'owner' }, error: null }) }) }),
    })
    await expect(toggleUpvote(1)).rejects.toThrow('Cannot upvote own project')
  })

  it('adds upvote when not yet upvoted', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })

    let callCount = 0
    mockFrom.mockImplementation((table: string) => {
      if (table === 'projects') {
        return {
          select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { user_id: 'owner' }, error: null }) }) }),
        }
      }
      if (table === 'upvotes') {
        callCount++
        if (callCount === 1) {
          // check existing upvote
          return {
            select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }) }),
          }
        }
        if (callCount === 2) {
          // insert upvote
          return {
            insert: () => Promise.resolve({ error: null }),
          }
        }
        if (callCount === 3) {
          // count
          return {
            select: () => ({ eq: () => Promise.resolve({ count: 1, error: null }) }),
          }
        }
      }
      return {}
    })

    const result = await toggleUpvote(1)
    expect(result.upvoted).toBe(true)
  })

  it('removes upvote when already upvoted', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })

    let callCount = 0
    mockFrom.mockImplementation((table: string) => {
      if (table === 'projects') {
        return {
          select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { user_id: 'owner' }, error: null }) }) }),
        }
      }
      if (table === 'upvotes') {
        callCount++
        if (callCount === 1) {
          // existing upvote found
          return {
            select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { id: 5 }, error: null }) }) }) }),
          }
        }
        if (callCount === 2) {
          // delete
          return {
            delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
          }
        }
        if (callCount === 3) {
          // count after delete
          return {
            select: () => ({ eq: () => Promise.resolve({ count: 0, error: null }) }),
          }
        }
      }
      return {}
    })

    const result = await toggleUpvote(1)
    expect(result.upvoted).toBe(false)
    expect(result.count).toBe(0)
  })
})

describe('getUpvoteCount', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns correct count', async () => {
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => Promise.resolve({ count: 7, error: null }) }),
    })
    const count = await getUpvoteCount(1)
    expect(count).toBe(7)
  })

  it('returns 0 when count is null', async () => {
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => Promise.resolve({ count: null, error: null }) }),
    })
    const count = await getUpvoteCount(1)
    expect(count).toBe(0)
  })
})
