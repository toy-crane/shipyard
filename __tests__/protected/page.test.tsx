import { vi, describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

const mockGetProfile = vi.fn()
const mockRedirect = vi.fn()

vi.mock('@/services/profile', () => ({
  getProfile: (...args: unknown[]) => mockGetProfile(...args),
}))

vi.mock('next/navigation', () => ({
  redirect: (...args: unknown[]) => {
    mockRedirect(...args)
    throw new Error('NEXT_REDIRECT')
  },
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

import ProtectedPage from '@/app/protected/page'

describe('ProtectedPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects to /auth/login when profile is null', async () => {
    mockGetProfile.mockResolvedValue(null)

    await expect(async () => {
      const Component = await ProtectedPage()
      render(Component)
    }).rejects.toThrow('NEXT_REDIRECT')

    expect(mockRedirect).toHaveBeenCalledWith('/auth/login')
  })

  it('displays full_name when profile exists', async () => {
    mockGetProfile.mockResolvedValue({
      id: 'user-1',
      full_name: 'John Doe',
      avatar_url: null,
      updated_at: null,
    })

    const Component = await ProtectedPage()
    render(Component)

    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('renders avatar image when avatar_url is provided', async () => {
    mockGetProfile.mockResolvedValue({
      id: 'user-1',
      full_name: 'Jane Doe',
      avatar_url: 'https://example.com/avatar.jpg',
      updated_at: null,
    })

    const Component = await ProtectedPage()
    render(Component)

    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg')
  })

  it('displays "User" fallback when full_name is null', async () => {
    mockGetProfile.mockResolvedValue({
      id: 'user-1',
      full_name: null,
      avatar_url: null,
      updated_at: null,
    })

    const Component = await ProtectedPage()
    render(Component)

    expect(screen.getByText('User')).toBeInTheDocument()
  })
})
