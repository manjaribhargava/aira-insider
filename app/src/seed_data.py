"""
Seed data translated from web/src/data/mockData.js.
Keep these arrays in sync with any future schema changes.
"""

MEMBERS = [
    # (id, name, email, org, role, jewel, avatar, xp_actions, xp_feedback, xp_streak, streak, joined_at)
    ("1",  "Manjari Bhargava", "manjari.bhargava@capillarytech.com", "Capillary Technologies", "admin",  "amethyst", "MB", 1240, 680, 430, 14, "2024-01-15T00:00:00Z"),
    ("2",  "Priya Nair",       "priya.nair@example.com",             "InnovateLabs",            "member", "emerald",  "PN", 1560, 790, 520, 21, "2024-01-20T00:00:00Z"),
    ("3",  "Arjun Sharma",     "arjun.sharma@example.com",           "TechCorp",                "member", "sapphire", "AS",  980, 520, 310,  9, "2024-02-01T00:00:00Z"),
    ("4",  "Sneha Patel",      "sneha.patel@example.com",            "NextGen AI",              "member", "ruby",     "SP", 1120, 640, 390, 11, "2024-01-28T00:00:00Z"),
    ("5",  "Ravi Kumar",       "ravi.kumar@example.com",             "DataDriven",              "member", "topaz",    "RK",  720, 340, 180,  6, "2024-02-15T00:00:00Z"),
    ("6",  "Kavya Iyer",       "kavya.iyer@example.com",             "Quantum Labs",            "member", "amethyst", "KI",  890, 420, 260,  8, "2024-02-08T00:00:00Z"),
    ("7",  "Rohan Desai",      "rohan.desai@example.com",            "FutureTech",              "member", "sapphire", "RD",  650, 280, 140,  4, "2024-03-01T00:00:00Z"),
    ("8",  "Aisha Khan",       "aisha.khan@example.com",             "Horizon AI",              "member", "emerald",  "AK", 1380, 710, 450, 17, "2024-01-22T00:00:00Z"),
    ("9",  "Dinesh Rao",       "dinesh.rao@example.com",             "StellarSoft",             "member", "topaz",    "DR",  560, 220,  90,  3, "2024-03-10T00:00:00Z"),
    ("10", "Meera Joshi",      "meera.joshi@example.com",            "Nexus Corp",              "member", "ruby",     "MJ", 1050, 580, 320, 10, "2024-02-05T00:00:00Z"),
]


BADGES = [
    # (id, name, description, icon, color, rarity, category, xp_value)
    ("first-query",    "First Contact",    "Submit your first query to aiRA",                      "⚡",  "amethyst", "common",    "Actions",  25),
    ("query-100",      "Query Commander",  "100 queries submitted to aiRA",                        "🔮", "sapphire", "rare",      "Actions",  200),
    ("promotion-10",   "Promo Pioneer",    "Share 10 aiRA promotions with your team",              "📡", "amethyst", "uncommon",  "Actions",  100),
    ("streak-7",       "Week Warrior",     "7-day consecutive activity streak",                    "🌟", "topaz",    "uncommon",  "Streak",   150),
    ("streak-30",      "Monthly Maven",    "Maintain a 30-day activity streak",                    "☄️", "ruby",     "epic",      "Streak",   500),
    ("streak-100",     "Century Sentinel", "Achieve a 100-day streak — legendary dedication",      "👑", "amethyst", "legendary", "Streak",   2000),
    ("feedback-5star", "Quality Champion", "Receive 10 five-star quality ratings from your team",  "💎", "emerald",  "rare",      "Feedback", 300),
    ("feedback-50",    "Insight Oracle",   "Submit 50 detailed feedback entries",                  "🔭", "ruby",     "epic",      "Feedback", 600),
    ("level-3",        "Achiever",         "Reach Achiever rank (Level 3)",                        "🌌", "sapphire", "rare",      "Level",    250),
    ("early-adopter",  "Pioneer",          "Among the founding members of aiRA Insider",           "🚀", "topaz",    "legendary", "Special",  1000),
    ("collab",         "Team Catalyst",    "Participate in 5 collaborative group missions",        "🌐", "emerald",  "uncommon",  "Special",  200),
    ("top-10",         "Elite Circle",     "Reach the top 10 on the global leaderboard",           "⭐", "topaz",    "epic",      "Special",  750),
]


