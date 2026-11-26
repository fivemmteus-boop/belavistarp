import React, { useState } from 'react';
import { X, Mail, Lock, User, AlertCircle, CheckCircle2, Sparkles, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signUp, resetPassword } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isForgot) {
        if (!email) throw new Error('Informe seu email para redefinir a senha.');
        await resetPassword(email);
        setSuccess('Email de recuperação enviado! Verifique sua caixa de entrada.');
        setTimeout(() => setIsForgot(false), 3000);
      } else if (isRegister) {
        if (!displayName.trim()) throw new Error('Informe seu nome ou nick.');
        if (password.length < 6) throw new Error('A senha deve ter pelo menos 6 caracteres.');
        await signUp(email, password, displayName);
        setSuccess('Conta criada com sucesso! Você é o proprietário (Owner) inicial se este for o primeiro cadastro.');
        setTimeout(() => {
          onClose();
          setSuccess('');
        }, 2000);
      } else {
        await signIn(email, password);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      let msg = 'Ocorreu um erro na autenticação.';
      if (err.code === 'auth/invalid-email') msg = 'Email inválido.';
      else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') msg = 'Email ou senha incorretos.';
      else if (err.code === 'auth/email-already-in-use') msg = 'Este email já está cadastrado.';
      else if (err.message) msg = err.message;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-neutral-900 border border-red-900/50 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.2)] p-6 sm:p-8">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-red-600/10 border border-red-600/30 rounded-2xl text-red-500 mb-3 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-black text-white uppercase tracking-wider">
            {isForgot ? 'Recuperar Senha' : isRegister ? 'Criar Conta' : 'Acessar Loja'}
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            {isForgot ? 'Enviaremos um link para resetar sua senha' : isRegister ? 'Cadastre-se para acessar o painel e realizar compras' : 'Faça login com sua conta da cidade'}
          </p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-950/50 border border-red-800 rounded-xl text-red-400 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-950/50 border border-emerald-800 rounded-xl text-emerald-400 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
            <span>{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Nome / Nick do Jogador</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ex: John Miller"
                  className="w-full pl-10 pr-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">E-mail</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full pl-10 pr-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
              />
            </div>
          </div>

          {!isForgot && (
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Senha</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                />
              </div>
            </div>
          )}

          {!isRegister && !isForgot && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsForgot(true)}
                className="text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                Esqueceu a senha?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] disabled:opacity-50 mt-2"
          >
            {loading ? 'Processando...' : isForgot ? 'Enviar Link' : isRegister ? 'Cadastrar Conta' : 'Entrar na Loja'}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-6 text-center border-t border-neutral-800 pt-6">
          {isForgot ? (
            <button
              onClick={() => setIsForgot(false)}
              className="text-xs text-neutral-400 hover:text-white transition-colors font-semibold"
            >
              Voltar ao Login
            </button>
          ) : isRegister ? (
            <p className="text-xs text-neutral-400">
              Já tem uma conta?{' '}
              <button onClick={() => setIsRegister(false)} className="text-red-500 font-bold hover:underline">
                Faça login
              </button>
            </p>
          ) : (
            <p className="text-xs text-neutral-400">
              Não tem uma conta?{' '}
              <button onClick={() => setIsRegister(true)} className="text-red-500 font-bold hover:underline">
                Cadastre-se agora
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
