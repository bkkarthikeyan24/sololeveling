import { FormEvent, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../services/api';
import { Quest } from '../types/api';

export default function Quests() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [form, setForm] = useState({ title: '', description: '', xpReward: 25, statType: 'discipline' });
  useEffect(() => { api.quests().then(setQuests); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const quest = await api.createQuest(form);
    setQuests([quest, ...quests]);
    setForm({ title: '', description: '', xpReward: 25, statType: 'discipline' });
  }

  return (
    <div className="grid gap-6 p-4 md:grid-cols-[.8fr_1.2fr] md:p-8">
      <form onSubmit={submit} className="glass rounded-md p-5">
        <h1 className="text-2xl font-black">Create Quest</h1>
        <input required placeholder="Quest title" className="mt-5 w-full rounded-md border border-white/10 bg-black/25 px-3 py-3 outline-none" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <textarea placeholder="Description" className="mt-3 h-28 w-full rounded-md border border-white/10 bg-black/25 px-3 py-3 outline-none" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <input type="number" min={0} max={35} className="rounded-md border border-white/10 bg-black/25 px-3 py-3 outline-none" value={form.xpReward} onChange={e => setForm({ ...form, xpReward: Number(e.target.value) })} />
          <select className="rounded-md border border-white/10 bg-black/25 px-3 py-3 outline-none" value={form.statType} onChange={e => setForm({ ...form, statType: e.target.value })}>
            {['strength', 'discipline', 'intelligence', 'health', 'focus'].map(stat => <option key={stat}>{stat}</option>)}
          </select>
        </div>
        <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-cyan px-4 py-3 font-black text-void"><Plus className="h-5 w-5" /> Add Quest</button>
      </form>
      <div className="glass rounded-md p-5">
        <h2 className="text-2xl font-black">Quest Log</h2>
        <div className="mt-4 grid gap-3">
          {quests.map(q => <div key={q.id} className="rounded-md border border-white/10 bg-black/20 p-4"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">{q.title}</h3><span className="text-cyan">+{q.xpReward} XP</span></div><p className="mt-1 text-sm text-slate-400">{q.description}</p><p className="mt-3 text-xs uppercase tracking-[.2em] text-violet">{q.statType}</p></div>)}
        </div>
      </div>
    </div>
  );
}
