// Banco de dados local persistente em localStorage.
// Mantém uma API estilo SQL (tabelas: products, sales, sale_items, users)
// para simular um banco relacional sem depender de WASM/CDN.
// Funciona 100% offline e em file://.
import type { Product, PublicUser, SaleRecord, User, UserRole } from "../types";

const STORAGE_KEY = "limas_bar_pdv_db_v3";

interface SaleItemRow {
  id: number;
  sale_id: number;
  product_name: string;
  qty: number;
  price: number;
}

interface SaleRow {
  id: number;
  total: number;
  paid: number;
  change: number;
  payment_method: string;
  created_at: string;
  cashier?: string;
}

interface DBShape {
  products: Product[];
  sales: SaleRow[];
  sale_items: SaleItemRow[];
  users: User[];
  seq: { products: number; sales: number; sale_items: number; users: number };
}

const seedProducts: Omit<Product, "id">[] = [
  // Cervejas
  { name: "Brahma 600ml", category: "Cervejas", price: 12.0, stock: 50, emoji: "🍺" },
  { name: "Skol Lata 350ml", category: "Cervejas", price: 6.5, stock: 80, emoji: "🥫" },
  { name: "Heineken Long Neck", category: "Cervejas", price: 10.0, stock: 40, emoji: "🍻" },
  { name: "Original 600ml", category: "Cervejas", price: 14.0, stock: 30, emoji: "🍺" },
  { name: "Corona 355ml", category: "Cervejas", price: 11.0, stock: 25, emoji: "🍾" },
  { name: "Stella Artois 275ml", category: "Cervejas", price: 9.0, stock: 35, emoji: "🍻" },
  // Espetos
  { name: "Espeto de Carne", category: "Espetos", price: 10.0, stock: 30, emoji: "🥩" },
  { name: "Espeto de Frango", category: "Espetos", price: 8.0, stock: 30, emoji: "🍗" },
  { name: "Espeto de Linguiça", category: "Espetos", price: 9.0, stock: 25, emoji: "🌭" },
  { name: "Espeto de Coração", category: "Espetos", price: 11.0, stock: 20, emoji: "❤️" },
  { name: "Espeto de Queijo", category: "Espetos", price: 9.0, stock: 20, emoji: "🧀" },
  { name: "Espeto Misto", category: "Espetos", price: 12.0, stock: 15, emoji: "🍢" },
  // Petiscos
  { name: "Porção de Batata Frita", category: "Petiscos", price: 25.0, stock: 20, emoji: "🍟" },
  { name: "Calabresa Acebolada", category: "Petiscos", price: 32.0, stock: 15, emoji: "🌶️" },
  { name: "Frango à Passarinho", category: "Petiscos", price: 38.0, stock: 12, emoji: "🍗" },
  { name: "Pastel de Carne", category: "Petiscos", price: 8.0, stock: 30, emoji: "🥟" },
  { name: "Mandioca Frita", category: "Petiscos", price: 22.0, stock: 18, emoji: "🥔" },
  { name: "Torresmo", category: "Petiscos", price: 28.0, stock: 15, emoji: "🥓" },
];

// Hash simples (não-criptográfico, mas suficiente para evitar senha em texto puro no localStorage)
function hashPassword(pw: string): string {
  let h1 = 0xdeadbeef ^ pw.length;
  let h2 = 0x41c6ce57 ^ pw.length;
  for (let i = 0; i < pw.length; i++) {
    const ch = pw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const out = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return "h_" + out.toString(36) + "_" + pw.length.toString(36);
}

const seedUsers: { username: string; password: string; name: string; role: UserRole }[] = [
  { username: "admin", password: "admin123", name: "Administrador", role: "admin" },
  { username: "operador", password: "operador123", name: "Operador de Caixa", role: "operador" },
];

let db: DBShape | null = null;

function emptyDb(): DBShape {
  return {
    products: [],
    sales: [],
    sale_items: [],
    users: [],
    seq: { products: 0, sales: 0, sale_items: 0, users: 0 },
  };
}

function persist() {
  if (!db) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    console.error("Erro ao salvar banco:", e);
  }
}

