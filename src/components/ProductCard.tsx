import React from 'react';
import { ShoppingCart, Crown, Star, Check } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useStore();
  const [added, setAdded] = React.useState(false);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group bg-neutral-900 border border-neutral-800 hover:border-red-600/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(220,38,38,0.25)] flex flex-col">
      
      {/* Image & Badges */}
      <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent opacity-80" />
        
        {product.featured && (
          <span className="absolute top-3 left-3 px-3 py-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg flex items-center gap-1">
            <Crown className="w-3 h-3" /> DESTAQUE
          </span>
        )}

        {product.stock !== undefined && (
          <span className="absolute top-3 right-3 px-2.5 py-1 bg-neutral-950/80 backdrop-blur-md text-neutral-300 text-[10px] font-mono rounded-lg border border-neutral-800">
            Estoque: {product.stock}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-black text-white group-hover:text-red-500 transition-colors uppercase tracking-wide">
            {product.name}
          </h3>
          <p className="text-xs text-neutral-400 mt-2 line-clamp-3 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-neutral-500 uppercase tracking-widest block font-semibold">Valor</span>
            <span className="text-lg font-mono font-black text-emerald-400">
              R$ {product.price.toFixed(2)}
            </span>
          </div>

          <button
            onClick={handleAdd}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg ${
              added 
                ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
                : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.3)]'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> Adicionado
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" /> Adicionar
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
