
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const RecentNotes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;
    const fetchNotes = async () => {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (data) setNotes(data);
      if (error) console.error("Error fetching notes:", error);
      setLoading(false);
    };
    fetchNotes();
  }, [user]);

  const handleDelete = async (id) => {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (!error) {
      setNotes(notes.filter(n => n.id !== id));
      toast({ title: "Nota excluída com sucesso" });
    } else {
      toast({ title: "Erro ao excluir", variant: "destructive" });
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted"><Loader2 className="w-6 h-6 animate-spin mx-auto"/></div>;
  }

  if (notes.length === 0) {
    return (
      <div className="bg-card border border-theme rounded-lg p-8 text-center">
        <FileText className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold text-main">Nenhuma nota encontrada</h3>
        <p className="text-sm text-muted mt-1">Comece criando sua primeira nota!</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-theme rounded-lg p-6">
      <h2 className="text-xl font-bold text-main mb-4">Notas Recentes</h2>
      <div className="space-y-3">
        {notes.map((note, index) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-4 bg-main border border-theme rounded-lg hover:border-cyan-500/50 transition-all flex justify-between items-start"
          >
            <div className="flex-1">
              <h3 className="text-main font-medium">{note.title}</h3>
              <p className="text-muted text-sm line-clamp-1 mt-1">{note.content}</p>
              <span className="text-xs text-cyan-500 mt-2 inline-block px-2 py-0.5 bg-cyan-500/10 rounded-full border border-cyan-500/20">
                {note.category}
              </span>
            </div>
            <button 
              onClick={() => handleDelete(note.id)} 
              className="text-muted hover:text-red-500 p-2 transition-colors"
              title="Excluir nota"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecentNotes;
