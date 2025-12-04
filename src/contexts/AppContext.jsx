
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';

const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};

export const AppProvider = ({ children }) => {
  const { user } = useAuth();
  
  // Default States
  const [theme, setTheme] = useState('dark');
  const [seniorMode, setSeniorMode] = useState(false);
  const [colorblindMode, setColorblindMode] = useState('none');
  const [language, setLanguage] = useState('pt');
  const [categories, setCategories] = useState(['Biologia', 'Direito', 'Computação', 'Medicina', 'Filosofia', 'Literatura']);
  const [loadingPrefs, setLoadingPrefs] = useState(true);

  // Load preferences from Supabase
  useEffect(() => {
    if (!user) {
      setLoadingPrefs(false);
      return;
    }

    const loadPreferences = async () => {
      try {
        // Attempt to fetch existing preferences
        const { data, error } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data) {
          // Load existing
          if (data.theme) setTheme(data.theme);
          if (data.senior_mode !== null) setSeniorMode(data.senior_mode);
          if (data.colorblind_mode) setColorblindMode(data.colorblind_mode);
          if (data.language) setLanguage(data.language);
          if (data.custom_categories && data.custom_categories.length > 0) {
            setCategories(data.custom_categories);
          }
        } else {
          // If no preferences exist, initialize them safely using upsert to avoid race conditions (duplicate key error)
          // ignoreDuplicates: true ensures we don't overwrite if a parallel request created it ms ago
          await supabase
            .from('user_preferences')
            .upsert({ user_id: user.id }, { onConflict: 'user_id', ignoreDuplicates: true });
        }
      } catch (err) {
        console.error('Error loading preferences:', err);
      } finally {
        setLoadingPrefs(false);
      }
    };

    loadPreferences();
  }, [user]);

  // Sync updates to Supabase
  const updatePreferences = async (updates) => {
    if (!user) return;
    
    const { error } = await supabase
      .from('user_preferences')
      .update(updates)
      .eq('user_id', user.id);
      
    if (error) console.error('Error syncing preferences:', error);
  };

  // Apply Theme CSS
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    if (!loadingPrefs) updatePreferences({ theme });
  }, [theme, loadingPrefs]);

  // Apply Accessibility CSS
  useEffect(() => {
    const body = document.body;
    body.classList.remove('senior-mode');
    if (seniorMode) body.classList.add('senior-mode');
    
    body.classList.remove('protanopia', 'deuteranopia', 'tritanopia');
    if (colorblindMode !== 'none') body.classList.add(colorblindMode);
    
    if (!loadingPrefs) updatePreferences({ senior_mode: seniorMode, colorblind_mode: colorblindMode });
  }, [seniorMode, colorblindMode, loadingPrefs]);
  
  // Sync Language
  useEffect(() => {
    if (!loadingPrefs) updatePreferences({ language });
  }, [language, loadingPrefs]);

  // Category Management
  const addCategory = async (cat) => {
    if (!categories.includes(cat)) {
      const newCats = [...categories, cat];
      setCategories(newCats);
      await updatePreferences({ custom_categories: newCats });
    }
  };

  const removeCategory = async (cat) => {
    const newCats = categories.filter(c => c !== cat);
    setCategories(newCats);
    await updatePreferences({ custom_categories: newCats });
  };

  const speakText = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'pt' ? 'pt-BR' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const t = (key) => {
    const dict = {
      'pt': { 'dashboard': 'Painel', 'new_note': 'Nova Nota', 'mind_map': 'Mapa Mental', 'review': 'Revisão', 'settings': 'Configurações', 'reports': 'Relatórios' },
      'en': { 'dashboard': 'Dashboard', 'new_note': 'New Note', 'mind_map': 'Mind Map', 'review': 'Review', 'settings': 'Settings', 'reports': 'Reports' }
    };
    return dict[language === 'pt' ? 'pt' : 'en']?.[key] || dict['pt'][key] || key;
  };

  const value = {
    theme, setTheme,
    seniorMode, setSeniorMode,
    colorblindMode, setColorblindMode,
    language, setLanguage,
    categories, addCategory, removeCategory,
    speakText, t,
    loadingPrefs
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
