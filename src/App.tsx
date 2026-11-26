import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { StoreHero } from './components/StoreHero';
import { ProductCard } from './components/ProductCard';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomerArea } from './components/CustomerArea';
import { AdminPanel } from './components/AdminPanel';
import { Sparkles, Shield, CheckCircle2, Search, Filter } from 'lucide-react';

function StoreApp() {
  const { products, categories, settings } = useStore();
  const { currentUser } = useAuth();

  const [currentView, setCurrentView] = useState<'home' | 'catalog' | 'customer' | 'admin' | 'terms' | 'rules'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  const filteredProducts = products.filter(p => {
    if (!p.active) return false;
    const matchCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const featuredProducts = products.filter(p => p.active && p.featured);

  if (currentView === 'admin') {
    return <AdminPanel onClose={() => setCurrentView('home')} />;
  }

  if (currentView === 'customer') {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between selection:bg-red-600 selection:text-white">
        <Navbar 
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenCart={() => setCartDrawerOpen(true)}
          onOpenCustomerArea={() => setCurrentView('customer')}
          onOpenAdmin={() => setCurrentView('admin')}
          currentView={currentView}
          setCurrentView={setCurrentView}
        />
        <CustomerArea onClose={() => setCurrentView('home')} />
        <Footer 
          onOpenTerms={() => setCurrentView('terms')}
          onOpenRules={() => setCurrentView('rules')}
        />
      </div>
    );
  }

  if (currentView === 'terms') {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between">
        <Navbar 
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenCart={() => setCartDrawerOpen(true)}
          onOpenCustomerArea={() => setCurrentView('customer')}
          onOpenAdmin={() => setCurrentView('admin')}
          currentView={currentView}
          setCurrentView={setCurrentView}
        />
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
          <h2 className="text-3xl font-black uppercase text-white">Termos de Uso e Doações</h2>
          <p className="text-sm text-neutral-300 leading-relaxed">{settings.terms}</p>
          <button onClick={() => setCurrentView('home')} className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl text-xs uppercase">Voltar à Loja</button>
        </div>
        <Footer onOpenTerms={() => setCurrentView('terms')} onOpenRules={() => setCurrentView('rules')} />
      </div>
    );
  }

  if (currentView === 'rules') {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between">
        <Navbar 
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenCart={() => setCartDrawerOpen(true)}
          onOpenCustomerArea={() => setCurrentView('customer')}
          onOpenAdmin={() => setCurrentView('admin')}
          currentView={currentView}
          setCurrentView={setCurrentView}
        />
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
          <h2 className="text-3xl font-black uppercase text-white">Regras de Entrega</h2>
          <p className="text-sm text-neutral-300 leading-relaxed">{settings.deliveryRules}</p>
          <button onClick={() => setCurrentView('home')} className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl text-xs uppercase">Voltar à Loja</button>
        </div>
        <Footer onOpenTerms={() => setCurrentView('terms')} onOpenRules={() => setCurrentView('rules')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between selection:bg-red-600 selection:text-white">
      
      <Navbar 
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenCustomerArea={() => setCurrentView('customer')}
        onOpenAdmin={() => setCurrentView('admin')}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      <div className="flex-1">
        {/* Hero Section (only on home) */}
        {currentView === 'home' && (
          <StoreHero onExplore={() => setCurrentView('catalog')} />
        )}

        {/* Catalog & Products Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          
          {successOrderId && (
            <div className="mb-12 p-6 bg-emerald-950/60 border border-emerald-800 rounded-3xl text-emerald-400 flex items-center justify-between shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              <div className="flex items-center space-x-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 shrink-0" />
                <div>
                  <h4 className="text-base font-black uppercase tracking-wider text-white">Pedido Realizado com Sucesso!</h4>
                  <p className="text-xs text-neutral-300 mt-0.5">Pedido #{successOrderId.slice(0, 8)} criado. Acompanhe o status na sua Área do Cliente.</p>
                </div>
              </div>
              <button 
                onClick={() => { setSuccessOrderId(null); setCurrentView('customer'); }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                Ver Meus Pedidos
              </button>
            </div>
          )}

          {/* Section Title */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-black text-red-500 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> VITRINE OFICIAL
              </span>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider mt-1">
                {currentView === 'home' ? 'Produtos em Destaque' : 'Catálogo Completo'}
              </h2>
            </div>

            {/* Search Bar */}
            <div className="relative w-full md:w-80">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                <Search className="w-4 h-4" />
              </span>
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar VIPs, carros, pacotes..."
                className="w-full pl-10 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-red-600 transition-colors"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-10 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                selectedCategory === 'all' 
                  ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' 
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              Todos os Itens
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setSelectedCategory(cat.id); setCurrentView('catalog'); }}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                  selectedCategory === cat.id 
                    ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' 
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-24 bg-neutral-900/50 border border-neutral-800 rounded-3xl">
              <p className="text-white font-bold text-lg mb-1">Nenhum produto encontrado</p>
              <p className="text-xs text-neutral-500">Tente buscar por outro termo ou categoria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(currentView === 'home' && searchQuery === '' && selectedCategory === 'all' ? featuredProducts : filteredProducts).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {currentView === 'home' && (
            <div className="mt-16 text-center">
              <button
                onClick={() => setCurrentView('catalog')}
                className="px-8 py-4 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-xl"
              >
                Ver Catálogo Completo
              </button>
            </div>
          )}

        </div>
      </div>

      <Footer 
        onOpenTerms={() => setCurrentView('terms')}
        onOpenRules={() => setCurrentView('rules')}
      />

      {/* Modals */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <CartDrawer 
        isOpen={cartDrawerOpen} 
        onClose={() => setCartDrawerOpen(false)} 
        onProceedCheckout={() => {
          if (!currentUser) {
            setAuthModalOpen(true);
          } else {
            setCheckoutModalOpen(true);
          }
        }} 
      />
      <CheckoutModal 
        isOpen={checkoutModalOpen} 
        onClose={() => setCheckoutModalOpen(false)} 
        onSuccess={(orderId) => {
          setSuccessOrderId(orderId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} 
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <StoreApp />
      </StoreProvider>
    </AuthProvider>
  );
}
