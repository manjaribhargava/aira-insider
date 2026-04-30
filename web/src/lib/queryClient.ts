import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

export const queryKeys = {
  me: ['me'] as const,
  members: ['members'] as const,
  pendingMembers: ['pending-members'] as const,
  missions: (memberId: string) => ['missions', memberId] as const,
  badges: ['badges'] as const,
}