function load(): DBShape | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DBShape;
    if (
      !parsed.products ||
      !parsed.sales ||
      !parsed.sale_items ||
      !parsed.users ||
      !parsed.seq
    )
      return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function initDb(): Promise<void> {
  if (db) return;
  const loaded = load();
  if (loaded) {
    db = loaded;
    // Garante que os usuários padrão existam (caso o banco antigo não tenha)
    ensureSeedUsers();
    return;
  }
  // Primeira execução: criar e popular
  db = emptyDb();
  for (const p of seedProducts) {
    db.seq.products += 1;
    db.products.push({ id: db.seq.products, ...p });
  }
  ensureSeedUsers();
  persist();
}

function ensureSeedUsers() {
  if (!db) return;
  const created_at = new Date().toISOString();
  for (const u of seedUsers) {
    const exists = db.users.some((x) => x.username.toLowerCase() === u.username.toLowerCase());
    if (!exists) {
      db.seq.users += 1;
      db.users.push({
        id: db.seq.users,
        username: u.username,
        password_hash: hashPassword(u.password),
        name: u.name,
        role: u.role,
        active: true,
        created_at,
      });
    }
  }
  persist();
}

function getDb(): DBShape {
  if (!db) throw new Error("DB não inicializado");
  return db;
}

// ============ PRODUCTS ============
export function listProducts(): Product[] {
  const d = getDb();
  return [...d.products].sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.name.localeCompare(b.name);
  });
}

export function addProduct(p: Omit<Product, "id">) {
  const d = getDb();
  d.seq.products += 1;
  d.products.push({ id: d.seq.products, ...p });
  persist();
}

export function updateProduct(p: Product) {
  const d = getDb();
  const idx = d.products.findIndex((x) => x.id === p.id);
  if (idx >= 0) {
    d.products[idx] = { ...p };
    persist();
  }
}

export function deleteProduct(id: number) {
  const d = getDb();
  d.products = d.products.filter((p) => p.id !== id);
  persist();
}

function decrementStock(id: number, qty: number) {
  const d = getDb();
  const p = d.products.find((x) => x.id === id);
  if (p) p.stock = Math.max(0, p.stock - qty);
}

// ============ SALES ============
export interface RecordSaleInput {
  total: number;
  paid: number;
  change: number;
  payment_method: string;
  cashier?: string;
  items: { product_id: number; name: string; qty: number; price: number }[];
}

export function recordSale(sale: RecordSaleInput): number {
  const d = getDb();
  const snapshot = JSON.stringify(d);
  try {
    d.seq.sales += 1;
    const saleId = d.seq.sales;
    const created_at = new Date().toISOString();
    d.sales.push({
      id: saleId,
      total: sale.total,
      paid: sale.paid,
      change: sale.change,
      payment_method: sale.payment_method,
      created_at,
      cashier: sale.cashier,
    });
    for (const it of sale.items) {
      d.seq.sale_items += 1;
      d.sale_items.push({
        id: d.seq.sale_items,
        sale_id: saleId,
        product_name: it.name,
        qty: it.qty,
        price: it.price,
      });
      decrementStock(it.product_id, it.qty);
    }
    persist();
    return saleId;
  } catch (e) {
    db = JSON.parse(snapshot) as DBShape;
    throw e;
  }
}

export function listSales(): SaleRecord[] {
  const d = getDb();
  const sales = [...d.sales].sort((a, b) => b.id - a.id).slice(0, 50);
  return sales.map((s) => ({
    id: s.id,
    total: s.total,
    paid: s.paid,
    change: s.change,
    payment_method: s.payment_method,
    created_at: s.created_at,
    cashier: s.cashier,
    items: d.sale_items
      .filter((it) => it.sale_id === s.id)
      .map((it) => ({ name: it.product_name, qty: it.qty, price: it.price })),
  }));
}

