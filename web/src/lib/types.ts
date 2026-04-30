export type JewelType = 'amethyst' | 'sapphire' | 'emerald' | 'topaz' | 'ruby'
export type MemberRole = 'admin' | 'member'
export type RarityType = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
export type PillarType = 'actions' | 'feedback' | 'streak'

export type MemberStatus = 'pending' | 'active' | 'rejected'

export interface Member {
  id: string
  name: string
  email: string
  org: string
  role: MemberRole
  jewel: JewelType
  avatar: string
  xp: {
    actions: number
    feedback: number
    streak: number
  }
  streak: number
  joined: string
  unlockedBadges: string[]
  status: MemberStatus
  authUserId: string | null
  firstName: string | null
  lastName: string | null
  jobTitle: string | null
  why: string | null
}

export interface MemberCreate {
  firstName: string
  lastName: string
  jobTitle: string
  why: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  color: JewelType
  rarity: RarityType
  category: string
  xpValue: number
}

export interface Mission {
  id: string
  title: string
  description: string
  xpReward: number
  progress: number
  total: number
  pillar: PillarType
  deadline: string
  active: boolean
}

export interface Notification {
  id: number
  type: 'success' | 'warning' | 'badge' | 'info'
  title: string
  message: string
}
