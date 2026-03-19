import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Page from '@/app/auth/error/page'

describe('Auth Error Page', () => {
  it('displays error message when error param is provided', async () => {
    const Component = await Page({ searchParams: Promise.resolve({ error: 'access_denied' }) })
    render(Component)

    expect(screen.getByText(/access_denied/)).toBeInTheDocument()
  })

  it('displays default error message when no error param', async () => {
    const Component = await Page({ searchParams: Promise.resolve({ error: '' }) })
    render(Component)

    expect(screen.getByText(/an unspecified error occurred/i)).toBeInTheDocument()
  })
})
