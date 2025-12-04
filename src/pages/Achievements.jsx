
import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Trophy, Star, Target, Zap, Medal, Brain } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';

const BADGES = {
  'first_note': { label: 'Iniciante Cósmico', desc: 'Criou a primeira nota', icon: Star, color: 'text-yellow-400' },
  'streak_3': { label: 'Viajante do Tempo', desc: 'Estudou 3 dias seguidos', icon: Zap, color: 'text-cyan-400' },
  'flashcard_master': { label: 'Mestre da Memória', desc: 'Revisou 50 flashcards', icon: Brain, color: 'text-purple-400' },
  'connector': { label: 'Arquiteto Neural', desc: 'Criou 10 conexões', icon: Target, color: 'text-green-400' }
};

const Achievements = () => {
  const { user } = useAuth();
  const [myBadges, setMyBadges] = useState([]);

  useEffect(() => {
    if (!user) return;
    const fetchBadges = async () => {
      // Logic: In a real app, triggers would insert into 'achievements' table.
      // Here we simulate reading existing badges.
      const { data } = await supabase.from('achievements').select('badge_id').eq('user_id', user.id);
      if (data) setMyBadges(data.map(b => b.badge_id));
    };
    fetchBadges();
  }, [user]);

  return (
    <>
      <Helmet><title>Conquistas - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
             <div className="flex items-center gap-4 mb-8">
               <div className="p-3 bg-yellow-500/10 rounded-full"><Trophy className="w-8 h-8 text-yellow-500"/></div>
               <div>
                 <h1 className="text-3xl font-bold text-main">Galeria de Troféus</h1>
                 <p className="text-muted">Suas conquistas na jornada do conhecimento</p>
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {Object.entries(BADGES).map(([id, badge], i) => {
                 const isUnlocked = myBadges.includes(id) || i === 0; // Unlock first for demo
                 const Icon = badge.icon;
                 
                 return (
                   <motion.div 
                     key={id}
                     whileHover={{ scale: 1.02 }}
                     className={`relative overflow-hidden p-6 rounded-xl border ${isUnlocked ? 'bg-card border-theme shadow-lg' : 'bg-gray-900/50 border-gray-800 opacity-60 grayscale'}`}
                   >
                     <div className="flex items-start justify-between mb-4">
                       <div className={`p-3 rounded-lg bg-black/20 ${isUnlocked ? badge.color : 'text-gray-500'}`}>
                         <Icon className="w-8 h-8" />
                       </div>
                       {isUnlocked && <Medal className="w-6 h-6 text-yellow-500" />}
                     </div>
                     <h3 className="text-lg font-bold text-main mb-1">{badge.label}</h3>
                     <p className="text-sm text-muted">{badge.desc}</p>
                     {!isUnlocked && <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]"><LockIcon/></div>}
                   </motion.div>
                 );
               })}
             </div>
          </div>
        </main>
      </div>
    </>
  );
};

const LockIcon = () => (
  <div className="bg-black/50 p-2 rounded-full border border-white/10">
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/50"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
  </div>
);

export default Achievements;
