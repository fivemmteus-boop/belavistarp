export type UserRole = 'OWNER' | 'GERENTE' | 'ATENDENTE' | 'FINANCEIRO' | 'MODERADOR' | 'CLIENTE';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  customPermissions?: string[];
  createdAt: any;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  featured?: boolean;
  active: boolean;
  stock?: number;
  options?: { name: string; priceModifier: number }[];
  createdAt: any;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  order?: number;
}

export type OrderStatus = 
  | 'AGUARDANDO PAGAMENTO' 
  | 'PAGAMENTO EM ANÁLISE' 
  | 'PAGO' 
  | 'EM PREPARAÇÃO' 
  | 'ENTREGUE' 
  | 'CANCELADO';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedOption?: { name: string; priceModifier: number };
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  characterName: string;
  playerId: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    selectedOption?: string;
  }[];
  total: number;
  status: OrderStatus;
  paymentProofUrl?: string;
  deliveryNotes?: string;
  updatedBy?: string;
  createdAt: any;
  updatedAt: any;
}

export interface StoreSettings {
  storeName: string;
  logoUrl: string;
  bannerUrl: string;
  primaryColor: string;
  discordUrl: string;
  whatsapp: string;
  pixKey: string;
  pixBeneficiary: string;
  terms: string;
  deliveryRules: string;
  announcement: string;
}

export interface AuditLog {
  id: string;
  userEmail: string;
  action: string;
  details: string;
  createdAt: any;
}

export type Permission =
  | 'products.view'
  | 'products.create'
  | 'products.edit'
  | 'products.delete'
  | 'orders.view'
  | 'orders.update'
  | 'payments.view'
  | 'payments.approve'
  | 'customers.view'
  | 'customers.manage'
  | 'reports.view'
  | 'staff.manage'
  | 'settings.manage';
