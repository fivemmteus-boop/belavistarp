import React, { useState } from 'react';
import { X, QrCode, Upload, CheckCircle2, AlertCircle, Copy, ShieldCheck } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../services/firebase';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { settings, cartTotal, createOrder } = useStore();
  const { userProfile } = useAuth();

  const [characterName, setCharacterName] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [proofFile, setProofFile] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyPix = () => {
    navigator.clipboard.writeText(settings.pixKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const handleSubmitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!characterName.trim()) {
      setError('Informe o nome do seu personagem no GTA RP.');
      return;
    }
    if (!playerId.trim()) {
      setError('Informe o ID do seu jogador no servidor.');
      return;
    }

    setLoading(true);

    try {
      let proofUrl = '';
      if (proofFile) {
        const fileRef = ref(storage, `payment-proofs/${Date.now()}_${proofFile.name}`);
        const snapshot = await uploadBytes(fileRef, proofFile);
        proofUrl = await getDownloadURL(snapshot.ref);
      }

      const orderId = await createOrder(characterName, playerId, proofUrl);
      onSuccess(orderId);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao finalizar pedido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-red-900/50 rounded-3xl shadow-[0_0_60px_rgba(220,38,38,0.25)] p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-neutral-400 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-emerald-600/10 border border-emerald-600/30 rounded-2xl text-emerald-400 mb-3 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-black text-white uppercase tracking-wider">Checkout via Pix Manual</h3>
          <p className="text-xs text-neutral-400 mt-1">Efetue o pagamento via Pix e envie o comprovante para liberação</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-950/50 border border-red-800 rounded-2xl text-red-400 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmitCheckout} className="space-y-6">
          
          {/* Pix Box */}
          <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-neutral-500 uppercase tracking-widest block">Beneficiário</span>
                <span className="text-sm font-bold text-white">{settings.pixBeneficiary}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-neutral-500 uppercase tracking-widest block">Valor Total</span>
                <span className="text-lg font-mono font-black text-emerald-400">R$ {cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-neutral-500 uppercase tracking-widest block mb-1">Chave Pix (E-mail / CNPJ / Aleatória)</span>
              <div className="flex items-center space-x-2">
                <input 
                  type="text" 
                  readOnly 
                  value={settings.pixKey} 
                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs font-mono text-white select-all" 
                />
                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5"
                >
                  <Copy className="w-4 h-4" /> {copied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>
            <p className="text-[11px] text-amber-400/90 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" /> Após pagar no aplicativo do seu banco, faça o upload do comprovante abaixo.
            </p>
          </div>

          {/* Player Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Nome do Personagem</label>
              <input
                type="text"
                required
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="Ex: Tony Montana"
                className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">ID do Jogador no Servidor</label>
              <input
                type="text"
                required
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                placeholder="Ex: 1452"
                className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">E-mail da Conta</label>
            <input
              type="email"
              required
              readOnly
              value={email}
              className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-800/80 rounded-xl text-neutral-400 text-sm font-mono cursor-not-allowed"
            />
          </div>

          {/* Receipt Upload */}
          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Comprovante de Pagamento (Opcional ou obrigatório)</label>
            <div className="relative border-2 border-dashed border-neutral-800 hover:border-red-600/50 rounded-2xl p-6 text-center transition-all bg-neutral-950">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center space-y-2">
                <Upload className="w-8 h-8 text-red-500" />
                <p className="text-xs font-semibold text-white">
                  {proofFile ? proofFile.name : 'Clique para enviar o comprovante (PNG, JPG, PDF)'}
                </p>
                <p className="text-[10px] text-neutral-500">Isso agiliza a aprovação pela equipe financeira.</p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-[0_0_25px_rgba(16,185,129,0.3)] disabled:opacity-50"
          >
            {loading ? 'Processando Pedido...' : 'Confirmar Envio do Pedido'}
          </button>

        </form>

      </div>
    </div>
  );
};
