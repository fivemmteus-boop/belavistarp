import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingCart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, onProceedCheckout }) => {
  const { cart, removeFromCart, updateCartQuantity, clearCart, cartTotal } = useStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-neutral-950 border-l border-red-900/30 shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-6 border-b border-neutral-900 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ShoppingCart className="w-6 h-6 text-red-500" />
              <h3 className="text-lg font-black text-white uppercase tracking-wider">Carrinho de Compras</h3>
            </div>
            <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-600">
                  <ShoppingCart className="w-8 h-8" />
                </div>
                <p className="text-white font-bold mb-1">Seu carrinho está vazio</p>
                <p className="text-xs text-neutral-500">Adicione itens do catálogo para prosseguir.</p>
              </div>
            ) : (
              cart.map((item, idx) => {
                const itemPrice = item.product.price + (item.selectedOption?.priceModifier || 0);
                return (
                  <div key={`${item.product.id}-${item.selectedOption?.name || idx}`} className="p-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl flex items-center space-x-4">
                    <img src={item.product.image} alt={item.product.name} className="w-16 h-16 rounded-xl object-cover border border-neutral-800 shrink-0" />
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-white truncate">{item.product.name}</h4>
                      {item.selectedOption && (
                        <p className="text-xs text-red-400 font-mono">Opção: {item.selectedOption.name}</p>
                      )}
                      <p className="text-xs font-mono font-bold text-emerald-400 mt-1">
                        R$ {itemPrice.toFixed(2)}
                      </p>

                      <div className="flex items-center space-x-3 mt-3">
                        <div className="flex items-center border border-neutral-800 bg-neutral-950 rounded-lg">
                          <button 
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1, item.selectedOption?.name)}
                            className="p-1.5 text-neutral-400 hover:text-white transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold text-white font-mono">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1, item.selectedOption?.name)}
                            className="p-1.5 text-neutral-400 hover:text-white transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button 
                          onClick={() => removeFromCart(item.product.id, item.selectedOption?.name)}
                          className="p-1.5 text-neutral-500 hover:text-red-500 transition-colors"
                          title="Remover item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Checkout */}
          {cart.length > 0 && (
            <div className="p-6 border-t border-neutral-900 bg-neutral-950 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Subtotal</span>
                <span className="text-lg font-mono font-black text-white">R$ {cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-900">
                <span className="text-sm font-bold text-white uppercase tracking-wider">Total</span>
                <span className="text-2xl font-mono font-black text-emerald-400">R$ {cartTotal.toFixed(2)}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={clearCart}
                  className="py-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Limpar Carrinho
                </button>
                <button 
                  onClick={() => { onClose(); onProceedCheckout(); }}
                  className="py-3 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center justify-center gap-2"
                >
                  Finalizar Pedido <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
