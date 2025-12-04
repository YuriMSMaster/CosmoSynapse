
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, FileText, ShieldAlert } from 'lucide-react';

const PublicNote = () => {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNote = async () => {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id)
        .eq('is_public', true)
        .single();

      if (error) setError("Nota não encontrada ou privada.");
      else setNote(data);
      setLoading(false);
    };
    fetchNote();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white"><Loader2 className="animate-spin"/></div>;
  
  if (error) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-4">
      <ShieldAlert className="w-16 h-16 text-red-500 mb-4"/>
      <h1 className="text-2xl font-bold">Acesso Negado</h1>
      <p className="text-gray-400 mt-2">{error}</p>
    </div>
  );

  return (
    <>
      <Helmet><title>{note.title} - CosmoSynapse Public</title></Helmet>
      <div className="min-h-screen bg-[#1a1b1e] text-white p-8">
        <div className="max-w-3xl mx-auto bg-[#242529] border border-[#2d2e33] rounded-lg p-8 shadow-2xl">
          <div className="flex items-center gap-2 mb-6 text-cyan-500">
             <FileText className="w-6 h-6"/>
             <span className="uppercase tracking-widest text-xs font-bold">Nota Pública</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">{note.title}</h1>
          <div className="flex gap-2 mb-8">
            <span className="px-3 py-1 bg-gray-800 rounded-full text-sm">{note.category}</span>
            {note.tags?.map(t => <span key={t} className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-400">#{t}</span>)}
          </div>
          <div className="prose prose-invert max-w-none whitespace-pre-wrap text-lg leading-relaxed text-gray-300">
            {note.content}
          </div>
        </div>
        <footer className="text-center text-gray-500 mt-12 text-sm">
          Powered by CosmoSynapse
        </footer>
      </div>
    </>
  );
};

export default PublicNote;
