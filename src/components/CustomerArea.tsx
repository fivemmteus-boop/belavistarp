import React, { useState } from 'react';
import { User, Package, Clock, CheckCircle2, AlertCircle, FileText, ExternalLink, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';

interface CustomerAreaProps {
  onClose: () => void;
}

export const CustomerArea: React.FC<CustomerAreaProps> = ({ onClose }) => {
  const { userProfile } = useAuth();
  const { orders, settings } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const myOrders = orders.filter(o => o.userId === userProfile?.uid);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ENTREGUE':
        return <span className="px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full text-xs font-bold flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> ENTREGUE</span>;
      case 'PAGO':
      case 'EM PREPARAÇÃO':
        return <span className="px-3 py-1 bg-indigo-950 text-indigo-400 border border-indigo-800 rounded-full text-xs font-bold flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {status}</span>;
      case 'AGUARDANDO PAGAMENTO':
      case 'PAGAMENTO EM ANÁLISE':
        return <span className="px-3 py-1 bg-amber-950 text-amber-400 border border-amber-800 rounded-full text-xs font-bold flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> {status}</span>;
      case 'CANCELADO':
        return <span className="px-3 py-1 bg-red-950 text-red-400 border border-red-800 rounded-full text-xs font-bold">CANCELADO</span>;
      default:
        return <span className="px-3 py-1 bg-neutral-800 text-neutral-300 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  return (
    <div className="min-h-[85vh] py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header Profile Card */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        <div className="flex items-center space-x-5">
          <div className="w-16 h-16 rounded-2xl bg-red-600/10 border border-red-600/30 flex items-center justify-center text-red-500 text-2xl font-black shadow-[0_0_20px_rgba(220,38,38,0.3)]">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider">{userProfile?.displayName}</h2>
            <p className="text-xs text-neutral-400 font-mono mt-1">{userProfile?.email}</p>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-neutral-950 border border-neutral-800 rounded-xl text-xs font-bold text-red-400 font-mono">
              <Shield className="w-3.5 h-3.5" /> Cargo: {userProfile?.role}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <a
            href={settings.discordUrl}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
          >
            Discord Oficial <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Orders Section */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8">
        <h3 className="text-xl font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2">
          <Package className="w-5 h-5 text-red-500" /> Meus Pedidos ({myOrders.length})
        </h3>

        {myOrders.length === 0 ? (
          <div className="text-center py-16 bg-neutral-950/50 rounded-2xl border border-neutral-800/80">
            <Package className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
            <p className="text-white font-bold">Você ainda não realizou nenhum pedido</p>
            <p className="text-xs text-neutral-500 mt-1">Explore o catálogo e adicione itens ao carrinho.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {myOrders.map((order) => (
              <div 
                key={order.id} 
                onClick={() => setSelectedOrder(order)}
                className="p-5 bg-neutral-950 border border-neutral-800 hover:border-red-600/50 rounded-2xl transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-black text-white font-mono">Pedido #{order.id.slice(0, 8)}</span>
                    {getStatusBadge(order.status)}
                  </div>
                  <p className="text-xs text-neutral-400 mt-2">
                    Personagem: <span className="text-white font-semibold">{order.characterName}</span> (ID: <span className="text-white font-mono">{order.playerId}</span>)
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Itens: {order.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                  </p>
                </div>

                <div className="text-right w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between">
                  <span className="text-lg font-mono font-black text-emerald-400">R$ {order.total.toFixed(2)}</span>
                  <span className="text-[11px] text-neutral-500 mt-1">Clique para ver detalhes</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-neutral-900 border border-red-900/50 rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute top-6 right-6 p-2 text-neutral-400 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-xl font-black text-white uppercase tracking-wider mb-4">
              Detalhes do Pedido #{selectedOrder.id.slice(0, 8)}
            </h3>

            <div className="space-y-4 text-sm">
              <div className="p-4 bg-neutral-950 rounded-xl space-y-2">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Status Atual:</span>
                  {getStatusBadge(selectedOrder.status)}
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Personagem:</span>
                  <span className="text-white font-bold">{selectedOrder.characterName} (ID: {selectedOrder.playerId})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Total:</span>
                  <span className="text-emerald-400 font-bold font-mono">R$ {selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Itens Adquiridos</h4>
                <ul className="space-y-2">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={idx} className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl flex justify-between text-xs">
                      <span className="text-white">{item.quantity}x {item.productName} {item.selectedOption ? `(${item.selectedOption})` : ''}</span>
                      <span className="font-mono text-emerald-400">R$ {(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedOrder.paymentProofUrl && (
                <div>
                  <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Comprovante Enviado</h4>
                  <a 
                    href={selectedOrder.paymentProofUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 border border-neutral-800 text-red-400 rounded-xl text-xs hover:border-red-600 transition-all"
                  >
                    <FileText className="w-4 h-4" /> Visualizar Comprovante <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {selectedOrder.deliveryNotes && (
                <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">Notas de Entrega / Administração</span>
                  <p className="text-xs text-neutral-300">{selectedOrder.deliveryNotes}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full mt-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