// ============ USERS / AUTH ============
function toPublicUser(u: User): PublicUser {
  const { password_hash: _ph, ...rest } = u;
  return rest;
}

export function listUsers(): PublicUser[] {
  const d = getDb();
  return [...d.users]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(toPublicUser);
}

export function authenticate(
  username: string,
  password: string
): { ok: true; user: PublicUser } | { ok: false; error: string } {
  const d = getDb();
  const u = d.users.find(
    (x) => x.username.toLowerCase() === username.trim().toLowerCase()
  );
  if (!u) return { ok: false, error: "Usuário não encontrado" };
  if (!u.active) return { ok: false, error: "Usuário desativado. Contate o administrador." };
  if (u.password_hash !== hashPassword(password)) {
    return { ok: false, error: "Senha incorreta" };
  }
  return { ok: true, user: toPublicUser(u) };
}

export interface AddUserInput {
  username: string;
  password: string;
  name: string;
  role: UserRole;
  active?: boolean;
}

export function addUser(input: AddUserInput): { ok: boolean; error?: string } {
  const d = getDb();
  const username = input.username.trim();
  if (!username) return { ok: false, error: "Informe o nome de usuário" };
  if (username.length < 3) return { ok: false, error: "Usuário deve ter ao menos 3 caracteres" };
  if (!input.password || input.password.length < 4)
    return { ok: false, error: "Senha deve ter ao menos 4 caracteres" };
  if (!input.name.trim()) return { ok: false, error: "Informe o nome completo" };
  if (d.users.some((u) => u.username.toLowerCase() === username.toLowerCase()))
    return { ok: false, error: "Já existe um usuário com este nome de login" };

  d.seq.users += 1;
  d.users.push({
    id: d.seq.users,
    username,
    password_hash: hashPassword(input.password),
    name: input.name.trim(),
    role: input.role,
    active: input.active ?? true,
    created_at: new Date().toISOString(),
  });
  persist();
  return { ok: true };
}

export interface UpdateUserInput {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  active: boolean;
  password?: string; // se vazio, não altera
}

export function updateUser(input: UpdateUserInput): { ok: boolean; error?: string } {
  const d = getDb();
  const u = d.users.find((x) => x.id === input.id);
  if (!u) return { ok: false, error: "Usuário não encontrado" };
  const username = input.username.trim();
  if (username.length < 3) return { ok: false, error: "Usuário deve ter ao menos 3 caracteres" };
  if (!input.name.trim()) return { ok: false, error: "Informe o nome completo" };
  if (
    d.users.some(
      (x) => x.id !== u.id && x.username.toLowerCase() === username.toLowerCase()
    )
  )
    return { ok: false, error: "Já existe outro usuário com este login" };
  if (input.password) {
    if (input.password.length < 4)
      return { ok: false, error: "Senha deve ter ao menos 4 caracteres" };
    u.password_hash = hashPassword(input.password);
  }
  u.username = username;
  u.name = input.name.trim();
  u.role = input.role;
  u.active = input.active;
  persist();
  return { ok: true };
}

export function deleteUser(id: number): { ok: boolean; error?: string } {
  const d = getDb();
  const u = d.users.find((x) => x.id === id);
  if (!u) return { ok: false, error: "Usuário não encontrado" };
  // Garante que sempre exista pelo menos um admin ativo
  const remainingAdmins = d.users.filter(
    (x) => x.id !== id && x.role === "admin" && x.active
  );
  if (u.role === "admin" && remainingAdmins.length === 0) {
    return { ok: false, error: "Não é possível remover o último administrador" };
  }
  d.users = d.users.filter((x) => x.id !== id);
  persist();
  return { ok: true };
}

export function resetDatabase() {
  localStorage.removeItem(STORAGE_KEY);
  db = null;
}
