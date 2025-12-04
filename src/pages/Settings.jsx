
import React from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '@/components/Sidebar';
import { useAppContext } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, Moon, Sun, Eye, Type } from 'lucide-react';

const Settings = () => {
  const { logout } = useAuth();
  const { 
    theme, setTheme, 
    seniorMode, setSeniorMode, 
    colorblindMode, setColorblindMode,
    language, setLanguage 
  } = useAppContext();

  return (
    <>
      <Helmet><title>Configurações - CosmoSynapse</title></Helmet>
      <div className="flex min-h-screen bg-main">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold text-main mb-8">Configurações</h1>

            <div className="space-y-6">
              {/* Theme */}
              <div className="bg-card border border-theme rounded-lg p-6">
                <h2 className="text-xl font-semibold text-main mb-4 flex items-center gap-2">
                  {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />} 
                  Aparência
                </h2>
                <div className="flex gap-4">
                  <Button 
                    variant={theme === 'light' ? 'default' : 'outline'} 
                    onClick={() => setTheme('light')}
                    className={theme === 'light' ? 'bg-cyan-500 text-white' : 'text-main'}
                  >
                    Claro
                  </Button>
                  <Button 
                    variant={theme === 'dark' ? 'default' : 'outline'} 
                    onClick={() => setTheme('dark')}
                    className={theme === 'dark' ? 'bg-cyan-500 text-white' : 'text-main'}
                  >
                    Escuro
                  </Button>
                </div>
              </div>

              {/* Accessibility */}
              <div className="bg-card border border-theme rounded-lg p-6">
                <h2 className="text-xl font-semibold text-main mb-4 flex items-center gap-2">
                  <Eye className="w-5 h-5" /> Acessibilidade
                </h2>
                
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-main">Modo Senior (Texto Maior)</label>
                    <input 
                      type="checkbox" 
                      checked={seniorMode} 
                      onChange={(e) => setSeniorMode(e.target.checked)}
                      className="w-5 h-5 accent-cyan-500"
                    />
                  </div>
                  <p className="text-sm text-muted">Aumenta o tamanho da fonte para melhor legibilidade.</p>
                </div>

                <div>
                  <label className="text-main block mb-2">Modo Daltonismo</label>
                  <select 
                    value={colorblindMode} 
                    onChange={(e) => setColorblindMode(e.target.value)}
                    className="w-full p-2 rounded border border-theme bg-main text-main outline-none focus:ring-1 focus:ring-cyan-500"
                  >
                    <option value="none">Normal</option>
                    <option value="protanopia">Protanopia (Vermelho)</option>
                    <option value="deuteranopia">Deuteranopia (Verde)</option>
                    <option value="tritanopia">Tritanopia (Azul)</option>
                  </select>
                </div>
              </div>

              {/* Account */}
              <div className="bg-card border border-theme rounded-lg p-6">
                <h2 className="text-xl font-semibold text-main mb-4">Conta</h2>
                <Button variant="destructive" onClick={logout} className="flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Sair da Conta
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Settings;
