export type Category = "Cervejas" | "Espetos" | "Petiscos";

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  stock: number;
  emoji: string;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export interface SaleRecord {
  id: number;
  total: number;
  paid: number;
  change: number;
  payment_method: string;
  created_at: string;
  cashier?: string;
  items: { name: string; qty: number; price: number }[];
}

export type UserRole = "admin" | "operador";

export interface User {
  id: number;
  username: string;
  password_hash: string;
  name: string;
  role: UserRole;
  active: boolean;
  created_at: string;
}

export type PublicUser = Omit<User, "password_hash">;
