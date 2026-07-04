import { auth, db, IS_MOCK_FIREBASE } from './firebase';
import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, DailyQuest, Achievement, Skill, Challenge, NotificationItem, Analytics } from '../types/api';

const SERVER_URL_KEY = 'solo_server_url';
const DEFAULT_URL = 'http://10.220.143.112:8080';

// Retain local server config helpers for legacy fallback compatibility
export async function getServerUrl(): Promise<string> {
  return DEFAULT_URL;
}
export async function setServerUrl(url: string): Promise<void> {}
export async function saveToken(token: string): Promise<void> {}
export async function getToken(): Promise<string | null> { return 'firebase_token'; }
export async function deleteToken(): Promise<void> {}

// Static Predefined Skills
const STATIC_SKILLS: Omit<Skill, 'unlocked' | 'available'>[] = [
  { id: 1, code: 'IRON_BODY', name: 'Iron Body', category: 'BODY', pointCost: 5 },
  { id: 2, code: 'CODE_MIND', name: 'Analytical Mind', category: 'MIND', pointCost: 5 },
  { id: 3, code: 'RUN_GATE', name: 'Sprint Gate', category: 'BODY', pointCost: 10, prerequisiteCode: 'IRON_BODY' },
  { id: 4, code: 'SWIFT_KEYS', name: 'Swift Keys', category: 'CAREER', pointCost: 8 }
];

// Static Predefined Achievements
const STATIC_ACHIEVEMENTS: Omit<Achievement, 'unlocked'>[] = [
  { id: 1, code: 'FIRST_STEP', name: 'Awakening', description: 'Complete your first daily quest trial.', xpReward: 50 },
  { id: 2, code: 'STREAK_3', name: 'Dedicated Hunter', description: 'Maintain a 3-day quest streak.', xpReward: 150 },
  { id: 3, code: 'LEVEL_10', name: 'Reaching Higher', description: 'Elevate your power rank to Level 10.', xpReward: 300 },
  { id: 4, code: 'STAT_MAX', name: 'Focused Power', description: 'Reach 20 points in any attribute.', xpReward: 200 }
];

// Static Predefined Challenges
const STATIC_CHALLENGES: Challenge[] = [
  { id: 1, title: 'Iron Will', description: 'Complete 10 Daily Exercise quests.', targetCount: 10, progress: 0, xpReward: 250, statPointReward: 3, completed: false },
  { id: 2, title: 'Code Sovereign', description: 'Submit 5 Coding Gate solutions.', targetCount: 5, progress: 0, xpReward: 300, statPointReward: 5, completed: false },
  { id: 3, title: 'Hydration Monarch', description: 'Reach water intake target 7 times.', targetCount: 7, progress: 0, xpReward: 150, statPointReward: 2, completed: false }
];

// Local Leveling progression math
function addXpAndCoins(profile: User, xpGained: number, coinsGained: number) {
  let newXp = profile.xp + xpGained;
  let newLevel = profile.level;
  let nextLevelXp = profile.nextLevelXp;
  let levelUp = false;
  
  while (newXp >= nextLevelXp) {
    newXp -= nextLevelXp;
    newLevel += 1;
    nextLevelXp = Math.round(nextLevelXp * 1.5);
    profile.statPoints += 5;
    levelUp = true;
  }
  
  // Rank calculations
  let rank = profile.rank;
  if (newLevel >= 50) rank = 'S';
  else if (newLevel >= 35) rank = 'A';
  else if (newLevel >= 25) rank = 'B';
  else if (newLevel >= 15) rank = 'C';
  else if (newLevel >= 5) rank = 'D';
  else rank = 'E';
  
  profile.xp = newXp;
  profile.level = newLevel;
  profile.nextLevelXp = nextLevelXp;
  profile.coins += coinsGained;
  profile.rank = rank;
  
  return { updatedProfile: profile, levelUp };
}

