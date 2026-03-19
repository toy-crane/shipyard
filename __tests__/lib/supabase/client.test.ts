import { vi, describe, it, expect, beforeEach } from 'vitest'

vi.mock('@supabase/ssr', () => ({
  createBrowserClient: vi.fn(() => 'mocked-client'),
}))

describe('createClient', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:54321')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test-anon-key')
  })

  it('calls createBrowserClient with correct env vars', async () => {
    const { createBrowserClient } = await import('@supabase/ssr')
    const { createClient } = await import('@/lib/supabase/client')

    const client = createClient()

    expect(createBrowserClient).toHaveBeenCalledWith(
      'http://localhost:54321',
      'test-anon-key'
    )
    expect(client).toBe('mocked-client')
  })
})
