import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface StoreHeroProps {
  onExplore: () => void;
}

export const StoreHero: React.FC<StoreHeroProps> = ({ onExplore }) => {
  const { settings } = useStore();

  return (
    <div className="relative overflow-hidden bg-neutral-950 border-b border-red-900/30">
      {/* Background Banner Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={settings.bannerUrl} 
          alt="Bela Vista RP Banner" 
          className="w-full h-full object-cover opacity-30 scale-105" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 flex flex-col items-center text-center">
        
        {/* Announcement Badge */}
        {settings.announcement && (
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-red-950/80 border border-red-800/80 rounded-full text-red-400 text-xs font-bold tracking-wider shadow-[0_0_20px_rgba(220,38,38,0.3)] animate-pulse">
            <Sparkles className="w-4 h-4 text-red-500" />
            <span>{settings.announcement}</span>
          </div>
        )}

        {/* Logo Icon */}
        <img 
          src={settings.logoUrl} 
          alt={settings.storeName} 
          className="w-24 h-24 rounded-3xl object-cover border-4 border-red-600 shadow-[0_0_35px_rgba(220,38,38,0.6)] mb-6" 
        />

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white uppercase tracking-wider max-w-4xl leading-tight">
          BEM-VINDO À <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700">LOJA OFICIAL</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-neutral-300 max-w-2xl leading-relaxed">
          Adquira VIPs exclusivos, veículos importados, pacotes de facilidades e inicie sua trajetória no topo da cidade de Bela Vista RP.
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <button
            onClick={onExplore}
            className="w-full sm:w-auto px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-2xl transition-all shadow-[0_0_30px_rgba(220,38,38,0.5)] flex items-center justify-center gap-3"
          >
            Explorar Loja <ArrowRight className="w-5 h-5" />
          </button>
          
          <a
            href={settings.discordUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto px-8 py-4 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white font-bold text-sm uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-3"
          >
            Entrar no Discord
          </a>
        </div>

        {/* Stats Grid */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
          <div className="p-6 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl backdrop-blur-md flex items-center space-x-4">
            <div className="p-3 bg-red-600/10 border border-red-600/30 rounded-xl text-red-500">
              <Zap className="w-6 h-6" />
            </div>
            <div className="text-left">
              <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider block">Entrega</span>
              <span className="text-sm font-black text-white">Manual Rápida (Até 24h)</span>
            </div>
          </div>

          <div className="p-6 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl backdrop-blur-md flex items-center space-x-4">
            <div className="p-3 bg-emerald-600/10 border border-emerald-600/30 rounded-xl text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="text-left">
              <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider block">Segurança</span>
              <span className="text-sm font-black text-white">Pix Verificado & Criptografado</span>
            </div>
          </div>

          <div className="p-6 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl backdrop-blur-md flex items-center space-x-4">
            <div className="p-3 bg-indigo-600/10 border border-indigo-600/30 rounded-xl text-indigo-400">
              <Users className="w-6 h-6" />
            </div>
            <div className="text-left">
              <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider block">Comunidade</span>
              <span className="text-sm font-black text-white">+300 Jogadores Online</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
