import React from 'react';
import { ShieldCheck, MessageSquare, Headphones, FileText } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface FooterProps {
  onOpenTerms: () => void;
  onOpenRules: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenTerms, onOpenRules }) => {
  const { settings } = useStore();

  return (
    <footer className="bg-neutral-950 border-t border-neutral-900 text-neutral-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <img src={settings.logoUrl} alt={settings.storeName} className="w-10 h-10 rounded-xl object-cover border border-red-600/50" />
              <span className="text-white font-black uppercase tracking-wider">{settings.storeName}</span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Loja oficial e segura para doações e aquisição de benefícios no melhor servidor de GTA RP do Brasil.
            </p>
            <div className="text-xs text-emerald-400 flex items-center gap-1.5 font-mono">
              <ShieldCheck className="w-4 h-4" /> Transações 100% Seguras & Criptografadas
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-4 text-xs">Links Rápidos</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#catalog" className="hover:text-white transition-colors">Catálogo de VIPs</a></li>
              <li><a href="#catalog" className="hover:text-white transition-colors">Veículos Importados</a></li>
              <li><a href="#catalog" className="hover:text-white transition-colors">Dinheiro Virtual</a></li>
              <li><a href="#catalog" className="hover:text-white transition-colors">Pacotes Especiais</a></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-4 text-xs">Suporte & Comunidade</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href={settings.discordUrl} target="_blank" rel="noreferrer" className="hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-400" /> Discord Oficial
                </a>
              </li>
              <li>
                <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <Headphones className="w-4 h-4 text-emerald-400" /> Suporte WhatsApp
                </a>
              </li>
              <li>
                <button onClick={onOpenRules} className="hover:text-white transition-colors flex items-center gap-1.5 text-left">
                  <FileText className="w-4 h-4 text-red-500" /> Regras de Entrega
                </button>
              </li>
              <li>
                <button onClick={onOpenTerms} className="hover:text-white transition-colors flex items-center gap-1.5 text-left">
                  <FileText className="w-4 h-4 text-red-500" /> Termos de Uso
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-4 text-xs">Aviso Legal</h4>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              {settings.storeName} não é afiliada à Rockstar Games ou Take-Two Interactive. Todos os valores arrecadados são destinados exclusivamente à manutenção da infraestrutura do servidor de GTA RP.
            </p>
          </div>

        </div>

        <div className="pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.</p>
          <p className="mt-2 sm:mt-0 font-mono">Desenvolvido para FiveM Roleplay</p>
        </div>
      </div>
    </footer>
  );
};
