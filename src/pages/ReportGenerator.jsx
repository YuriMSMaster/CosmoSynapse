
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { FileBarChart, Loader2, PieChart as PieIcon, AlignLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/Sidebar';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip } from 'recharts';

const ReportGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const { user } = useAuth();

  const generateReport = async () => {
    if (!user) return;
    setLoading(true);
    setStats(null);
    
    try {
      const { data: notes } = await supabase
        .from('notes')
        .select('title, category, content, created_at')
        .eq('user_id', user.id);

      if (!notes || notes.length === 0) {
        setStats({ empty: true });
        return;
      }

      // 1. Category Breakdown
      const categories = {};
      notes.forEach(n => {
        categories[n.category] = (categories[n.category] || 0) + 1;
      });
      const pieData = Object.entries(categories).map(([name, value]) => ({ name, value }));

      // 2. Activity (Notes per day - simplified for report)
      const totalNotes = notes.length;
      const totalChars = notes.reduce((acc, curr) => acc + (curr.content?.length || 0), 0);
      const avgLength = Math.round(totalChars / totalNotes);

      setStats({
        pieData,
        totalNotes,
        avgLength,
        lastNote: notes[notes.length - 1]
      });

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <>
      <Helmet><title>Relatórios - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-main">Relatórios de Estudo</h1>
              <Button onClick={generateReport} disabled={loading} className="bg-cyan-500 hover:bg-cyan-600 text-white">
                {loading ? <Loader2 className="animate-spin mr-2" /> : <FileBarChart className="mr-2" />} Gerar Estatísticas
              </Button>
            </div>
            
            {stats && !stats.empty && (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-card p-6 rounded-lg border border-theme shadow-md">
                     <h3 className="text-lg font-bold text-main mb-2 flex items-center gap-2"><AlignLeft className="w-5 h-5"/> Resumo Geral</h3>
                     <ul className="space-y-3 text-muted">
                        <li className="flex justify-between"><span>Total de Notas:</span> <span className="text-white font-bold">{stats.totalNotes}</span></li>
                        <li className="flex justify-between"><span>Tamanho Médio:</span> <span className="text-white font-bold">{stats.avgLength} caracteres</span></li>
                        <li className="flex justify-between"><span>Última Nota:</span> <span className="text-cyan-400 truncate max-w-[150px]">{stats.lastNote?.title}</span></li>
                     </ul>
                  </div>

                  <div className="bg-card p-6 rounded-lg border border-theme shadow-md flex flex-col items-center">
                     <h3 className="text-lg font-bold text-main mb-2 flex items-center gap-2 w-full"><PieIcon className="w-5 h-5"/> Distribuição por Categoria</h3>
                     <div className="w-full h-48">
                        <ResponsiveContainer width="100%" height="100%">
                           <PieChart>
                              <Pie data={stats.pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} fill="#8884d8" paddingAngle={5} dataKey="value">
                                 {stats.pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                 ))}
                              </Pie>
                              <RechartsTooltip contentStyle={{ backgroundColor: '#333', border: 'none', color: '#fff' }}/>
                           </PieChart>
                        </ResponsiveContainer>
                     </div>
                     <div className="flex flex-wrap justify-center gap-2 mt-2">
                        {stats.pieData.map((entry, index) => (
                           <div key={index} className="flex items-center text-xs text-muted">
                              <div className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                              {entry.name}
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            )}

            {stats?.empty && (
               <div className="bg-card border border-theme p-8 rounded-lg text-center text-muted">
                  <p>Nenhum dado encontrado para gerar relatório.</p>
               </div>
            )}

            {!stats && !loading && (
              <div className="text-center text-muted py-20 bg-card/30 rounded-lg border border-dashed border-theme">
                 Clique no botão acima para analisar seus dados de estudo.
              </div>
            )}

          </div>
        </main>
      </div>
    </>
  );
};

export default ReportGenerator;
