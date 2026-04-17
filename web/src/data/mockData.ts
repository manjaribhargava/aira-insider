import type { JewelType, RarityType } from '../lib/types'

export const JEWEL_HEX: Record<JewelType, string> = {
  amethyst: '#a888e0',
  sapphire: '#4a78d0',
  emerald: '#2d9060',
  topaz: '#c4922a',
  ruby: '#c45070',
}

export const JEWEL_GLOW: Record<JewelType, string> = {
  amethyst: 'rgba(168,136,224,0.35)',
  sapphire: 'rgba(74,120,208,0.35)',
  emerald: 'rgba(45,144,96,0.35)',
  topaz: 'rgba(196,146,42,0.35)',
  ruby: 'rgba(196,80,112,0.35)',
}

export const XP_LEVELS = [
  { level: 1, name: 'Rookie',   minXP: 0,     maxXP: 500 },
  { level: 2, name: 'Scout',    minXP: 500,   maxXP: 1500 },
  { level: 3, name: 'Achiever', minXP: 1500,  maxXP: 3500 },
  { level: 4, name: 'Champion', minXP: 3500,  maxXP: 7000 },
  { level: 5, name: 'Elite',    minXP: 7000,  maxXP: 12000 },
  { level: 6, name: 'Legend',   minXP: 12000, maxXP: Infinity },
]

export function getLevelInfo(totalXP: number) {
  let current = XP_LEVELS[0]
  for (const lvl of XP_LEVELS) {
    if (totalXP >= lvl.minXP) current = lvl
    else break
  }
  const idx = XP_LEVELS.indexOf(current)
  const next = XP_LEVELS[idx + 1]
  const progress = next
    ? (totalXP - current.minXP) / (next.minXP - current.minXP)
    : 1
  return {
    ...current,
    progress: Math.min(progress, 1),
    xpToNext: next ? next.minXP - totalXP : 0,
    nextLevel: next || null,
  }
}

// Static badge catalog — mirrors what the backend seeds into the `badges` table.
// Kept client-side because it's pure display metadata that never changes per user.
// Source of truth for membership lives in `member_badges` (junction), fetched via API.
export const ALL_BADGES = [
  { id: 'first-query',    name: 'First Contact',    description: 'Submit your first query to aiRA',                     icon: '⚡',  color: 'amethyst', rarity: 'common',    category: 'Actions',  xpValue: 25 },
  { id: 'query-100',      name: 'Query Commander',  description: '100 queries submitted to aiRA',                       icon: '🔮', color: 'sapphire', rarity: 'rare',      category: 'Actions',  xpValue: 200 },
  { id: 'promotion-10',   name: 'Promo Pioneer',    description: 'Share 10 aiRA promotions with your team',             icon: '📡', color: 'amethyst', rarity: 'uncommon',  category: 'Actions',  xpValue: 100 },
  { id: 'streak-7',       name: 'Week Warrior',     description: '7-day consecutive activity streak',                   icon: '🌟', color: 'topaz',    rarity: 'uncommon',  category: 'Streak',   xpValue: 150 },
  { id: 'streak-30',      name: 'Monthly Maven',    description: 'Maintain a 30-day activity streak',                   icon: '☄️', color: 'ruby',     rarity: 'epic',      category: 'Streak',   xpValue: 500 },
  { id: 'streak-100',     name: 'Century Sentinel', description: 'Achieve a 100-day streak — legendary dedication',     icon: '👑', color: 'amethyst', rarity: 'legendary', category: 'Streak',   xpValue: 2000 },
  { id: 'feedback-5star', name: 'Quality Champion', description: 'Receive 10 five-star quality ratings from your team', icon: '💎', color: 'emerald',  rarity: 'rare',      category: 'Feedback', xpValue: 300 },
  { id: 'feedback-50',    name: 'Insight Oracle',   description: 'Submit 50 detailed feedback entries',                 icon: '🔭', color: 'ruby',     rarity: 'epic',      category: 'Feedback', xpValue: 600 },
  { id: 'level-3',        name: 'Achiever',         description: 'Reach Achiever rank (Level 3)',                       icon: '🌌', color: 'sapphire', rarity: 'rare',      category: 'Level',    xpValue: 250 },
  { id: 'early-adopter',  name: 'Pioneer',          description: 'Among the founding members of aiRA Insider',          icon: '🚀', color: 'topaz',    rarity: 'legendary', category: 'Special',  xpValue: 1000 },
  { id: 'collab',         name: 'Team Catalyst',    description: 'Participate in 5 collaborative group missions',       icon: '🌐', color: 'emerald',  rarity: 'uncommon',  category: 'Special',  xpValue: 200 },
  { id: 'top-10',         name: 'Elite Circle',     description: 'Reach the top 10 on the global leaderboard',          icon: '⭐', color: 'topaz',    rarity: 'epic',      category: 'Special',  xpValue: 750 },
] as const

export const RARITY_ORDER: Record<RarityType, number> = {
  common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4,
}

export const RARITY_COLORS: Record<RarityType, string> = {
  common: '#888',
  uncommon: '#2d9060',
  rare: '#4a78d0',
  epic: '#a888e0',
  legendary: '#c4922a',
}