// Check and unlock achievements
async function checkAchievements(profile: User, unlockedList: string[]): Promise<{ unlockedCodes: string[], xpGranted: number }> {
  const newUnlocks: string[] = [];
  let xpGranted = 0;

  // First step
  if (!unlockedList.includes('FIRST_STEP')) {
    newUnlocks.push('FIRST_STEP');
    xpGranted += 50;
  }
  // Level 10
  if (profile.level >= 10 && !unlockedList.includes('LEVEL_10')) {
    newUnlocks.push('LEVEL_10');
    xpGranted += 300;
  }
  // Stat max (attribute >= 20)
  const hasMaxStat = Object.values(profile.stats).some(val => val >= 20);
  if (hasMaxStat && !unlockedList.includes('STAT_MAX')) {
    newUnlocks.push('STAT_MAX');
    xpGranted += 200;
  }
  // Streak 3
  if (profile.currentStreak >= 3 && !unlockedList.includes('STREAK_3')) {
    newUnlocks.push('STREAK_3');
    xpGranted += 150;
  }

  return { unlockedCodes: newUnlocks, xpGranted };
}

// Save mock user to local database
async function saveMockUser(profile: User) {
  await AsyncStorage.setItem('@mock_current_user', JSON.stringify(profile));
  const usersDbStr = await AsyncStorage.getItem('@mock_users_db');
  const usersDb = usersDbStr ? JSON.parse(usersDbStr) : {};
  usersDb[profile.email.toLowerCase()] = profile;
  await AsyncStorage.setItem('@mock_users_db', JSON.stringify(usersDb));
}

