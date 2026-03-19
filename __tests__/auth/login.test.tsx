import { vi, describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mockSignInWithOAuth = vi.fn().mockResolvedValue({ error: null })

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithOAuth: mockSignInWithOAuth,
    },
  }),
}))

import { LoginForm } from '@/components/login-form'

describe('LoginForm', () => {
  beforeEach(() => {
    mockSignInWithOAuth.mockClear()
  })

  it('renders Google and GitHub login buttons', () => {
    render(<LoginForm />)

    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /continue with github/i })).toBeInTheDocument()
  })

  it('calls signInWithOAuth with google provider when Google button is clicked', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    await user.click(screen.getByRole('button', { name: /continue with google/i }))

    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: expect.objectContaining({
        redirectTo: expect.stringContaining('/auth/oauth?next=/protected'),
      }),
    })
  })

  it('calls signInWithOAuth with github provider when GitHub button is clicked', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    await user.click(screen.getByRole('button', { name: /continue with github/i }))

    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: 'github',
      options: expect.objectContaining({
        redirectTo: expect.stringContaining('/auth/oauth?next=/protected'),
      }),
    })
  })
})
