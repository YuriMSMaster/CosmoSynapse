
import React, { useState } from 'react';
import { Zap, LayoutDashboard, Plus, Map, BookOpen, Settings, Sparkles, FileBarChart, Menu, X, Search, Layers, Trophy, BarChart2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/contexts/AppContext';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: t('dashboard'), path: '/dashboard' },
    { icon: Plus, label: t('new_note'), path: '/notes/new' },
    { icon: Map, label: t('mind_map'), path: '/mindmap' },
    { icon: Search, label: 'Explorar', path: '/search' },
    { icon: Layers, label: 'Flashcards', path: '/flashcards' },
    { icon: BookOpen, label: t('review'), path: '/review' },
    { icon: BarChart2, label: 'Analytics', path: '/analytics' },
    { icon: Trophy, label: 'Conquistas', path: '/achievements' },
    { icon: FileBarChart, label: t('reports'), path: '/reports' },
    { icon: Settings, label: t('settings'), path: '/settings' }
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-8 p-2">
        <div className="relative">
          <Zap className="w-8 h-8 text-yellow-400 fill-yellow-400" />
          <Sparkles className="w-4 h-4 text-cyan-400 absolute -top-1 -right-1" />
        </div>
        <span className="text-xl font-bold tracking-tight">CosmoSynapse</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setIsOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                isActive
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                  : "text-muted hover:text-main hover:bg-black/10 dark:hover:bg-white/10"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      {/* Offline Indicator (Visual only for now) */}
      <div className="mt-2 text-center">
        <span className="text-[10px] text-green-500 flex items-center justify-center gap-1">
           <span className="w-2 h-2 bg-green-500 rounded-full"></span> Online
        </span>
      </div>
    </div>
  );

  return (
    <>
      <button 
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-theme rounded-md shadow-lg"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      <aside className="hidden lg:flex w-64 bg-card border-r border-theme p-4 flex-col h-screen sticky top-0">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="lg:hidden fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-theme p-4 shadow-2xl"
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>
      
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
