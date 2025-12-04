
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Calendar, Clock, Trophy, Target } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';

const Analytics = () => {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [totalTime, setTotalTime] = useState(0);
  const [noteCount, setNoteCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      // 1. Get Study Logs for Chart
      const { data: logs } = await supabase
        .from('study_logs')
        .select('created_at, duration_minutes')
        .eq('user_id', user.id)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()); // Last 7 days

      // Process for Chart
      const days = {};
      logs?.forEach(log => {
        const date = new Date(log.created_at).toLocaleDateString('pt-BR', { weekday: 'short' });
        days[date] = (days[date] || 0) + (log.duration_minutes || 0);
      });

      const chartData = Object.entries(days).map(([name, minutes]) => ({ name, minutes }));
      setData(chartData);
      setTotalTime(logs?.reduce((acc, cur) => acc + (cur.duration_minutes || 0), 0) || 0);

      // 2. Get Total Notes
      const { count } = await supabase.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
      setNoteCount(count || 0);
    };

    fetchData();
  }, [user]);

  return (
    <>
      <Helmet><title>Analytics - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-main mb-8">Painel de Performance</h1>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <StatsCard icon={<Clock />} title="Minutos Estudados (7d)" value={totalTime} color="cyan" />
              <StatsCard icon={<Calendar />} title="Notas Criadas" value={noteCount} color="purple" />
              <StatsCard icon={<Trophy />} title="Conquistas" value="4" color="amber" />
              <StatsCard icon={<Target />} title="Foco Médio" value="25m" color="green" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Activity Chart */}
              <div className="bg-card border border-theme p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-bold text-main mb-4">Atividade Semanal</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                      <XAxis dataKey="name" stroke="#888888" />
                      <YAxis stroke="#888888" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#242529', border: '1px solid #333' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Bar dataKey="minutes" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Progress Line */}
              <div className="bg-card border border-theme p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-bold text-main mb-4">Tendência de Aprendizado</h3>
                <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="name" stroke="#888888" />
                      <YAxis stroke="#888888" />
                      <Tooltip contentStyle={{ backgroundColor: '#242529' }} />
                      <Line type="monotone" dataKey="minutes" stroke="#8b5cf6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </>
  );
};

export default Analytics;
