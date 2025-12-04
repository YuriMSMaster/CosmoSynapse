
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Plus, Map, BookOpen, Target, Zap, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import RecentNotes from '@/components/RecentNotes';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useAppContext } from '@/contexts/AppContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useAppContext();
  const [stats, setStats] = useState({
    totalNotes: 0,
    connections: 0,
    studySessions: 0,
    streak: 0
  });

  useEffect(() => {
    if (!user) return;

    const loadStats = async () => {
      try {
        const { count, error } = await supabase
          .from('notes')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (!error) {
          setStats(prev => ({
            ...prev,
            totalNotes: count || 0,
            connections: Math.floor((count || 0) * 1.5), // Simulated for now
          }));
        }
      } catch (err) {
        console.error("Error loading stats:", err);
      }
    };

    loadStats();
  }, [user]);

  return (
    <>
      <Helmet>
        <title>{t('dashboard')} - CosmoSynapse</title>
      </Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-main mb-2">{t('dashboard')}</h1>
                  <p className="text-muted">Bem-vindo de volta ao seu universo de conhecimento.</p>
                </div>
                <Button
                  onClick={() => navigate('/notes/new')}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" /> {t('new_note')}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard icon={<FileText className="w-6 h-6" />} title="Total de Notas" value={stats.totalNotes} color="cyan" />
                <StatsCard icon={<Zap className="w-6 h-6" />} title="Conexões Neurais" value={stats.connections} color="purple" />
                <StatsCard icon={<BookOpen className="w-6 h-6" />} title="Sessões" value={stats.studySessions} color="green" />
                <StatsCard icon={<Target className="w-6 h-6" />} title="Streak Dias" value={stats.streak} color="amber" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div onClick={() => navigate('/mindmap')} className="bg-card border border-theme p-6 rounded-lg cursor-pointer hover:border-cyan-500/50 transition-all shadow-sm hover:shadow-md">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-cyan-500/20 rounded-lg"><Map className="w-6 h-6 text-cyan-500"/></div>
                     <div><h3 className="text-lg font-bold text-main">{t('mind_map')}</h3><p className="text-xs text-muted">Visualize seu conhecimento</p></div>
                  </div>
                </div>
                 <div onClick={() => navigate('/review')} className="bg-card border border-theme p-6 rounded-lg cursor-pointer hover:border-purple-500/50 transition-all shadow-sm hover:shadow-md">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-purple-500/20 rounded-lg"><BookOpen className="w-6 h-6 text-purple-500"/></div>
                     <div><h3 className="text-lg font-bold text-main">{t('review')}</h3><p className="text-xs text-muted">Modo de estudo focado</p></div>
                  </div>
                </div>
                 <div onClick={() => navigate('/reports')} className="bg-card border border-theme p-6 rounded-lg cursor-pointer hover:border-green-500/50 transition-all shadow-sm hover:shadow-md">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-green-500/20 rounded-lg"><FileText className="w-6 h-6 text-green-500"/></div>
                     <div><h3 className="text-lg font-bold text-main">{t('reports')}</h3><p className="text-xs text-muted">Análise de progresso</p></div>
                  </div>
                </div>
              </div>

              <RecentNotes />
            </motion.div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Dashboard;