MEMBER_BADGES = [
    # (member_id, badge_id)
    ("1", "first-query"), ("1", "streak-7"), ("1", "early-adopter"), ("1", "query-100"), ("1", "top-10"),
    ("2", "first-query"), ("2", "streak-7"), ("2", "query-100"), ("2", "feedback-5star"), ("2", "level-3"),
    ("3", "first-query"), ("3", "streak-7"), ("3", "early-adopter"),
    ("4", "first-query"), ("4", "streak-7"), ("4", "query-100"), ("4", "promotion-10"),
    ("5", "first-query"), ("5", "early-adopter"),
    ("6", "first-query"), ("6", "streak-7"),
    ("7", "first-query"),
    ("8", "first-query"), ("8", "streak-7"), ("8", "query-100"), ("8", "feedback-5star"), ("8", "collab"),
    ("9", "first-query"),
    ("10", "first-query"), ("10", "streak-7"), ("10", "query-100"),
]


MISSIONS = [
    # (id, title, description, xp_reward, total, pillar, deadline, active)
    ("m1", "Daily Query Sprint",  "Submit 5 queries to aiRA today to build your knowledge base.",              50,  5,  "actions",  "Today",        True),
    ("m2", "Feedback Champion",   "Rate 3 AI responses with detailed quality feedback this week.",             75,  3,  "feedback", "This week",    True),
    ("m3", "Promotion Pioneer",   "Share 1 aiRA promotional material with colleagues.",                        100, 1,  "actions",  "This week",    True),
    ("m4", "Consistency Core",    "Maintain your engagement streak for 7 consecutive days.",                   150, 7,  "streak",   "2 days left",  True),
    ("m5", "Deep Diver",          "Submit 20 queries in a single week to unlock deep insights.",               200, 20, "actions",  "This month",   False),
    ("m6", "Quality Inspector",   "Provide detailed feedback on 10 different AI response types.",              250, 10, "feedback", "This month",   False),
    ("m7", "Iron Streak",         "Achieve a 30-day consecutive engagement streak.",                           500, 30, "streak",   "Ongoing",      False),
    ("m8", "Collab Commander",    "Participate in 5 team-based collaborative missions.",                       300, 5,  "actions",  "This month",   False),
]


# Per-user mission progress (Manjari only — matches prior mock values).
MEMBER_MISSIONS = [
    # (member_id, mission_id, progress)
    ("1", "m1", 3),
    ("1", "m2", 1),
    ("1", "m3", 0),
    ("1", "m4", 5),
    ("1", "m5", 12),
    ("1", "m6", 4),
    ("1", "m7", 14),
    ("1", "m8", 2),
]


ENROLLMENTS = [
    # (id, name, email, org, role, why, status, applied_at)
    ("e1", "Vikram Singh",     "vikram.singh@techfirm.com",    "TechFirm Solutions",       "Product Manager",   "I want to leverage AI tools to improve our product discovery process and bring insights from the insider program back to my team of 15 PMs.", "pending",  "2026-04-10T09:30:00Z"),
    ("e2", "Ananya Reddy",     "ananya.reddy@startup.io",      "Startup.io",               "CTO",               "As CTO, I want to evaluate aiRA capabilities for enterprise deployment. The insider program is the perfect structured way to do a thorough evaluation with real workloads.", "pending",  "2026-04-11T14:15:00Z"),
    ("e3", "Suresh Menon",     "suresh.menon@retailco.com",    "RetailCo Global",          "Head of Analytics", "Our analytics team is exploring AI-assisted query generation. aiRA insider access would help us test this at scale before full rollout.", "pending",  "2026-04-12T11:00:00Z"),
    ("e4", "Fatima Al-Hassan", "fatima.alhassan@globalent.com","Global Enterprises",       "VP of Marketing",   "I lead a team of 30 marketers and want to test aiRA for campaign optimization. The insider program will give us structured access to evaluate ROI.", "approved", "2026-04-05T08:45:00Z"),
    ("e5", "Kiran Bhatia",     "kiran.bhatia@consulting.com",  "Strategy Consulting LLC",  "Senior Consultant", "Our clients need AI-powered insights. Testing aiRA through the insider program will help me build the business case for wider adoption.", "rejected", "2026-04-03T16:20:00Z"),
]
