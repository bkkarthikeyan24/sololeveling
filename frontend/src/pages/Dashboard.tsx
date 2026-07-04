import { useEffect, useState } from 'react';
import { Award, Flame, Shield, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Analytics, DailyQuest, NotificationItem, User } from '../types/api';
import StatCard from '../components/StatCard';

type ClaimResult = { quest: DailyQuest; user: User; levelUp: boolean; unlockedAchievements: string[] };

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [quests, setQuests] = useState<DailyQuest[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [levelUp, setLevelUp] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [tick, setTick] = useState(Date.now());

  useEffect(() => {
    Promise.all([api.dailyQuests(), api.analytics(), api.notifications()]).then(([q, a, n]) => {
      setQuests(q);
      setAnalytics(a);
      setNotifications(n);
    });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function applyClaim(id: number, action: () => Promise<ClaimResult>) {
    setErrors(current => ({ ...current, [id]: '' }));
    try {
      const result = await action();
      setUser(result.user);
      setQuests(current => current.map(q => (q.attemptId === id ? result.quest : q)));
      if (result.levelUp) {
        setLevelUp(true);
        setTimeout(() => setLevelUp(false), 2200);
      }
      const [a, n] = await Promise.all([api.analytics(), api.notifications()]);
      setAnalytics(a);
      setNotifications(n);
    } catch (err) {
      setErrors(current => ({ ...current, [id]: err instanceof Error ? err.message : 'Quest verification failed' }));
    }
  }

  function secondsLeft(quest: DailyQuest) {
    return Math.max(0, Math.ceil((new Date(quest.nextActionAt).getTime() - tick) / 1000));
  }

  function format(seconds: number) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function questAction(quest: DailyQuest) {
    const left = secondsLeft(quest);
    const disabled = quest.claimed || (quest.type !== 'CODING' && left > 0);
    if (quest.claimed) return <button disabled className="rounded-md bg-slate-700 px-4 py-2 font-bold text-slate-400">Cleared</button>;
    if (quest.type === 'EXERCISE') {
      return (
        <button disabled={disabled} onClick={() => applyClaim(quest.attemptId, () => api.completeExerciseSet(quest.attemptId))} className="rounded-md bg-cyan px-4 py-2 font-bold text-void disabled:bg-slate-700 disabled:text-slate-400">
          {left > 0 ? format(left) : quest.completedSets + 1 >= quest.totalSets ? 'Claim XP' : 'Complete Set'}
        </button>
      );
    }
    if (quest.type === 'WATER_INTAKE') {
      return (
        <button disabled={disabled} onClick={() => applyClaim(quest.attemptId, () => api.recordWaterIntake(quest.attemptId))} className="rounded-md bg-cyan px-4 py-2 font-bold text-void disabled:bg-slate-700 disabled:text-slate-400">
          {quest.completedSets + 1 >= quest.totalSets ? 'Claim XP' : 'Drink Cup'}
        </button>
      );
    }
    if (quest.type === 'WALKING') {
      return (
        <button disabled={disabled} onClick={() => applyClaim(quest.attemptId, () => api.completeWalking(quest.attemptId))} className="rounded-md bg-cyan px-4 py-2 font-bold text-void disabled:bg-slate-700 disabled:text-slate-400">
          Complete Walk
        </button>
      );
    }
    if (quest.type === 'MEDITATION') {
      return (
        <button disabled={disabled} onClick={() => applyClaim(quest.attemptId, () => api.finishMeditation(quest.attemptId))} className="rounded-md bg-cyan px-4 py-2 font-bold text-void disabled:bg-slate-700 disabled:text-slate-400">
          {left > 0 ? format(left) : 'Finish'}
        </button>
      );
    }
    const submit = quest.type === 'CODING'
      ? () => api.submitCoding(quest.attemptId, answers[quest.attemptId] ?? '')
      : () => api.submitReading(quest.attemptId, answers[quest.attemptId] ?? '');
    return (
      <button disabled={disabled} onClick={() => applyClaim(quest.attemptId, submit)} className="rounded-md bg-cyan px-4 py-2 font-bold text-void disabled:bg-slate-700 disabled:text-slate-400">
        {quest.type === 'READING' && left > 0 ? format(left) : 'Submit'}
      </button>
    );
  }

  function questDetails(quest: DailyQuest) {
    let progress = quest.totalSets > 1 ? `${quest.completedSets}/${quest.totalSets} sets` : `Level ${quest.levelAtStart}`;
    if (quest.type === 'WATER_INTAKE') {
      progress = `${quest.completedSets}/${quest.totalSets} cups`;
    }
    return (
      <>
        <p className="mt-2 text-sm text-slate-400">{quest.instructions}</p>
        {quest.prompt && <p className="mt-3 rounded-md border border-white/10 bg-black/20 p-3 text-sm text-slate-300">{quest.prompt}</p>}
        {quest.readingBody && <p className="mt-3 rounded-md border border-white/10 bg-black/20 p-3 text-sm text-slate-300">{quest.readingBody}</p>}
        {quest.quizQuestion && <p className="mt-2 text-sm text-violet">{quest.quizQuestion}</p>}
        {(quest.type === 'CODING' || quest.type === 'READING') && !quest.claimed && (
          <input
            className="mt-3 w-full rounded-md border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none"
            placeholder={quest.type === 'CODING' ? 'Submit answer' : 'Quiz answer'}
            value={answers[quest.attemptId] ?? ''}
            onChange={e => setAnswers(current => ({ ...current, [quest.attemptId]: e.target.value }))}
          />
        )}
        <div className="mt-3 flex flex-wrap gap-3 text-xs uppercase tracking-[.2em] text-violet">
          <span>{progress}</span>
          <span>+{quest.xpReward} XP</span>
          <span>+{quest.coinReward} coins</span>
        </div>
        {errors[quest.attemptId] && <p className="mt-3 rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{errors[quest.attemptId]}</p>}
      </>
    );
  }

  const xpPercent = user ? Math.round((user.xp / user.nextLevelXp) * 100) : 0;

  return (
    <div className="p-4 md:p-8">
      {levelUp && <div className="fixed inset-0 z-30 grid place-items-center bg-void/70 backdrop-blur-sm"><div className="animate-levelFlash text-center"><p className="text-cyan">SYSTEM NOTICE</p><h2 className="text-5xl font-black text-white">LEVEL UP</h2></div></div>}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_.9fr]">
        <div className="glass scanline rounded-md p-6 shadow-neon">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[.3em] text-cyan">Current Rank {user?.rank}</p>
              <h1 className="mt-2 text-4xl font-black">Level {user?.level} Hunter</h1>
              <p className="mt-2 max-w-2xl text-slate-300">Daily actions convert into XP, stats, skills, streaks, and measurable momentum.</p>
            </div>
            <div className="grid h-28 w-28 place-items-center rounded-md border border-cyan/30 bg-cyan/10 text-4xl font-black text-cyan shadow-neon">{user?.rank}</div>
          </div>
          <div className="mt-8">
            <div className="mb-2 flex justify-between text-sm text-slate-300"><span>XP</span><span>{user?.xp}/{user?.nextLevelXp}</span></div>
            <div className="h-4 overflow-hidden rounded-full bg-black/40"><div className="h-full bg-gradient-to-r from-cyan to-violet transition-all" style={{ width: `${xpPercent}%` }} /></div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Streak" value={`${user?.currentStreak ?? 0}d`} icon={<Flame />} tone="amber" />
          <StatCard label="Stat Points" value={user?.statPoints ?? 0} icon={<Zap />} />
          <StatCard label="Tasks Done" value={analytics?.totalTasks ?? 0} icon={<Award />} tone="violet" />
          <StatCard label="Coins" value={user?.coins ?? 0} icon={<Shield />} />
        </div>
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <div className="glass rounded-md p-5">
          <h2 className="text-xl font-black">Daily Quests</h2>
          <div className="mt-4 space-y-3">
            {quests.map(quest => (
              <div key={quest.attemptId} className="flex flex-col gap-3 rounded-md border border-white/10 bg-black/20 p-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{quest.title}</p>
                  {questDetails(quest)}
                </div>
                <div className="md:pt-1">{questAction(quest)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-md p-5">
          <h2 className="text-xl font-black">System Alerts</h2>
          <div className="mt-4 space-y-3">
            {notifications.length === 0 && <p className="text-sm text-slate-400">No alerts yet. Complete quests to trigger system events.</p>}
            {notifications.map(item => <div key={item.id} className="rounded-md border border-violet/20 bg-violet/10 p-3"><p className="font-bold text-violet">{item.title}</p><p className="text-sm text-slate-300">{item.message}</p></div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
