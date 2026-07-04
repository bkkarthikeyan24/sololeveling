import { useEffect, useState } from 'react';
import { Swords } from 'lucide-react';
import { api } from '../services/api';
import { Challenge } from '../types/api';

export default function Challenges() {
  const [items, setItems] = useState<Challenge[]>([]);
  useEffect(() => { api.challenges().then(setItems); }, []);
  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-black">Boss Challenges</h1>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {items.map(item => {
          const pct = Math.round((item.progress / item.targetCount) * 100);
          return <article key={item.id} className="glass rounded-md p-5 shadow-violet">
            <Swords className="text-violet" />
            <h2 className="mt-4 text-xl font-black">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{item.description}</p>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-black/40"><div className="h-full bg-gradient-to-r from-violet to-cyan" style={{ width: `${pct}%` }} /></div>
            <p className="mt-3 text-sm text-slate-400">{item.progress}/{item.targetCount} clears - +{item.xpReward} XP</p>
          </article>;
        })}
      </div>
    </div>
  );
}
