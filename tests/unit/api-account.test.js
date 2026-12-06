import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DELETE } from '../../api/account.js'

const ID = '00000000-0000-4000-8000-000000000001'
const request = (token) =>
  new Request('https://velib.example/api/account', {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

describe('DELETE /api/account', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://project.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it("deletes the account of the token's user, with the service key", async () => {
    const fetch = vi.fn(async (url) =>
      url.endsWith('/auth/v1/user')
        ? Response.json({ id: ID })
        : new Response(null, { status: 200 }),
    )
    vi.stubGlobal('fetch', fetch)

    const response = await DELETE(request('user-token'))

    expect(response.status).toBe(204)
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer user-token')
    expect(fetch.mock.calls[1][0]).toBe(`https://project.supabase.co/auth/v1/admin/users/${ID}`)
    expect(fetch.mock.calls[1][1]).toMatchObject({ method: 'DELETE' })
    expect(fetch.mock.calls[1][1].headers.Authorization).toBe('Bearer service')
  })

  it('refuses a request without a valid token', async () => {
    const fetch = vi.fn(async () => new Response('', { status: 401 }))
    vi.stubGlobal('fetch', fetch)

    expect((await DELETE(request())).status).toBe(401)
    expect((await DELETE(request('forged'))).status).toBe(401)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('says when accounts are not set up', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '')
    expect((await DELETE(request('user-token'))).status).toBe(503)
  })
})
