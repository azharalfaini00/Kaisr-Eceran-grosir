export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  priceRetail: number;      // Harga Eceran
  priceWholesale: number;    // Harga Grosir
  minWholesaleQty: number;   // Minimal Qty untuk Harga Grosir
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  priceUsed: number;         // Harga yang akhirnya dipakai (Eceran / Grosir)
  isWholesaleApplied: boolean;
}

export interface TransactionItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  price: number;
  isWholesale: boolean;
  subtotal: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  timestamp: string;
  items: TransactionItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  change: number;
  isVoided?: boolean;
}

export interface DashboardStatsData {
  totalRevenue: number;
  totalTransactions: number;
  totalItemsSold: number;
  lowStockCount: number;
}
