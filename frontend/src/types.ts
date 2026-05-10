export interface Product {
  productID: string;
  productName: string;
  manufacturer: string;
  owner: string;
  location: string;
  status: string;
  timestamp: string;
}

export interface ProductHistory {
  txId: string;
  value: Product;
  timestamp: string;
  isDelete: boolean;
}

export interface User {
  id: string;
  username: string;
  role: 'MANUFACTURER' | 'DISTRIBUTOR' | 'RETAILER' | 'ADMIN';
  email: string;
}

export interface TransactionSummary {
  totalProducts: number;
  inTransit: number;
  delivered: number;
  recentTransactions: ProductHistory[];
}
