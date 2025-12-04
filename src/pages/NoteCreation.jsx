
import React, { useState, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { ArrowLeft, Mic, Save, Loader2, Download, Share2, StopCircle, FileAudio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import Sidebar from '@/components/Sidebar';
import { useAppContext } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { jsPDF } from "jspdf";
import { saveAs } from 'file-saver';

const NoteCreation = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { categories } = useAppContext();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(categories[0] || '');
  const [tags, setTags] = useState('');
  const [selectedShape, setSelectedShape] = useState('circle');
  const [isPublic, setIsPublic] = useState(false);
  
  const [saveLoading, setSaveLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioAttachments, setAudioAttachments] = useState([]);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // --- Audio Recording ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        handleAudioUpload(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      toast({ title: "Erro no Microfone", description: "Permissão negada ou não suportado.", variant: "destructive" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleAudioUpload = async (audioBlob) => {
    if (!user) return;
    const fileName = `voice_${user.id}_${Date.now()}.webm`;
    
    try {
      const { data, error } = await supabase.storage
        .from('audio_notes')
        .upload(fileName, audioBlob);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('audio_notes')
        .getPublicUrl(fileName);

      setAudioAttachments(prev => [...prev, { name: fileName, url: publicUrl, created_at: new Date().toISOString() }]);
      toast({ title: "Áudio salvo", description: "Gravação anexada à nota." });
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao salvar áudio", description: error.message, variant: "destructive" });
    }
  };

  // --- Saving ---
  const handleSave = async () => {
    if (!title) return toast({ title: "Título obrigatório", variant: "destructive" });
    if (!user) return;

    setSaveLoading(true);
    const newNote = {
      user_id: user.id,
      title,
      content,
      category,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      shape: selectedShape,
      is_public: isPublic,
      attachments: { audio: audioAttachments }
    };

    const { error } = await supabase.from('notes').insert([newNote]);
    
    // Log activity for analytics (locally calculated later)
    await supabase.from('study_logs').insert([{ user_id: user.id, duration_minutes: 5, activity_type: 'creation' }]);

    setSaveLoading(false);
    if (error) toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    else {
      toast({ title: "Nota salva!", description: "Sincronizado com o banco de dados." });
      navigate('/dashboard');
    }
  };

  // --- Export ---
  const handleExport = (type) => {
    if (type === 'pdf') {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text(title, 10, 10);
      doc.setFontSize(12);
      doc.text(`Categoria: ${category}`, 10, 20);
      
      const splitText = doc.splitTextToSize(content, 180);
      doc.text(splitText, 10, 30);
      
      if (audioAttachments.length > 0) {
        doc.text("\n\nAnexos de Áudio:", 10, doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 200);
        audioAttachments.forEach((audio, index) => {
           doc.text(`- ${audio.name} (URL disponível online)`, 15, 210 + (index * 10));
        });
      }

      doc.save(`${title}.pdf`);
    } else if (type === 'md') {
      const mdAudio = audioAttachments.map(a => `[🔊 Áudio: ${a.name}](${a.url})`).join('\n');
      const mdContent = `# ${title}\n\n**Categoria:** ${category}\n**Tags:** ${tags}\n\n${content}\n\n### Áudio\n${mdAudio}`;
      const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
      saveAs(blob, `${title}.md`);
    }
  };

  return (
    <>
      <Helmet><title>Criar Nota - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div className="flex items-center gap-4">
                   <Button variant="ghost" onClick={() => navigate('/dashboard')}><ArrowLeft className="w-5 h-5" /></Button>
                   <h1 className="text-3xl font-bold text-main">Editor</h1>
                </div>
                <div className="flex gap-2 flex-wrap">
                   <Button variant="outline" size="sm" onClick={() => handleExport('pdf')} className="bg-card"><Download className="w-4 h-4 mr-2"/> PDF</Button>
                   <Button variant="outline" size="sm" onClick={() => handleExport('md')} className="bg-card"><Download className="w-4 h-4 mr-2"/> MD</Button>
                </div>
              </div>

              <div className="bg-card border border-theme rounded-lg p-6 mb-6 shadow-lg space-y-6">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-2xl font-bold bg-transparent border-b border-theme focus:border-cyan-500 outline-none text-main placeholder-muted py-2 px-1"
                    placeholder="Título da Nota..."
                  />
                  
                  <div className="flex flex-wrap gap-4 items-center">
                    <select 
                      value={category} 
                      onChange={(e) => setCategory(e.target.value)} 
                      className="bg-main border border-theme rounded p-2 text-sm text-main focus:ring-1 focus:ring-cyan-500 outline-none"
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="flex items-center gap-2 px-2 py-1 bg-main rounded border border-theme">
                      <input type="checkbox" id="isPublic" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-cyan-500 w-4 h-4"/>
                      <label htmlFor="isPublic" className="text-sm text-main flex items-center gap-1 cursor-pointer"><Share2 className="w-3 h-3"/> Público</label>
                    </div>
                  </div>

                  <div className="relative min-h-[400px] border border-theme rounded-lg bg-main/30 focus-within:ring-1 focus-within:ring-cyan-500 overflow-hidden flex flex-col">
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="w-full flex-1 p-4 bg-transparent text-main outline-none resize-y leading-relaxed text-base font-normal z-0"
                      placeholder="Comece a escrever aqui..."
                      style={{ lineHeight: '1.6' }}
                    />
                    
                    {/* Attachments Area */}
                    {audioAttachments.length > 0 && (
                      <div className="p-4 bg-black/20 border-t border-theme">
                        <p className="text-xs text-muted mb-2 uppercase font-bold">Anexos de Áudio</p>
                        <div className="flex flex-wrap gap-2">
                          {audioAttachments.map((audio, idx) => (
                            <div key={idx} className="flex items-center gap-2 bg-card border border-theme rounded-full px-3 py-1">
                              <FileAudio className="w-4 h-4 text-cyan-500"/>
                              <span className="text-xs text-main max-w-[150px] truncate">{audio.name}</span>
                              <audio src={audio.url} controls className="h-6 w-24" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="absolute bottom-4 right-4 z-10">
                      {isRecording ? (
                        <Button onClick={stopRecording} variant="destructive" className="animate-pulse shadow-lg z-20 relative">
                          <StopCircle className="w-4 h-4 mr-2"/> Parar
                        </Button>
                      ) : (
                        <Button onClick={startRecording} variant="secondary" className="bg-card border border-theme hover:bg-main shadow-md text-main z-20 relative">
                          <Mic className="w-4 h-4 mr-2"/> Gravar Áudio
                        </Button>
                      )}
                    </div>
                  </div>

                  <input
                     type="text"
                     value={tags}
                     onChange={(e) => setTags(e.target.value)}
                     className="w-full p-2 bg-transparent border-b border-theme text-sm text-muted focus:border-cyan-500 outline-none focus:text-main transition-colors"
                     placeholder="Tags (separadas por vírgula)..."
                  />
              </div>

              <Button onClick={handleSave} disabled={saveLoading} className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold h-12 text-lg">
                  {saveLoading ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2"/>} Salvar Nota
              </Button>

            </motion.div>
          </div>
        </main>
      </div>
    </>
  );
};

export default NoteCreation;
