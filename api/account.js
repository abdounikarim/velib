// Vercel Function: deletes the signed-in user's account, and with it their
// favorites, preferences and reservation history (on delete cascade). Only
// the server holds the service role key that can delete a user.
// DELETE /api/account, with the user's access token as a Bearer token.

/** @param {Request} request */
export async function DELETE(request) {
  const url = process.env.VITE_SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !anonKey || !serviceKey) {
    return Response.json({ error: 'Accounts are not set up' }, { status: 503 })
  }
  const token = /^Bearer (\S+)$/.exec(request.headers.get('Authorization') ?? '')?.[1]
  if (!token) return Response.json({ error: 'Sign in first' }, { status: 401 })

  // Who is asking: Supabase checks the token.
  const who = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
  })
  if (!who.ok) return Response.json({ error: 'Sign in first' }, { status: 401 })
  const { id } = await who.json()
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: 'Sign in first' }, { status: 401 })
  }

  const deleted = await fetch(`${url}/auth/v1/admin/users/${id}`, {
    method: 'DELETE',
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  })
  if (!deleted.ok) {
    console.error('Account deletion failed:', deleted.status)
    return Response.json({ error: 'The account could not be deleted' }, { status: 502 })
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}
