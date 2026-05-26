export type ProductCategory =
  | 'trees_ornamental'
  | 'trees_fruit'
  | 'shrubs'
  | 'perennials'
  | 'annuals'
  | 'succulents'
  | 'herbs'
  | 'vegetables'
  | 'indoor'
  | 'grass'
  | 'soil_fertilizer'
  | 'pots'
  | 'tools';

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  trees_ornamental: 'עצי נוי',
  trees_fruit: 'עצי פרי',
  shrubs: 'שיחים',
  perennials: 'רב שנתיים',
  annuals: 'חד שנתיים',
  succulents: 'סוקולנטים וקקטוסים',
  herbs: 'עשבי תיבול',
  vegetables: 'ירקות',
  indoor: 'צמחי בית',
  grass: 'דשא וכיסוי קרקע',
  soil_fertilizer: 'אדמה ודשן',
  pots: 'עציצים וכלים',
  tools: 'כלי גינון',
};

export type WateringLevel = 'low' | 'medium' | 'high';
export type SunExposure = 'full' | 'partial' | 'shade';
export type Season = 'spring' | 'summer' | 'fall' | 'winter' | 'all_year';

export interface Product {
  id: string;
  name: string;
  scientificName?: string;
  category: ProductCategory;
  sku: string;
  barcode?: string;
  price: number;
  wholesalePrice?: number;
  cost?: number;
  stock: number;
  minStock: number;
  unit: 'unit' | 'kg' | 'liter';
  supplier?: string;
  watering?: WateringLevel;
  sunExposure?: SunExposure;
  seasons?: Season[];
  careInstructions?: string;
  location?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CustomerType = 'retail' | 'contractor' | 'municipality' | 'wholesale';

export const CUSTOMER_TYPE_LABELS: Record<CustomerType, string> = {
  retail: 'פרטי',
  contractor: 'קבלן גינון',
  municipality: 'עירייה / רשות',
  wholesale: 'סיטונאי',
};

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  taxId?: string;
  type: CustomerType;
  loyaltyPoints: number;
  totalPurchases: number;
  notes?: string;
  createdAt: string;
  lastPurchase?: string;
}

export type PaymentMethod = 'credit' | 'cash' | 'bit' | 'bank_transfer' | 'check';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  credit: 'כרטיס אשראי',
  cash: 'מזומן',
  bit: 'ביט',
  bank_transfer: 'העברה בנקאית',
  check: "צ'ק",
};

export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'refunded';
export type OrderSource = 'pos' | 'online' | 'phone';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'ממתין',
  completed: 'הושלם',
  cancelled: 'בוטל',
  refunded: 'זוכה',
};

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName?: string;
  items: OrderItem[];
  subtotal: number;
  vatAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  source: OrderSource;
  invoiceNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  address?: string;
  taxId?: string;
  categories: ProductCategory[];
  paymentTerms?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AppSettings {
  businessName: string;
  businessPhone: string;
  businessAddress: string;
  businessTaxId: string;
  vatRate: number;
  currency: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  shopifyConnected: boolean;
  shopifyStore?: string;
  hashavshevet_connected: boolean;
  hashavshevet_apiKey?: string;
  emailConnected: boolean;
  emailAddress?: string;
  enableLoyalty: boolean;
  loyaltyPointsPerShekel: number;
  advancedFeaturesUnlocked: boolean;
  featuresDiscovered: string[];
}

export interface DashboardStats {
  todaySales: number;
  todayOrders: number;
  weekSales: number;
  monthSales: number;
  lowStockCount: number;
  pendingOrders: number;
  totalCustomers: number;
  newCustomersThisMonth: number;
}
