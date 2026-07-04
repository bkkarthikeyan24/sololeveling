import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyQuest, User } from '../types/api';

const USER_KEY = '@solo_user';
const QUESTS_KEY = '@solo_quests';
const OFFLINE_QUEUE_KEY = '@solo_offline_queue';

export interface OfflineAction {
  id: string;
  type: 'EXERCISE_SET' | 'WATER_DRINK' | 'MEDITATION_FINISH' | 'WALKING_COMPLETE' | 'CODING_SUBMIT' | 'READING_SUBMIT';
  questId: number;
  answer?: string;
  timestamp: number;
}

export const cache = {
  saveUser: async (user: User): Promise<void> => {
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to cache user data', e);
    }
  },

  getUser: async (): Promise<User | null> => {
    try {
      const data = await AsyncStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Failed to fetch cached user data', e);
      return null;
    }
  },

  saveQuests: async (quests: DailyQuest[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(QUESTS_KEY, JSON.stringify(quests));
    } catch (e) {
      console.error('Failed to cache daily quests', e);
    }
  },

  getQuests: async (): Promise<DailyQuest[]> => {
    try {
      const data = await AsyncStorage.getItem(QUESTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to fetch cached daily quests', e);
      return [];
    }
  },

  clearCache: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(USER_KEY);
      await AsyncStorage.removeItem(QUESTS_KEY);
      await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
    } catch (e) {
      console.error('Failed to clear cache', e);
    }
  },

  getOfflineQueue: async (): Promise<OfflineAction[]> => {
    try {
      const queue = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (e) {
      console.error('Failed to get offline actions queue', e);
      return [];
    }
  },

  addOfflineAction: async (action: Omit<OfflineAction, 'id' | 'timestamp'>): Promise<void> => {
    try {
      const queue = await cache.getOfflineQueue();
      const newAction: OfflineAction = {
        ...action,
        id: Math.random().toString(36).substring(7),
        timestamp: Date.now(),
      };
      queue.push(newAction);
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    } catch (e) {
      console.error('Failed to add action to offline queue', e);
    }
  },

  clearOfflineQueue: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
    } catch (e) {
      console.error('Failed to clear offline actions queue', e);
    }
  },
};
