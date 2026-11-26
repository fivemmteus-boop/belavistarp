import React, { useState } from 'react';
import { 
  LayoutDashboard, Package, Tag, ShoppingBag, Users, CreditCard, 
  Shield, Settings, FileText, Plus, Edit, Trash2, CheckCircle2, 
  XCircle, Clock, AlertCircle, Save, ExternalLink, Search, ShieldAlert, Check
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { Product, Category, Order, OrderStatus, UserRole } from '../types';
import { doc, updateDoc, collection, getDocs, query, where, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

interface AdminPanelProps {
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  const { 
    settings, products, categories, orders, auditLogs,
    saveProduct, deleteProduct, saveCategory, deleteCategory,
    updateOrderStatus, updateStoreSettings
  } = useStore();
  const { userProfile, isOwner, hasPermission } = useAuth();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'categories' | 'orders' | 'customers' | 'payments' | 'staff' | 'settings' | 'logs'>('dashboard');

  // Product Form Modal State
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  // Category Form Modal State
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Staff Form State
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<UserRole>('ATENDENTE');
  const [staffMsg, setStaffMsg] = useState('');

  // Selected Order for status / delivery notes
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deliveryNotesInput, setDeliveryNotesInput] = useState('');

  // Store settings local state
  const [settingsForm, setSettingsForm] = useState(settings);

  // Statistics
  const totalSales = orders.filter(o => o.status === 'ENTREGUE' || o.status === 'PAGO').reduce((acc, o) => acc + o.total, 0);
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status === 'AGUARDANDO PAGAMENTO' || o.status === 'PAGAMENTO EM ANÁLISE').length;
  const deliveredOrdersCount = orders.filter(o => o.status === 'ENTREGUE').length;

  const handleSaveProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    await saveProduct(editingProduct, editingProduct.id);
    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    await saveCategory(editingCategory, editingCategory.id);
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
  };

  const handleUpdateSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings(settingsForm);
    alert('Configurações salvas com sucesso!');
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffMsg('');
    if (!isOwner) {
      setStaffMsg('Apenas o OWNER pode gerenciar cargos da equipe.');
      return;
    }

    try {
      const q = query(collection(db, 'users'), where('email', '==', staffEmail.trim()));
      const snap = await getDocs(q);
      if (snap.empty) {
        setStaffMsg('Usuário não encontrado. O usuário precisa criar uma conta na loja primeiro.');
        return;
      }

      const userDoc = snap.docs[0];
      await setDoc(doc(db, 'users', userDoc.id), { role: staffRole }, { merge: true });
      setStaffMsg(`Cargo "${staffRole}" atribuído com sucesso a ${staffEmail}!`);
      setStaffEmail('');
    } catch (err: any) {
      console.error(err);
      setStaffMsg('Erro ao atribuir cargo: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col lg:flex-row text-neutral-100">
      
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-neutral-900 border-r border-neutral-800 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-red-500" />
              <div>
                <h3 className="font-black text-white uppercase tracking-wider text-sm">Painel Admin</h3>
                <span className="text-[10px] text-red-400 font-mono uppercase">{userProfile?.role}</span>
              </div>
            </div>
            <button onClick={onClose} className="text-neutral-400 hover:text-white text-xs px-2.5 py-1 bg-neutral-800 rounded-lg">
              Sair
            </button>
          </div>

          <nav className="p-4 space-y-1.5 text-xs font-semibold uppercase tracking-wider">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>

            {hasPermission('products.view') && (
              <button 
                onClick={() => setActiveTab('products')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <Package className="w-4 h-4" /> Produtos
              </button>
            )}

            {hasPermission('products.view') && (
              <button 
                onClick={() => setActiveTab('categories')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'categories' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <Tag className="w-4 h-4" /> Categorias
              </button>
            )}

            {hasPermission('orders.view') && (
              <button 
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'orders' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <ShoppingBag className="w-4 h-4" /> Pedidos
                {pendingOrdersCount > 0 && (
                  <span className="ml-auto px-2 py-0.5 bg-amber-500 text-neutral-950 font-bold rounded-full text-[10px]">
                    {pendingOrdersCount}
                  </span>
                )}
              </button>
            )}

            {hasPermission('payments.view') && (
              <button 
                onClick={() => setActiveTab('payments')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'payments' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <CreditCard className="w-4 h-4" /> Pagamentos Pix
              </button>
            )}

            {hasPermission('customers.view') && (
              <button 
                onClick={() => setActiveTab('customers')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'customers' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <Users className="w-4 h-4" /> Clientes
              </button>
            )}

            {hasPermission('staff.manage') && (
              <button 
                onClick={() => setActiveTab('staff')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'staff' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <Shield className="w-4 h-4" /> Equipe & Cargos
              </button>
            )}

            {hasPermission('settings.manage') && (
              <button 
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <Settings className="w-4 h-4" /> Configurações
              </button>
            )}

            {hasPermission('reports.view') && (
              <button 
                onClick={() => setActiveTab('logs')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'logs' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}`}
              >
                <FileText className="w-4 h-4" /> Logs & Auditoria
              </button>
            )}
          </nav>
        </div>

        <div className="p-6 border-t border-neutral-800 text-[11px] text-neutral-500 font-mono">
          Bela Vista RP Engine v3.5
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Dashboard Geral</h2>
              <p className="text-xs text-neutral-400 mt-1">Visão geral do desempenho da loja e estatísticas em tempo real.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2">
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Total de Vendas</span>
                <p className="text-2xl font-mono font-black text-emerald-400">R$ {totalSales.toFixed(2)}</p>
              </div>

              <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2">
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Total de Pedidos</span>
                <p className="text-2xl font-mono font-black text-white">{totalOrdersCount}</p>
              </div>

              <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2">
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Pedidos Pendentes</span>
                <p className="text-2xl font-mono font-black text-amber-400">{pendingOrdersCount}</p>
              </div>

              <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-2">
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Produtos Cadastrados</span>
                <p className="text-2xl font-mono font-black text-red-500">{products.length}</p>
              </div>
            </div>

            {/* Recent Orders Preview */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8">
              <h3 className="text-lg font-black text-white uppercase tracking-wider mb-6">Últimos Pedidos Recebidos</h3>
              <div className="space-y-3">
                {orders.slice(0, 5).map(order => (
                  <div key={order.id} className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white font-mono">#{order.id.slice(0, 8)}</span> — <span className="text-neutral-300">{order.characterName}</span>
                      <span className="block text-[10px] text-neutral-500 mt-0.5">{order.userEmail}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="font-mono font-bold text-emerald-400">R$ {order.total.toFixed(2)}</span>
                      <span className="px-2.5 py-1 bg-neutral-900 text-neutral-300 rounded-lg font-bold">{order.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-black text-white uppercase tracking-wider">Gerenciamento de Produtos</h2>
                <p className="text-xs text-neutral-400 mt-1">Cadastre, edite ou remova produtos e pacotes da loja.</p>
              </div>
              {hasPermission('products.create') && (
                <button
                  onClick={() => { setEditingProduct({ active: true, price: 0 }); setIsProductModalOpen(true); }}
                  className="px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Novo Produto
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map(product => (
                <div key={product.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div className="flex items-center space-x-4">
                    <img src={product.image} alt={product.name} className="w-14 h-14 rounded-xl object-cover border border-neutral-800 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-white truncate">{product.name}</h4>
                      <p className="text-xs font-mono font-bold text-emerald-400 mt-0.5">R$ {product.price.toFixed(2)}</p>
                      <span className="text-[10px] text-neutral-500">Estoque: {product.stock ?? 'Ilimitado'}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${product.active ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
                      {product.active ? 'ATIVO' : 'INATIVO'}
                    </span>

                    <div className="flex items-center space-x-2">
                      {hasPermission('products.edit') && (
                        <button
                          onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }}
                          className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                      {hasPermission('products.delete') && (
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="p-2 bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-black text-white uppercase tracking-wider">Categorias da Loja</h2>
                <p className="text-xs text-neutral-400 mt-1">Organize as seções da loja (VIP, Veículos, Dinheiro, etc.).</p>
              </div>
              <button
                onClick={() => { setEditingCategory({}); setIsCategoryModalOpen(true); }}
                className="px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Nova Categoria
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map(cat => (
                <div key={cat.id} className="p-6 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase">{cat.name}</h4>
                    <span className="text-xs text-neutral-500 font-mono">slug: {cat.slug}</span>
                  </div>
                  <div className="flex space-x-2">
                    <button onClick={() => { setEditingCategory(cat); setIsCategoryModalOpen(true); }} className="p-2 bg-neutral-800 rounded-lg text-neutral-300 hover:text-white">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteCategory(cat.id)} className="p-2 bg-neutral-800 rounded-lg text-neutral-400 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Gerenciamento de Pedidos & Entrega</h2>
              <p className="text-xs text-neutral-400 mt-1">Acompanhe pagamentos, adicione observações e marque como entregue no servidor.</p>
            </div>

            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-black text-white font-mono">#{order.id.slice(0, 8)}</span>
                      <span className="px-3 py-1 bg-neutral-950 text-neutral-300 rounded-full text-xs font-bold border border-neutral-800">{order.status}</span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-2">
                      Cliente: <span className="text-white font-semibold">{order.userEmail}</span> • Personagem: <span className="text-white font-semibold">{order.characterName}</span> (ID: <span className="text-white font-mono">{order.playerId}</span>)
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      Itens: {order.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                    </p>
                    {order.deliveryNotes && (
                      <p className="text-xs text-emerald-400 mt-2 font-mono">Nota de Entrega: {order.deliveryNotes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-lg font-mono font-black text-emerald-400">R$ {order.total.toFixed(2)}</span>
                    
                    {order.paymentProofUrl && (
                      <a href={order.paymentProofUrl} target="_blank" rel="noreferrer" className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-red-500" /> Comprovante <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-red-600"
                    >
                      <option value="AGUARDANDO PAGAMENTO">AGUARDANDO PAGAMENTO</option>
                      <option value="PAGAMENTO EM ANÁLISE">PAGAMENTO EM ANÁLISE</option>
                      <option value="PAGO">PAGO</option>
                      <option value="EM PREPARAÇÃO">EM PREPARAÇÃO</option>
                      <option value="ENTREGUE">ENTREGUE (ENTREGUE NO SERVIDOR)</option>
                      <option value="CANCELADO">CANCELADO</option>
                    </select>

                    <button
                      onClick={() => {
                        const note = prompt('Adicionar nota ou observação de entrega:', order.deliveryNotes || '');
                        if (note !== null) updateOrderStatus(order.id, order.status, note);
                      }}
                      className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold"
                    >
                      Nota
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAYMENTS TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Confirmação de Pagamentos Pix</h2>
              <p className="text-xs text-neutral-400 mt-1">Valide os comprovantes enviados pelos clientes e confirme o pagamento.</p>
            </div>

            <div className="space-y-4">
              {orders.filter(o => o.status === 'AGUARDANDO PAGAMENTO' || o.status === 'PAGAMENTO EM ANÁLISE').length === 0 ? (
                <div className="text-center py-16 bg-neutral-900 border border-neutral-800 rounded-3xl">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                  <p className="text-white font-bold">Nenhum pagamento pendente no momento</p>
                </div>
              ) : (
                orders.filter(o => o.status === 'AGUARDANDO PAGAMENTO' || o.status === 'PAGAMENTO EM ANÁLISE').map(order => (
                  <div key={order.id} className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl flex items-center justify-between">
                    <div>
                      <span className="text-sm font-black text-white font-mono">Pedido #{order.id.slice(0, 8)}</span>
                      <p className="text-xs text-neutral-400 mt-1">Cliente: {order.userEmail} • Personagem: {order.characterName} (ID: {order.playerId})</p>
                      <p className="text-sm font-mono font-black text-emerald-400 mt-2">R$ {order.total.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center space-x-3">
                      {order.paymentProofUrl && (
                        <a href={order.paymentProofUrl} target="_blank" rel="noreferrer" className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold rounded-xl flex items-center gap-2">
                          <FileText className="w-4 h-4 text-red-500" /> Ver Comprovante
                        </a>
                      )}
                      <button
                        onClick={() => updateOrderStatus(order.id, 'PAGO')}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Confirmar Pagamento
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* STAFF TAB */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Equipe & Permissões</h2>
              <p className="text-xs text-neutral-400 mt-1">Gerencie cargos administrativos por email (Owner, Gerente, Atendente, Financeiro, Moderador).</p>
            </div>

            {isOwner ? (
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 max-w-2xl space-y-6">
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Conceder ou Alterar Cargo por E-mail</h3>
                
                {staffMsg && (
                  <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-red-400 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <span>{staffMsg}</span>
                  </div>
                )}

                <form onSubmit={handleAssignStaff} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">E-mail do Usuário Cadastrado</label>
                    <input
                      type="email"
                      required
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder="usuario@email.com"
                      className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Selecione o Cargo</label>
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value as UserRole)}
                      className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-600"
                    >
                      <option value="GERENTE">GERENTE (Gerencia produtos, pedidos, clientes, categorias)</option>
                      <option value="ATENDENTE">ATENDENTE (Visualiza pedidos e atualiza status)</option>
                      <option value="FINANCEIRO">FINANCEIRO (Confirma pagamentos e relatórios)</option>
                      <option value="MODERADOR">MODERADOR (Gerencia clientes e atendimento)</option>
                      <option value="CLIENTE">CLIENTE (Remover acesso administrativo)</option>
                      {userProfile?.role === 'OWNER' && <option value="OWNER">OWNER (Acesso total)</option>}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                  >
                    Salvar Cargo do Usuário
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-6 bg-red-950/40 border border-red-900/60 rounded-3xl text-red-400 text-xs flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-red-500 shrink-0" />
                <span>Apenas o proprietário (OWNER) pode gerenciar cargos da equipe.</span>
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Clientes Cadastrados</h2>
              <p className="text-xs text-neutral-400 mt-1">Lista de jogadores registrados na loja.</p>
            </div>

            {/* We can fetch users or display order users */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <p className="text-xs text-neutral-400">Total de pedidos realizados na plataforma: <span className="text-white font-bold">{orders.length}</span></p>
            </div>
          </div>
        )}

        {/* STORE SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Configurações da Loja</h2>
              <p className="text-xs text-neutral-400 mt-1">Personalize nome, logo, banner, chaves Pix e links da cidade.</p>
            </div>

            <form onSubmit={handleUpdateSettingsSubmit} className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Nome da Loja</label>
                  <input
                    type="text"
                    value={settingsForm.storeName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                    className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">WhatsApp de Suporte</label>
                  <input
                    type="text"
                    value={settingsForm.whatsapp}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                    className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Chave Pix</label>
                  <input
                    type="text"
                    value={settingsForm.pixKey}
                    onChange={(e) => setSettingsForm({ ...settingsForm, pixKey: e.target.value })}
                    className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Nome do Beneficiário Pix</label>
                  <input
                    type="text"
                    value={settingsForm.pixBeneficiary}
                    onChange={(e) => setSettingsForm({ ...settingsForm, pixBeneficiary: e.target.value })}
                    className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">URL do Logo</label>
                <input
                  type="text"
                  value={settingsForm.logoUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">URL do Banner Principal</label>
                <input
                  type="text"
                  value={settingsForm.bannerUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, bannerUrl: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Link do Discord da Cidade</label>
                <input
                  type="text"
                  value={settingsForm.discordUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, discordUrl: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">Aviso / Banner de Anúncio no Topo</label>
                <input
                  type="text"
                  value={settingsForm.announcement}
                  onChange={(e) => setSettingsForm({ ...settingsForm, announcement: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                />
              </div>

              <button
                type="submit"
                className="py-4 px-8 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Salvar Configurações
              </button>
            </form>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Logs & Auditoria Administrativa</h2>
              <p className="text-xs text-neutral-400 mt-1">Registro imutável de todas as ações executadas por administradores.</p>
            </div>

            <div className="space-y-3">
              {auditLogs.map(log => (
                <div key={log.id} className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-red-500 font-mono uppercase">[{log.action}]</span>{' '}
                    <span className="text-white">{log.details}</span>
                    <span className="block text-[10px] text-neutral-500 mt-1 font-mono">Responsável: {log.userEmail}</span>
                  </div>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {log.createdAt?.toDate ? new Date(log.createdAt.toDate()).toLocaleString() : 'Agora'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* PRODUCT EDIT / CREATE MODAL */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl bg-neutral-900 border border-red-900/50 rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsProductModalOpen(false)} className="absolute top-6 right-6 text-neutral-400 hover:text-white">✕</button>
            <h3 className="text-xl font-black text-white uppercase tracking-wider mb-6">
              {editingProduct.id ? 'Editar Produto' : 'Novo Produto'}
            </h3>

            <form onSubmit={handleSaveProductSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-300 uppercase mb-1">Nome do Produto</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-300 uppercase mb-1">Preço (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProduct.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-300 uppercase mb-1">Categoria</label>
                  <select
                    value={editingProduct.categoryId || categories[0]?.id}
                    onChange={(e) => setEditingProduct({ ...editingProduct, categoryId: e.target.value })}
                    className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                  >
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-300 uppercase mb-1">URL da Imagem</label>
                <input
                  type="text"
                  required
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-300 uppercase mb-1">Descrição</label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="flex items-center space-x-6 pt-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured || false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                    className="w-4 h-4 rounded bg-neutral-950 border-neutral-800 text-red-600 focus:ring-0"
                  />
                  <span className="font-bold text-white">Marcar como Destaque</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.active ?? true}
                    onChange={(e) => setEditingProduct({ ...editingProduct, active: e.target.checked })}
                    className="w-4 h-4 rounded bg-neutral-950 border-neutral-800 text-red-600 focus:ring-0"
                  />
                  <span className="font-bold text-white">Ativo na Loja</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-widest rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.4)] mt-4"
              >
                Salvar Produto
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY EDIT / CREATE MODAL */}
      {isCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-neutral-900 border border-red-900/50 rounded-3xl p-6 sm:p-8">
            <button onClick={() => setIsCategoryModalOpen(false)} className="absolute top-6 right-6 text-neutral-400 hover:text-white">✕</button>
            <h3 className="text-xl font-black text-white uppercase tracking-wider mb-6">
              {editingCategory.id ? 'Editar Categoria' : 'Nova Categoria'}
            </h3>

            <form onSubmit={handleSaveCategorySubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-300 uppercase mb-1">Nome da Categoria</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-widest rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.4)] mt-4"
              >
                Salvar Categoria
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
