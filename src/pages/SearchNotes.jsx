
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Search, Filter, Calendar, Tag, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';

const SearchNotes = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) return;
    const doSearch = async () => {
      setLoading(true);
      let dbQuery = supabase.from('notes').select('*').eq('user_id', user.id);
      
      if (query) {
        dbQuery = dbQuery.ilike('title', `%${query}%`); 
      }

      if (filter === 'recent') {
        dbQuery = dbQuery.order('created_at', { ascending: false });
      } else {
        dbQuery = dbQuery.order('title', { ascending: true });
      }

      const { data } = await dbQuery;
      setResults(data || []);
      setLoading(false);
    };

    const debounce = setTimeout(doSearch, 500);
    return () => clearTimeout(debounce);
  }, [query, filter, user]);

  return (
    <>
      <Helmet><title>Buscar - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-4 lg:p-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-main mb-6">Explorar Conhecimento</h1>
            
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3.5 text-muted w-5 h-5" />
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por título, conteúdo ou tags..." 
                  className="w-full pl-10 pr-4 py-3 bg-card border border-theme rounded-lg text-main placeholder-muted outline-none focus:border-cyan-500 shadow-sm"
                />
              </div>
              <select 
                value={filter} 
                onChange={(e) => setFilter(e.target.value)}
                className="bg-card border border-theme rounded-lg px-4 py-3 text-main outline-none shadow-sm focus:border-cyan-500"
              >
                <option value="all">Todos</option>
                <option value="recent">Recentes</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-10"><Loader2 className="animate-spin w-8 h-8 mx-auto text-cyan-500"/></div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {results.length === 0 ? (
                  <div className="text-center py-10 text-muted">
                    <Search className="w-12 h-12 mx-auto mb-3 opacity-20"/>
                    <p>Nenhum resultado encontrado.</p>
                  </div>
                ) : (
                  results.map((note, i) => (
                    <motion.div 
                      key={note.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => navigate(`/notes/${note.id}`)} // Ideally edit route
                      className="bg-card p-6 rounded-lg border border-theme hover:border-cyan-500 cursor-pointer group shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-main group-hover:text-cyan-500 transition-colors">{note.title}</h3>
                          <p className="text-muted line-clamp-2 mt-1">{note.content}</p>
                        </div>
                        <span className="text-xs bg-cyan-500/10 text-cyan-500 px-2 py-1 rounded-full font-medium border border-cyan-500/20">{note.category}</span>
                      </div>
                      <div className="mt-4 flex gap-3 text-xs text-muted">
                         <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(note.created_at).toLocaleDateString()}</span>
                         {note.tags && note.tags.map(t => <span key={t} className="flex items-center gap-1"><Tag className="w-3 h-3"/> {t}</span>)}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default SearchNotes;
