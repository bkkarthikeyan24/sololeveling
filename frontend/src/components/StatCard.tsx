import { ReactNode } from 'react';

export default function StatCard({ label, value, icon, tone = 'cyan' }: { label: string; value: ReactNode; icon?: ReactNode; tone?: 'cyan' | 'violet' | 'amber' }) {
  const color = tone === 'violet' ? 'text-violet' : tone === 'amber' ? 'text-ember' : 'text-cyan';
  return (
    <div className="glass rounded-md p-4 shadow-neon">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className={color}>{icon}</div>
      </div>
      <div className="mt-3 text-2xl font-black">{value}</div>
    </div>
  );
}
