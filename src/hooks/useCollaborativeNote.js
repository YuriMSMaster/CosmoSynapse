
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export const useCollaborativeNote = (noteId) => {
  const [note, setNote] = useState(null);
  
  useEffect(() => {
    if (!noteId) return;

    // 1. Initial Fetch
    const fetchNote = async () => {
      const { data } = await supabase.from('notes').select('*').eq('id', noteId).single();
      if (data) setNote(data);
    };
    fetchNote();

    // 2. Realtime Subscription
    const channel = supabase
      .channel(`note-${noteId}`)
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'notes', 
        filter: `id=eq.${noteId}` 
      }, (payload) => {
        setNote(payload.new);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [noteId]);

  return note;
};
