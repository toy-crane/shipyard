import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockGetUser = vi.fn()
const mockSelect = vi.fn()
const mockEq = vi.fn()
const mockSingle = vi.fn()
const mockUpdate = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: () => ({
      select: (...args: unknown[]) => {
        mockSelect(...args)
        return { eq: (...eqArgs: unknown[]) => { mockEq(...eqArgs); return { single: mockSingle } } }
      },
      update: (...args: unknown[]) => {
        mockUpdate(...args)
        return {
          eq: (...eqArgs: unknown[]) => {
            mockEq(...eqArgs)
            return {
              select: (...selArgs: unknown[]) => {
                mockSelect(...selArgs)
                return { single: mockSingle }
              },
            }
          },
        }
      },
    }),
  })),
}))

import { getProfile, updateProfile } from '@/services/profile'

describe('getProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns null when not authenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })

    const result = await getProfile()

    expect(result).toBeNull()
  })

  it('returns profile data when authenticated', async () => {
    const profile = { id: 'user-1', full_name: 'Test User', avatar_url: null, updated_at: null }
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } })
    mockSingle.mockResolvedValue({ data: profile })

    const result = await getProfile()

    expect(result).toEqual(profile)
    expect(mockEq).toHaveBeenCalledWith('id', 'user-1')
  })
})

describe('updateProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns null when not authenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })

    const result = await updateProfile({ full_name: 'New Name' })

    expect(result).toBeNull()
  })

  it('updates profile with updated_at timestamp', async () => {
    const updated = { id: 'user-1', full_name: 'New Name', avatar_url: null, updated_at: '2026-01-01T00:00:00.000Z' }
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } })
    mockSingle.mockResolvedValue({ data: updated })

    const result = await updateProfile({ full_name: 'New Name' })

    expect(result).toEqual(updated)
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ full_name: 'New Name', updated_at: expect.any(String) })
    )
  })
})
