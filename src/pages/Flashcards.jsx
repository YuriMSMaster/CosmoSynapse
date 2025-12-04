
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { RotateCw, Plus, Brain, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/Sidebar';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const Flashcards = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form State
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [notesList, setNotesList] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');

  useEffect(() => {
    if (!user) return;
    fetchCards();
    fetchNotes();
  }, [user]);

  const fetchNotes = async () => {
    const { data } = await supabase.from('notes').select('id, title').eq('user_id', user.id);
    setNotesList(data || []);
    if (data && data.length > 0) setSelectedNoteId(data[0].id);
  };

  const fetchCards = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('flashcards')
      .select('*, notes(title)')
      .lte('next_review', new Date().toISOString())
      .order('next_review', { ascending: true });
    
    setCards(data || []);
    setLoading(false);
  };

  const handleCreateCard = async () => {
    if (!newFront || !newBack || !selectedNoteId) {
      toast({ title: "Campos obrigatórios", description: "Preencha frente, verso e escolha uma nota.", variant: "destructive" });
      return;
    }

    const { error } = await supabase.from('flashcards').insert([{
      note_id: selectedNoteId,
      front: newFront,
      back: newBack,
      next_review: new Date().toISOString(),
      difficulty: 0
    }]);

    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso", description: "Flashcard criado manualmente." });
      setNewFront('');
      setNewBack('');
      setShowForm(false);
      fetchCards();
    }
  };

  const handleRate = async (difficulty) => {
    const card = cards[currentIndex];
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + (difficulty === 'hard' ? 1 : difficulty === 'good' ? 3 : 7));

    await supabase.from('flashcards').update({ next_review: nextDate.toISOString() }).eq('id', card.id);
    
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setTimeout(() => setCurrentIndex(c => c + 1), 300);
    } else {
      toast({ title: "Sessão Completa!", description: "Você revisou todos os cards por hoje." });
      setCards([]);
    }
  };

  return (
    <>
      <Helmet><title>Flashcards - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8 flex flex-col items-center min-h-screen overflow-y-auto">
          <div className="max-w-xl w-full mt-10">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-main">Flashcards</h1>
              <Button onClick={() => setShowForm(!showForm)} variant="outline" className="text-main border-theme hover:bg-card">
                {showForm ? <Trash2 className="mr-2 w-4 h-4"/> : <Plus className="mr-2 w-4 h-4"/>} 
                {showForm ? 'Cancelar' : 'Novo Card'}
              </Button>
            </div>

            {showForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-card border border-theme rounded-xl p-6 mb-8 shadow-lg overflow-hidden">
                <h3 className="font-bold text-main mb-4">Criar Card Manualmente</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-muted">Nota Relacionada</label>
                    <select 
                      value={selectedNoteId} 
                      onChange={(e) => setSelectedNoteId(e.target.value)}
                      className="w-full bg-main border border-theme rounded p-2 text-main text-sm"
                    >
                      {notesList.map(n => <option key={n.id} value={n.id}>{n.title}</option>)}
                    </select>
                  </div>
                  <div>
                     <label className="text-xs text-muted">Frente (Pergunta)</label>
                     <input value={newFront} onChange={e => setNewFront(e.target.value)} className="w-full bg-main border border-theme rounded p-2 text-main"/>
                  </div>
                  <div>
                     <label className="text-xs text-muted">Verso (Resposta)</label>
                     <input value={newBack} onChange={e => setNewBack(e.target.value)} className="w-full bg-main border border-theme rounded p-2 text-main"/>
                  </div>
                  <Button onClick={handleCreateCard} className="w-full bg-cyan-500 hover:bg-cyan-600 text-white mt-2">
                    <Save className="w-4 h-4 mr-2"/> Salvar Card
                  </Button>
                </div>
              </motion.div>
            )}

            {loading ? (
               <div className="text-center py-20"><RotateCw className="animate-spin w-10 h-10 mx-auto text-cyan-500"/></div>
            ) : cards.length > 0 ? (
              <>
                <div className="relative perspective-1000 h-80 w-full cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
                  <motion.div 
                    initial={false}
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.6, type: "spring" }}
                    className="w-full h-full relative preserve-3d"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Front */}
                    <div 
                      className="absolute inset-0 bg-card border-2 border-theme rounded-xl p-8 flex flex-col items-center justify-center shadow-2xl backface-hidden"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                       <span className="absolute top-4 left-4 text-xs text-muted uppercase tracking-wider">Pergunta</span>
                       <h3 className="text-2xl font-bold text-center text-main select-none">{cards[currentIndex].front}</h3>
                       <p className="mt-4 text-xs text-cyan-500 absolute bottom-4">De: {cards[currentIndex].notes?.title}</p>
                    </div>
                    
                    {/* Back */}
                    <div 
                      className="absolute inset-0 bg-indigo-900 border-2 border-indigo-500 rounded-xl p-8 flex flex-col items-center justify-center shadow-2xl backface-hidden" 
                      style={{ transform: "rotateY(180deg)", backfaceVisibility: 'hidden' }}
                    >
                       <span className="absolute top-4 left-4 text-xs text-indigo-200 uppercase tracking-wider">Resposta</span>
                       <h3 className="text-xl text-center text-white font-medium select-none">{cards[currentIndex].back}</h3>
                    </div>
                  </motion.div>
                </div>
                
                {isFlipped && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center gap-4 mt-8">
                    <Button onClick={(e) => { e.stopPropagation(); handleRate('hard'); }} className="bg-red-500 hover:bg-red-600 text-white w-32 border-none">Difícil</Button>
                    <Button onClick={(e) => { e.stopPropagation(); handleRate('good'); }} className="bg-blue-500 hover:bg-blue-600 text-white w-32 border-none">Bom</Button>
                    <Button onClick={(e) => { e.stopPropagation(); handleRate('easy'); }} className="bg-green-500 hover:bg-green-600 text-white w-32 border-none">Fácil</Button>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="text-center py-20 bg-card rounded-lg border border-theme">
                <Brain className="w-16 h-16 mx-auto text-muted mb-4 opacity-50"/>
                <p className="text-muted">Sem cards para revisão hoje.</p>
                {!showForm && <p className="text-sm text-cyan-500 mt-2 cursor-pointer" onClick={() => setShowForm(true)}>Criar um novo card?</p>}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default Flashcards;
