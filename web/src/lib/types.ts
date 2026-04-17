export type JewelType = 'amethyst' | 'sapphire' | 'emerald' | 'topaz' | 'ruby'
export type MemberRole = 'admin' | 'member'
export type RarityType = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
export type PillarType = 'actions' | 'feedback' | 'streak'
export type EnrollStatus = 'pending' | 'approved' | 'rejected'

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

export interface Enrollment {
  id: string
  name: string
  email: string
  org: string
  role: string
  why: string
  status: EnrollStatus
  appliedAt: string
}

export interface EnrollmentCreate {
  name: string
  email: string
  org: string
  role: string
  why: string
}

export interface Notification {
  id: number
  type: 'success' | 'warning' | 'badge' | 'info'
  title: string
  message: string
}
