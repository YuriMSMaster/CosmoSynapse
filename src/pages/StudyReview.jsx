
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Brain, ArrowRight, ArrowLeft, Sparkles, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/Sidebar';
import { useAppContext } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const StudyReview = () => {
  const { speakText, seniorMode } = useAppContext();
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    if (!user) return;
    const fetchNotes = async () => {
      const { data } = await supabase.from('notes').select('*').eq('user_id', user.id);
      if (data) setNotes(data);
    };
    fetchNotes();
  }, [user]);

  const currentNote = notes[currentIndex];

  return (
    <>
      <Helmet><title>Revisão - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className={`font-bold text-main ${seniorMode ? 'text-4xl' : 'text-3xl'}`}>Revisão</h1>
              <div className="flex gap-2">
                 <Button onClick={() => setCurrentIndex(c => Math.max(0, c - 1))} disabled={currentIndex === 0} variant="outline"><ArrowLeft /></Button>
                 <span className="text-muted px-2">{notes.length > 0 ? `${currentIndex + 1} / ${notes.length}` : '0 / 0'}</span>
                 <Button onClick={() => setCurrentIndex(c => Math.min(notes.length - 1, c + 1))} disabled={currentIndex === notes.length - 1} variant="outline"><ArrowRight /></Button>
              </div>
            </div>

            {currentNote ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-card border border-theme rounded-lg p-8 shadow-xl">
                  <div className="flex justify-between mb-6">
                    <span className="px-3 py-1 bg-cyan-500/20 text-cyan-500 rounded-full">{currentNote.category}</span>
                    <Button variant="ghost" size="icon" onClick={() => speakText(currentNote.content)}><Volume2 className="text-cyan-500" /></Button>
                  </div>
                  <h2 className="text-2xl font-bold text-main mb-6">{currentNote.title}</h2>
                  <div className={`text-muted whitespace-pre-wrap ${seniorMode ? 'text-xl' : 'text-base'}`}>{currentNote.content}</div>
                </div>
                <div className="bg-card border border-theme rounded-lg p-6">
                  <div className="flex gap-2 mb-4"><Sparkles className="text-cyan-500" /> <h3 className="font-bold text-main">Bloom's Taxonomy</h3></div>
                  <ul className="space-y-2 text-sm text-muted"><li>• Lembrar: Definições.</li><li>• Entender: Resumo.</li><li>• Aplicar: Prática.</li></ul>
                </div>
              </div>
            ) : (
               <div className="text-center py-20 text-muted"><Brain className="w-16 h-16 mx-auto mb-4 opacity-50" /><p>Carregando ou sem notas...</p></div>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default StudyReview;
