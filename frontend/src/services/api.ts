import { Achievement, Analytics, Challenge, DailyQuest, NotificationItem, Quest, Skill, User } from '../types/api';

const API_URL = import.meta.env.VITE_API_URL ?? '';

export interface AuthResponse {
  token: string;
  user: User;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('solo_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(body.detail ?? 'Request failed');
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const api = {
  register: (payload: { username: string; email: string; password: string }) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  profile: () => request<User>('/api/profile'),
  quests: () => request<Quest[]>('/api/quests'),
  createQuest: (payload: { title: string; description: string; xpReward: number; statType: string }) =>
    request<Quest>('/api/quests', { method: 'POST', body: JSON.stringify(payload) }),
  completeQuest: (id: number) =>
    request<{ quest: Quest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/quests/${id}/complete`, { method: 'POST' }),
  dailyQuests: () => request<DailyQuest[]>('/api/daily-quests'),
  completeExerciseSet: (id: number) =>
    request<{ quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/daily-quests/${id}/exercise/set`, { method: 'POST' }),
  submitCoding: (id: number, answer: string) =>
    request<{ quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/daily-quests/${id}/coding/submit`, { method: 'POST', body: JSON.stringify({ answer }) }),
  finishMeditation: (id: number) =>
    request<{ quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/daily-quests/${id}/meditation/finish`, { method: 'POST' }),
  submitReading: (id: number, answer: string) =>
    request<{ quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/daily-quests/${id}/reading/submit`, { method: 'POST', body: JSON.stringify({ answer }) }),
  recordWaterIntake: (id: number) =>
    request<{ quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/daily-quests/${id}/water/drink`, { method: 'POST' }),
  completeWalking: (id: number) =>
    request<{ quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] }>(`/api/daily-quests/${id}/walking/complete`, { method: 'POST' }),
  analytics: () => request<Analytics>('/api/analytics'),
  achievements: () => request<Achievement[]>('/api/achievements'),
  skills: () => request<Skill[]>('/api/skills'),
  unlockSkill: (skillCode: string) => request<Skill>('/api/skills/unlock', { method: 'POST', body: JSON.stringify({ skillCode }) }),
  challenges: () => request<Challenge[]>('/api/challenges'),
  notifications: () => request<NotificationItem[]>('/api/notifications'),
  spendStat: (stat: string) => request<User>('/api/profile/stats/spend', { method: 'POST', body: JSON.stringify({ stat }) }),
};
