import { useEffect, useState } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { Skill } from '../types/api';
import { useAuth } from '../context/AuthContext';

export default function Skills() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<Skill[]>([]);
  useEffect(() => { api.skills().then(setSkills); }, []);
  async function unlock(code: string) {
    await api.unlockSkill(code);
    setSkills(await api.skills());
  }
  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between"><h1 className="text-3xl font-black">Skill Tree</h1><span className="rounded-md bg-cyan/10 px-3 py-2 text-cyan">{user?.statPoints ?? 0} points</span></div>
      
      <div className="mb-6 rounded-md border border-white/10 bg-black/20 p-5">
        <h2 className="font-bold text-cyan flex items-center gap-2"><Sparkles className="h-5 w-5" /> How to Unlock Skills</h2>
        <p className="mt-2 text-sm text-slate-300">
          Earn <strong>Stat Points (+3 per Level Up)</strong> by completing daily and custom quests. 
          Use your points to purchase skills below. Base skills (no prerequisites) are unlocked first, which makes advanced tier skills available to buy.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {['MIND', 'BODY', 'CAREER', 'DISCIPLINE'].map(category => (
          <section key={category} className="glass rounded-md p-4">
            <h2 className="text-xl font-black text-cyan">{category}</h2>
            <div className="mt-4 space-y-3">
              {skills.filter(s => s.category === category).map(skill => (
                <button key={skill.code} disabled={!skill.available} onClick={() => unlock(skill.code)} className={`w-full rounded-md border p-4 text-left transition ${skill.unlocked ? 'border-cyan bg-cyan/15' : skill.available ? 'border-violet/40 bg-violet/10 hover:shadow-violet' : 'border-white/10 bg-black/20 text-slate-500'}`}>
                  <div className="flex items-center justify-between"><span className="font-bold">{skill.name}</span>{skill.unlocked ? <Sparkles className="h-5 w-5 text-cyan" /> : <Lock className="h-5 w-5" />}</div>
                  <p className="mt-2 text-sm">Cost {skill.pointCost}</p>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
