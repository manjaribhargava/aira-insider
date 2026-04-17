import type {
  Badge,
  EnrollStatus,
  Enrollment,
  EnrollmentCreate,
  Member,
  MemberRole,
  Mission,
} from './types'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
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
    throw new Error(`${res.status} ${detail}`)
  }
  if (res.status === 204) return undefined as unknown as T
  return (await res.json()) as T
}

export const api = {
  members: {
    list: () => http<Member[]>('/members'),
    get: (id: string) => http<Member>(`/members/${id}`),
    setRole: (id: string, role: MemberRole) =>
      http<Member>(`/members/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      }),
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
  enrollments: {
    list: () => http<Enrollment[]>('/enrollments'),
    create: (data: EnrollmentCreate) =>
      http<Enrollment>('/enrollments', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    setStatus: (id: string, status: EnrollStatus) =>
      http<Enrollment>(`/enrollments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
  },
}