// Quest progression wrapper
async function advanceQuest(attemptId: number, increments: number, answer?: string) {
  if (IS_MOCK_FIREBASE) {
    const questsStr = await AsyncStorage.getItem('@mock_daily_quests');
    const quests: DailyQuest[] = questsStr ? JSON.parse(questsStr) : [];
    const questIndex = quests.findIndex(q => q.attemptId === attemptId);
    if (questIndex === -1) throw new Error('Quest does not exist');
    
    const quest = quests[questIndex];
    
    // Answer validation
    if (quest.type === 'CODING') {
      if (!answer) throw new Error('Answer cannot be empty');
      const cleanAns = answer.replace(/\s+/g, '').toLowerCase();
      const hasReverseChain = cleanAns.includes('.split(') && cleanAns.includes('.reverse(') && cleanAns.includes('.join(');
      const hasLoop = cleanAns.includes('for(') || cleanAns.includes('while(');
      if (!hasReverseChain && !hasLoop) {
        throw new Error('Evaluation Failed: Your code does not correctly reverse the string. Try using split, reverse, and join methods.');
      }
    } else if (quest.type === 'READING') {
      if (!answer) throw new Error('Answer cannot be empty');
      const cleanAns = answer.trim().toLowerCase();
      if (!cleanAns.includes('intelligence')) {
        throw new Error('Evaluation Failed: Incorrect answer. Re-read the instructions context.');
      }
    }

    const newCompletedSets = Math.min(quest.totalSets, quest.completedSets + increments);
    quest.completedSets = newCompletedSets;
    if (answer !== undefined) {
      quest.prompt = answer;
    }

    const isFullyComplete = newCompletedSets >= quest.totalSets;
    let levelUp = false;
    let unlockedAchievements: string[] = [];

    const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
    if (!currentUserStr) throw new Error('User profile not found');
    let profile = JSON.parse(currentUserStr) as User;

    if (isFullyComplete && !quest.claimed) {
      quest.claimed = true;
      quest.claimedAt = new Date().toISOString();

      const result = addXpAndCoins(profile, quest.xpReward, quest.coinReward);
      profile = result.updatedProfile;
      levelUp = result.levelUp;

      const currentUnlocks = (profile as any).unlockedAchievements || [];
      const achResults = await checkAchievements(profile, currentUnlocks);
      if (achResults.unlockedCodes.length > 0) {
        const updatedUnlocks = [...currentUnlocks, ...achResults.unlockedCodes];
        (profile as any).unlockedAchievements = updatedUnlocks;
        unlockedAchievements = achResults.unlockedCodes;
        
        const achResult = addXpAndCoins(profile, achResults.xpGranted, 0);
        profile = achResult.updatedProfile;
        if (achResult.levelUp) levelUp = true;
      }

      await saveMockUser(profile);

      // Create local notifications
      const notifsStr = await AsyncStorage.getItem('@mock_notifications');
      const notifs: NotificationItem[] = notifsStr ? JSON.parse(notifsStr) : [];
      const notifId = Math.floor(Math.random() * 1000000);
      const notif: NotificationItem = {
        id: notifId,
        type: 'QUEST_COMPLETED',
        title: 'Quest Cleared',
        message: `You completed "${quest.title}" and earned +${quest.xpReward} XP and +${quest.coinReward} Coins.`,
        read: false,
        createdAt: new Date().toISOString()
      };
      notifs.push(notif);
      await AsyncStorage.setItem('@mock_notifications', JSON.stringify(notifs));
    }

    quests[questIndex] = quest;
    await AsyncStorage.setItem('@mock_daily_quests', JSON.stringify(quests));

    return {
      quest,
      user: profile,
      levelUp,
      unlockedAchievements
    };
  }

  // Real Firebase auth progression
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) throw new Error('No authenticated user');
  
  const questRef = doc(db, 'users', firebaseUser.uid, 'daily_quests', attemptId.toString());
  const questSnap = await getDoc(questRef);
  if (!questSnap.exists()) throw new Error('Quest does not exist');
  
  const quest = questSnap.data() as DailyQuest;

  // Answer validation for coding/reading trials
  if (quest.type === 'CODING') {
    if (!answer) throw new Error('Answer cannot be empty');
    const cleanAns = answer.replace(/\s+/g, '').toLowerCase();
    const hasReverseChain = cleanAns.includes('.split(') && cleanAns.includes('.reverse(') && cleanAns.includes('.join(');
    const hasLoop = cleanAns.includes('for(') || cleanAns.includes('while(');
    if (!hasReverseChain && !hasLoop) {
      throw new Error('Evaluation Failed: Your code does not correctly reverse the string. Try using split, reverse, and join methods.');
    }
  } else if (quest.type === 'READING') {
    if (!answer) throw new Error('Answer cannot be empty');
    const cleanAns = answer.trim().toLowerCase();
    if (!cleanAns.includes('intelligence')) {
      throw new Error('Evaluation Failed: Incorrect answer. Re-read the instructions context.');
    }
  }

  const newCompletedSets = Math.min(quest.totalSets, quest.completedSets + increments);
  
  const updates: Partial<DailyQuest> = { completedSets: newCompletedSets };
  if (answer !== undefined) {
    updates.prompt = answer;
  }
  
  const isFullyComplete = newCompletedSets >= quest.totalSets;
  let levelUp = false;
  let unlockedAchievements: string[] = [];
  
  const userRef = doc(db, 'users', firebaseUser.uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) throw new Error('User profile not found');
  let profile = userSnap.data() as User;

  if (isFullyComplete && !quest.claimed) {
    updates.claimed = true;
    updates.claimedAt = new Date().toISOString();
    
    const result = addXpAndCoins(profile, quest.xpReward, quest.coinReward);
    profile = result.updatedProfile;
    levelUp = result.levelUp;
    
    const currentUnlocks = (profile as any).unlockedAchievements || [];
    const achResults = await checkAchievements(profile, currentUnlocks);
    if (achResults.unlockedCodes.length > 0) {
      const updatedUnlocks = [...currentUnlocks, ...achResults.unlockedCodes];
      (profile as any).unlockedAchievements = updatedUnlocks;
      unlockedAchievements = achResults.unlockedCodes;
      
      const achResult = addXpAndCoins(profile, achResults.xpGranted, 0);
      profile = achResult.updatedProfile;
      if (achResult.levelUp) levelUp = true;
    }

    await setDoc(userRef, profile);
    
    const notifId = Math.floor(Math.random() * 1000000).toString();
    const notif: NotificationItem = {
      id: parseInt(notifId),
      type: 'QUEST_COMPLETED',
      title: 'Quest Cleared',
      message: `You completed "${quest.title}" and earned +${quest.xpReward} XP and +${quest.coinReward} Coins.`,
      read: false,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', firebaseUser.uid, 'notifications', notifId), notif);
  }
  
  await updateDoc(questRef, updates);
  
  return {
    quest: { ...quest, ...updates },
    user: profile,
    levelUp,
    unlockedAchievements
  };
}

