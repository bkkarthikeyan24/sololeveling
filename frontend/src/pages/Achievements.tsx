import { useEffect, useState } from 'react';
import { Medal } from 'lucide-react';
import { api } from '../services/api';
import { Achievement } from '../types/api';

export default function Achievements() {
  const [items, setItems] = useState<Achievement[]>([]);
  useEffect(() => { api.achievements().then(setItems); }, []);
  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-black">Achievements</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map(item => (
          <article key={item.code} className={`glass rounded-md p-5 ${item.unlocked ? 'shadow-neon' : 'opacity-60'}`}>
            <div className="flex items-start justify-between">
              <Medal className={item.unlocked ? 'text-cyan' : 'text-slate-500'} />
              <span className="text-sm text-violet">+{item.xpReward} XP</span>
            </div>
            <h2 className="mt-4 text-xl font-black">{item.name}</h2>
            <p className="mt-2 text-sm text-slate-300">{item.description}</p>
            <p className="mt-4 text-xs uppercase tracking-[.25em] text-slate-500">{item.unlocked ? 'Unlocked' : 'Locked'}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
