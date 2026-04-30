import { supabase } from './supabaseClient'
import type {
  Badge,
  Member,
  MemberCreate,
  MemberRole,
  MemberStatus,
  Mission,
} from './types'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  // Attach current access token (if signed in). getSession() is synchronous after init.
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  })
  if (!res.ok) {
    let detail: string
    try {
      const body = await res.json()
      detail = body.detail ?? JSON.stringify(body)
    } catch {
      detail = res.statusText
    }
    const err: Error & { status?: number } = new Error(`${res.status} ${detail}`)
    err.status = res.status
    throw err
  }
  if (res.status === 204) return undefined as unknown as T
  return (await res.json()) as T
}

export const api = {
  auth: {
    me: () => http<Member>('/members/me'),
    signup: (data: MemberCreate) =>
      http<Member>('/members/signup', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  members: {
    list: () => http<Member[]>('/members'),
    get: (id: string) => http<Member>(`/members/${id}`),
    listPending: () => http<Member[]>('/members/pending'),
    setRole: (id: string, role: MemberRole) =>
      http<Member>(`/members/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      }),
    setStatus: (id: string, status: MemberStatus) =>
      http<Member>(`/members/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    delete: (id: string) =>
      http<void>(`/members/${id}`, { method: 'DELETE' }),
    unlockBadge: (id: string, badgeId: string) =>
      http<Member>(`/members/${id}/badges`, {
        method: 'POST',
        body: JSON.stringify({ badgeId }),
      }),
  },
  badges: {
    list: () => http<Badge[]>('/badges'),
  },
  missions: {
    listForMember: (memberId: string) =>
      http<Mission[]>(`/missions?memberId=${encodeURIComponent(memberId)}`),
  },
}