export const api = {
  register: async (payload: { username: string; email: string }) => {
    return {} as any;
  },
  login: async (payload: { email: string }) => {
    return {} as any;
  },
  profile: async () => {
    if (IS_MOCK_FIREBASE) {
      const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
      if (currentUserStr) return JSON.parse(currentUserStr) as User;
      throw new Error('No user profile registered.');
    }
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('No authenticated user');
    const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (userSnap.exists()) return userSnap.data() as User;
    throw new Error('User profile does not exist');
  },
  quests: async () => {
    return STATIC_CHALLENGES as any;
  },
  createQuest: async (payload: { title: string; description: string; xpReward: number; statType: string }) => {
    return {} as any;
  },
  completeQuest: async (id: number) => {
    return {} as any;
  },
  dailyQuests: async () => {
    if (IS_MOCK_FIREBASE) {
      const todayStr = new Date().toISOString().split('T')[0];
      const questsStr = await AsyncStorage.getItem('@mock_daily_quests');
      let quests: DailyQuest[] = questsStr ? JSON.parse(questsStr) : [];
      
      const todayQuests = quests.filter(q => q.startedAt.startsWith(todayStr));
      if (todayQuests.length > 0) return todayQuests;

      // Generate daily quests locally
      const templates: Omit<DailyQuest, 'attemptId' | 'startedAt' | 'nextActionAt'>[] = [
        {
          type: 'EXERCISE',
          title: 'Complete 25 Push-ups',
          instructions: 'Perform 3 sets of push-ups to build physical strength.',
          totalSets: 3,
          completedSets: 0,
          xpReward: 80,
          coinReward: 30,
          durationSeconds: 300,
          restSeconds: 60,
          levelAtStart: 1,
          claimed: false
        },
        {
          type: 'CODING',
          title: 'JavaScript Algorithm Challenge',
          instructions: 'Implement reverseString(str) coding challenge.',
          prompt: 'function reverseString(str) {\n  // Write code here\n}',
          totalSets: 1,
          completedSets: 0,
          xpReward: 100,
          coinReward: 40,
          durationSeconds: 600,
          restSeconds: 0,
          levelAtStart: 1,
          claimed: false
        },
        {
          type: 'READING',
          title: 'Read 10 Pages',
          instructions: 'Read educational material or fantasy fiction.',
          readingBody: 'Continuous learning strengthens intelligence stats and analytical processes.',
          quizQuestion: 'Continuous learning strengthens which stats?',
          totalSets: 1,
          completedSets: 0,
          xpReward: 60,
          coinReward: 20,
          durationSeconds: 600,
          restSeconds: 0,
          levelAtStart: 1,
          claimed: false
        },
        {
          type: 'MEDITATION',
          title: 'Deep Breathing Focus',
          instructions: 'Practice focus breathing exercises.',
          totalSets: 1,
          completedSets: 0,
          xpReward: 50,
          coinReward: 15,
          durationSeconds: 300,
          restSeconds: 0,
          levelAtStart: 1,
          claimed: false
        },
        {
          type: 'WATER_INTAKE',
          title: 'Drink 8 Cups of Water',
          instructions: 'Log your hydration intake today.',
          totalSets: 8,
          completedSets: 0,
          xpReward: 40,
          coinReward: 10,
          durationSeconds: 0,
          restSeconds: 0,
          levelAtStart: 1,
          claimed: false
        },
        {
          type: 'WALKING',
          title: '5,000 Steps Routine',
          instructions: 'Track steps completed during the day.',
          totalSets: 1,
          completedSets: 0,
          xpReward: 70,
          coinReward: 25,
          durationSeconds: 1800,
          restSeconds: 0,
          levelAtStart: 1,
          claimed: false
        }
      ];

      const newQuests: DailyQuest[] = templates.map((t, idx) => ({
        ...t,
        attemptId: Math.floor(Math.random() * 1000000) + idx,
        startedAt: new Date().toISOString(),
        nextActionAt: new Date().toISOString(),
      }));

      await AsyncStorage.setItem('@mock_daily_quests', JSON.stringify(newQuests));
      return newQuests;
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('No authenticated user');
    
    const todayStr = new Date().toISOString().split('T')[0];
    const questsRef = collection(db, 'users', firebaseUser.uid, 'daily_quests');
    const snap = await getDocs(questsRef);
    
    const todayQuests = snap.docs
      .map(d => d.data() as DailyQuest)
      .filter(q => q.startedAt.startsWith(todayStr));
      
    if (todayQuests.length > 0) {
      return todayQuests;
    }
    
    const templates: Omit<DailyQuest, 'attemptId' | 'startedAt' | 'nextActionAt'>[] = [
      {
        type: 'EXERCISE',
        title: 'Complete 25 Push-ups',
        instructions: 'Perform 3 sets of push-ups to build physical strength.',
        totalSets: 3,
        completedSets: 0,
        xpReward: 80,
        coinReward: 30,
        durationSeconds: 300,
        restSeconds: 60,
        levelAtStart: 1,
        claimed: false
      },
      {
        type: 'CODING',
        title: 'JavaScript Algorithm Challenge',
        instructions: 'Implement reverseString(str) coding challenge.',
        prompt: 'function reverseString(str) {\n  // Write code here\n}',
        totalSets: 1,
        completedSets: 0,
        xpReward: 100,
        coinReward: 40,
        durationSeconds: 600,
        restSeconds: 0,
        levelAtStart: 1,
        claimed: false
      },
      {
        type: 'READING',
        title: 'Read 10 Pages',
        instructions: 'Read educational material or fantasy fiction.',
        readingBody: 'Continuous learning strengthens intelligence stats and analytical processes.',
        quizQuestion: 'Continuous learning strengthens which stats?',
        totalSets: 1,
        completedSets: 0,
        xpReward: 60,
        coinReward: 20,
        durationSeconds: 600,
        restSeconds: 0,
        levelAtStart: 1,
        claimed: false
      },
      {
        type: 'MEDITATION',
        title: 'Deep Breathing Focus',
        instructions: 'Practice focus breathing exercises.',
        totalSets: 1,
        completedSets: 0,
        xpReward: 50,
        coinReward: 15,
        durationSeconds: 300,
        restSeconds: 0,
        levelAtStart: 1,
        claimed: false
      },
      {
        type: 'WATER_INTAKE',
        title: 'Drink 8 Cups of Water',
        instructions: 'Log your hydration intake today.',
        totalSets: 8,
        completedSets: 0,
        xpReward: 40,
        coinReward: 10,
        durationSeconds: 0,
        restSeconds: 0,
        levelAtStart: 1,
        claimed: false
      },
      {
        type: 'WALKING',
        title: '5,000 Steps Routine',
        instructions: 'Track steps completed during the day.',
        totalSets: 1,
        completedSets: 0,
        xpReward: 70,
        coinReward: 25,
        durationSeconds: 1800,
        restSeconds: 0,
        levelAtStart: 1,
        claimed: false
      }
    ];
    
    const generatedQuests: DailyQuest[] = [];
    for (const t of templates) {
      const docId = Math.floor(Math.random() * 1000000);
      const fullQuest: DailyQuest = {
        ...t,
        attemptId: docId,
        startedAt: new Date().toISOString(),
        nextActionAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', firebaseUser.uid, 'daily_quests', docId.toString()), fullQuest);
      generatedQuests.push(fullQuest);
    }
    
    return generatedQuests;
  },
  completeExerciseSet: async (id: number) => {
    return await advanceQuest(id, 1);
  },
  submitCoding: async (id: number, answer: string) => {
    return await advanceQuest(id, 1, answer);
  },
  finishMeditation: async (id: number) => {
    return await advanceQuest(id, 1);
  },
  submitReading: async (id: number, answer: string) => {
    return await advanceQuest(id, 1, answer);
  },
  recordWaterIntake: async (id: number) => {
    return await advanceQuest(id, 1);
  },
  completeWalking: async (id: number) => {
    return await advanceQuest(id, 1);
  },
  analytics: async () => {
    if (IS_MOCK_FIREBASE) {
      const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
      const user = currentUserStr ? JSON.parse(currentUserStr) as User : {} as User;
      const questsStr = await AsyncStorage.getItem('@mock_daily_quests');
      const quests: DailyQuest[] = questsStr ? JSON.parse(questsStr) : [];
      const completedCount = quests.filter(q => q.claimed).length;

      const analytics: Analytics = {
        totalXp: user.xp + (user.level * 1000),
        totalTasks: quests.length,
        completionRate: quests.length > 0 ? Math.round((completedCount / quests.length) * 100) : 0,
        xpHistory: [100, 200, 350, user.xp],
        labels: ['Mon', 'Tue', 'Wed', 'Today'],
        level: user.level,
        streak: user.currentStreak,
        stats: user.stats
      };
      return analytics;
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('No authenticated user');
    
    const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
    const user = userSnap.data() as User;
    
    const questsRef = collection(db, 'users', firebaseUser.uid, 'daily_quests');
    const snap = await getDocs(questsRef);
    const quests = snap.docs.map(d => d.data() as DailyQuest);
    
    const completedCount = quests.filter(q => q.claimed).length;
    
    const analytics: Analytics = {
      totalXp: user.xp + (user.level * 1000),
      totalTasks: quests.length,
      completionRate: quests.length > 0 ? Math.round((completedCount / quests.length) * 100) : 0,
      xpHistory: [100, 200, 350, user.xp],
      labels: ['Mon', 'Tue', 'Wed', 'Today'],
      level: user.level,
      streak: user.currentStreak,
      stats: user.stats
    };
    return analytics;
  },
  achievements: async () => {
    if (IS_MOCK_FIREBASE) {
      const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
      if (!currentUserStr) return STATIC_ACHIEVEMENTS.map(a => ({ ...a, unlocked: false }));
      const profile = JSON.parse(currentUserStr) as User;
      const unlocked = (profile as any).unlockedAchievements || [];
      return STATIC_ACHIEVEMENTS.map(a => ({
        ...a,
        unlocked: unlocked.includes(a.code),
        unlockedAt: unlocked.includes(a.code) ? profile.joinedAt : undefined
      }));
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return STATIC_ACHIEVEMENTS.map(a => ({ ...a, unlocked: false }));
    
    const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!userSnap.exists()) return STATIC_ACHIEVEMENTS.map(a => ({ ...a, unlocked: false }));
    
    const profile = userSnap.data() as User;
    const unlocked = (profile as any).unlockedAchievements || [];
    
    return STATIC_ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked: unlocked.includes(a.code),
      unlockedAt: unlocked.includes(a.code) ? profile.joinedAt : undefined
    }));
  },
  skills: async () => {
    if (IS_MOCK_FIREBASE) {
      const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
      if (!currentUserStr) return STATIC_SKILLS.map(s => ({ ...s, unlocked: false, available: false }));
      const profile = JSON.parse(currentUserStr) as User;
      const unlocked = (profile as any).unlockedSkills || [];
      return STATIC_SKILLS.map(s => {
        const isPrereqMet = !s.prerequisiteCode || unlocked.includes(s.prerequisiteCode);
        return {
          ...s,
          unlocked: unlocked.includes(s.code),
          available: isPrereqMet && !unlocked.includes(s.code) && profile.statPoints >= s.pointCost
        };
      });
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return STATIC_SKILLS.map(s => ({ ...s, unlocked: false, available: false }));
    
    const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!userSnap.exists()) return STATIC_SKILLS.map(s => ({ ...s, unlocked: false, available: false }));
    
    const profile = userSnap.data() as User;
    const unlocked = (profile as any).unlockedSkills || [];
    
    return STATIC_SKILLS.map(s => {
      const isPrereqMet = !s.prerequisiteCode || unlocked.includes(s.prerequisiteCode);
      return {
        ...s,
        unlocked: unlocked.includes(s.code),
        available: isPrereqMet && !unlocked.includes(s.code) && profile.statPoints >= s.pointCost
      };
    });
  },
  unlockSkill: async (skillCode: string) => {
    if (IS_MOCK_FIREBASE) {
      const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
      if (!currentUserStr) throw new Error('User profile not found');
      const profile = JSON.parse(currentUserStr) as User;
      const skill = STATIC_SKILLS.find(s => s.code === skillCode);
      if (!skill) throw new Error('Skill not found');
      
      if (profile.statPoints < skill.pointCost) throw new Error('Insufficient points to unlock skill');
      const unlocked = (profile as any).unlockedSkills || [];
      if (unlocked.includes(skillCode)) throw new Error('Skill already unlocked');

      unlocked.push(skillCode);
      profile.statPoints -= skill.pointCost;
      (profile as any).unlockedSkills = unlocked;
      await saveMockUser(profile);
      return { ...skill, unlocked: true, available: false };
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('No authenticated user');
    
    const userRef = doc(db, 'users', firebaseUser.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) throw new Error('User profile not found');
    
    const profile = userSnap.data() as User;
    const skill = STATIC_SKILLS.find(s => s.code === skillCode);
    if (!skill) throw new Error('Skill not found');
    
    if (profile.statPoints < skill.pointCost) {
      throw new Error('Insufficient points to unlock skill');
    }
    
    const unlocked = (profile as any).unlockedSkills || [];
    if (unlocked.includes(skillCode)) throw new Error('Skill already unlocked');
    
    unlocked.push(skillCode);
    profile.statPoints -= skill.pointCost;
    (profile as any).unlockedSkills = unlocked;
    
    await setDoc(userRef, profile);
    
    return {
      id: skill.id,
      code: skill.code,
      name: skill.name,
      category: skill.category,
      pointCost: skill.pointCost,
      unlocked: true,
      available: false
    };
  },
  challenges: async () => {
    return STATIC_CHALLENGES;
  },
  notifications: async () => {
    if (IS_MOCK_FIREBASE) {
      const notifsStr = await AsyncStorage.getItem('@mock_notifications');
      return notifsStr ? JSON.parse(notifsStr) : [];
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return [];
    
    const notifsRef = collection(db, 'users', firebaseUser.uid, 'notifications');
    const snap = await getDocs(notifsRef);
    return snap.docs.map(d => d.data() as NotificationItem);
  },
  spendStat: async (stat: string) => {
    if (IS_MOCK_FIREBASE) {
      const currentUserStr = await AsyncStorage.getItem('@mock_current_user');
      if (!currentUserStr) throw new Error('User profile not found');
      const profile = JSON.parse(currentUserStr) as User;
      if (profile.statPoints <= 0) throw new Error('No points available');

      profile.statPoints -= 1;
      (profile.stats as any)[stat] = ((profile.stats as any)[stat] || 0) + 1;
      await saveMockUser(profile);
      return profile;
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('No authenticated user');
    
    const userRef = doc(db, 'users', firebaseUser.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) throw new Error('User profile not found');
    
    const profile = userSnap.data() as User;
    if (profile.statPoints <= 0) throw new Error('No points available');
    
    profile.statPoints -= 1;
    (profile.stats as any)[stat] = ((profile.stats as any)[stat] || 0) + 1;
    
    await setDoc(userRef, profile);
    return profile;
  }
};
