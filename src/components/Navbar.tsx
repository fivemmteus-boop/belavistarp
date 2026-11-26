import React, { useState } from 'react';
import { ShoppingCart, User as UserIcon, Shield, Menu, X, LogOut, Package, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenCart: () => void;
  onOpenCustomerArea: () => void;
  onOpenAdmin: () => void;
  currentView: string;
  setCurrentView: (view: 'home' | 'catalog' | 'customer' | 'admin' | 'terms' | 'rules') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenCart,
  onOpenCustomerArea,
  onOpenAdmin,
  currentView,
  setCurrentView
}) => {
  const { currentUser, userProfile, signOut, isAdmin } = useAuth();
  const { settings, cartCount, orders } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingOrdersCount = orders.filter(o => o.status === 'AGUARDANDO PAGAMENTO' || o.status === 'PAGAMENTO EM ANÁLISE').length;

  return (
    <header className="sticky top-0 z-50 bg-neutral-950/90 backdrop-blur-md border-b border-red-900/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('home')}>
          <div className="relative">
            <img 
              src={settings.logoUrl} 
              alt={settings.storeName} 
              className="w-12 h-12 rounded-xl object-cover border-2 border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]" 
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-neutral-950 animate-pulse" title="Servidor Online" />
          </div>
          <div>
            <span className="text-xl font-black tracking-wider text-white uppercase font-sans">
              {settings.storeName}
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-red-500 font-semibold tracking-widest flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> FIVEM ROLEPLAY
              </span>
              <span className="text-xs px-1.5 py-0.2 bg-emerald-950 text-emerald-400 rounded border border-emerald-800 font-mono">
                ONLINE
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center space-x-8">
          <button 
            onClick={() => setCurrentView('home')}
            className={`text-sm font-semibold tracking-wide transition-colors ${currentView === 'home' ? 'text-red-500' : 'text-neutral-300 hover:text-white'}`}
          >
            INÍCIO
          </button>
          <button 
            onClick={() => setCurrentView('catalog')}
            className={`text-sm font-semibold tracking-wide transition-colors ${currentView === 'catalog' ? 'text-red-500' : 'text-neutral-300 hover:text-white'}`}
          >
            CATÁLOGO
          </button>
          <a 
            href={settings.discordUrl} 
            target="_blank" 
            rel="noreferrer"
            className="text-sm font-semibold tracking-wide text-neutral-300 hover:text-indigo-400 transition-colors flex items-center gap-1.5"
          >
            DISCORD
          </a>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          
          {/* Cart Button */}
          <button 
            onClick={onOpenCart}
            className="relative p-2.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 rounded-xl border border-neutral-800 transition-all flex items-center gap-2"
          >
            <ShoppingCart className="w-5 h-5 text-red-500" />
            <span className="hidden sm:inline text-xs font-bold">Carrinho</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 text-white rounded-full text-xs font-bold flex items-center justify-center shadow-lg animate-bounce">
                {cartCount}
              </span>
            )}
          </button>

          {/* User Profile / Auth */}
          {currentUser ? (
            <div className="flex items-center space-x-2">
              
              {/* Admin Panel Button */}
              {isAdmin && (
                <button
                  onClick={onOpenAdmin}
                  className="relative px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/50 rounded-xl text-xs font-bold tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(220,38,38,0.2)]"
                >
                  <Shield className="w-4 h-4 text-red-500" />
                  <span className="hidden lg:inline">PAINEL ADMIN</span>
                  {pendingOrdersCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              )}

              {/* Customer Area Button */}
              <button
                onClick={onOpenCustomerArea}
                className="p-2.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 rounded-xl border border-neutral-800 transition-all flex items-center gap-2"
                title="Minha Conta e Pedidos"
              >
                <UserIcon className="w-5 h-5 text-emerald-500" />
                <span className="hidden sm:inline text-xs font-semibold truncate max-w-[100px]">
                  {userProfile?.displayName || 'Minha Conta'}
                </span>
              </button>

              {/* Sign Out */}
              <button
                onClick={() => signOut()}
                className="p-2.5 bg-neutral-900 hover:bg-red-950 text-neutral-400 hover:text-red-400 rounded-xl border border-neutral-800 transition-all"
                title="Sair da conta"
              >
                <LogOut className="w-5 h-5" />
              </button>

            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center gap-2"
            >
              <UserIcon className="w-4 h-4" /> Entrar / Registrar
            </button>
          )}

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-neutral-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-neutral-950 border-b border-neutral-800 px-4 pt-2 pb-6 space-y-3">
          <button 
            onClick={() => { setCurrentView('home'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 px-3 text-sm font-semibold text-neutral-300 hover:bg-neutral-900 rounded-lg"
          >
            INÍCIO
          </button>
          <button 
            onClick={() => { setCurrentView('catalog'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 px-3 text-sm font-semibold text-neutral-300 hover:bg-neutral-900 rounded-lg"
          >
            CATÁLOGO DE PRODUTOS
          </button>
          <a 
            href={settings.discordUrl} 
            target="_blank" 
            rel="noreferrer"
            className="block w-full text-left py-2 px-3 text-sm font-semibold text-indigo-400 hover:bg-neutral-900 rounded-lg"
          >
            DISCORD DA CIDADE
          </a>
        </div>
      )}
    </header>
  );
};
