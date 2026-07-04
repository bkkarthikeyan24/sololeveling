export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';

export interface Stats {
  strength: number;
  discipline: number;
  intelligence: number;
  health: number;
  focus: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  level: number;
  xp: number;
  nextLevelXp: number;
  statPoints: number;
  coins: number;
  rank: Rank;
  currentStreak: number;
  weeklyStreak: number;
  monthlyStreak: number;
  avatarUrl?: string;
  joinedAt: string;
  stats: Stats;
  uid?: string;
  displayName?: string;
  streak?: number;
  createdAt?: string;
}

export interface Quest {
  id: number;
  title: string;
  description: string;
  xpReward: number;
  statType: string;
  predefined: boolean;
  active: boolean;
  createdAt: string;
  completedToday: boolean;
}

export type DailyQuestType = 'EXERCISE' | 'CODING' | 'MEDITATION' | 'READING' | 'WATER_INTAKE' | 'WALKING';

export interface DailyQuest {
  attemptId: number;
  type: DailyQuestType;
  title: string;
  instructions: string;
  prompt?: string;
  readingBody?: string;
  quizQuestion?: string;
  levelAtStart: number;
  xpReward: number;
  coinReward: number;
  durationSeconds: number;
  restSeconds: number;
  totalSets: number;
  completedSets: number;
  startedAt: string;
  nextActionAt: string;
  claimed: boolean;
  claimedAt?: string;
}

export interface Achievement {
  id: number;
  code: string;
  name: string;
  description: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface Skill {
  id: number;
  code: string;
  name: string;
  category: 'MIND' | 'BODY' | 'CAREER' | 'DISCIPLINE';
  pointCost: number;
  prerequisiteCode?: string;
  unlocked: boolean;
  available: boolean;
}

export interface Challenge {
  id: number;
  title: string;
  description: string;
  targetCount: number;
  progress: number;
  xpReward: number;
  statPointReward: number;
  completed: boolean;
}

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Analytics {
  totalXp: number;
  totalTasks: number;
  completionRate: number;
  xpHistory: number[];
  labels: string[];
  level: number;
  streak: number;
  stats: Stats;
}
