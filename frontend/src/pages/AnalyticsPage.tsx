import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { api } from '../services/api';
import { Analytics } from '../types/api';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  useEffect(() => { api.analytics().then(setAnalytics); }, []);
  const xpData = analytics?.xpHistory.map((xp, index) => ({ name: analytics.labels[index] ?? `Run ${index + 1}`, xp })) ?? [];
  const statData = analytics ? Object.entries(analytics.stats).map(([stat, value]) => ({ stat, value })) : [];
  return (
    <div className="grid gap-6 p-4 md:p-8 xl:grid-cols-2">
      <section className="glass rounded-md p-5">
        <h1 className="text-2xl font-black">XP History</h1>
        <div className="mt-4 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={xpData}>
              <defs><linearGradient id="xp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#37d5ff" stopOpacity={0.8}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid stroke="#233047" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ background: '#101527', border: '1px solid rgba(255,255,255,.1)' }} />
              <Area type="monotone" dataKey="xp" stroke="#37d5ff" fill="url(#xp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="glass rounded-md p-5">
        <h2 className="text-2xl font-black">Stat Growth</h2>
        <div className="mt-4 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={statData}>
              <PolarGrid stroke="#233047" />
              <PolarAngleAxis dataKey="stat" stroke="#cbd5e1" />
              <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.45} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
