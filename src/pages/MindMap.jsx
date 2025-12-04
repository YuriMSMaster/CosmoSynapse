
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/Sidebar';
import MindMapCanvas from '@/components/MindMapCanvas';
import { useAppContext } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const MindMap = () => {
  const { categories } = useAppContext();
  const { user } = useAuth();
  const [zoom, setZoom] = useState(1);
  const [nodes, setNodes] = useState([]);

  useEffect(() => {
    if (!user) return;

    const fetchNodes = async () => {
      const { data: notes } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id);

      if (!notes) return;

      // Galaxy Logic (same as before but using DB data)
      const categoryCenters = {};
      categories.forEach((cat, i) => {
        const angle = (i / categories.length) * 2 * Math.PI;
        const radius = 300;
        categoryCenters[cat] = { x: 400 + Math.cos(angle) * radius, y: 300 + Math.sin(angle) * radius };
      });
      categoryCenters['Sem Categoria'] = { x: 400, y: 300 };

      const generatedNodes = notes.map((note) => {
        const center = categoryCenters[note.category] || categoryCenters['Sem Categoria'] || { x: 400, y: 300 };
        const offsetX = (Math.random() - 0.5) * 150;
        const offsetY = (Math.random() - 0.5) * 150;
        return {
          id: note.id,
          label: note.title,
          category: note.category,
          x: center.x + offsetX,
          y: center.y + offsetY,
          color: getCategoryColor(note.category),
          shape: note.shape || 'circle'
        };
      });
      setNodes(generatedNodes);
    };

    fetchNodes();
  }, [user, categories]);

  const getCategoryColor = (category) => {
    let hash = 0;
    for (let i = 0; i < category.length; i++) hash = category.charCodeAt(i) + ((hash << 5) - hash);
    return `hsl(${Math.abs(hash % 360)}, 70%, 60%)`;
  };

  return (
    <>
      <Helmet><title>Mapa Mental - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-black">
        <Sidebar />
        <main className="flex-1 relative overflow-hidden">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
             <Button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))} size="icon"><ZoomOut /></Button>
             <Button onClick={() => setZoom(1)} size="icon"><Maximize2 /></Button>
             <Button onClick={() => setZoom(z => Math.min(z + 0.2, 3))} size="icon"><ZoomIn /></Button>
          </div>
          <div className="w-full h-full bg-black">
             <MindMapCanvas nodes={nodes} setNodes={setNodes} zoom={zoom} />
          </div>
        </main>
      </div>
    </>
  );
};

export default MindMap;
