import { useEffect, useMemo, useState } from "react";
import {
  Beer,
  Flame,
  UtensilsCrossed,
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Settings,
  History,
  ChevronRight,
  LogOut,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import logo from "./assets/logo.png";
import {
  addProduct,
  deleteProduct,
  initDb,
  listProducts,
  listSales,
  recordSale,
  updateProduct,
} from "./db/database";
import type { CartItem, Category, Product, PublicUser, SaleRecord } from "./types";
import ProductFormModal from "./components/ProductFormModal";
import PaymentModal from "./components/PaymentModal";
import ReceiptModal from "./components/ReceiptModal";
import ManageProducts from "./components/ManageProducts";
import SalesHistoryModal from "./components/SalesHistoryModal";
import Login from "./components/Login";
import ManageUsers from "./components/ManageUsers";

const SESSION_KEY = "limas_bar_pdv_session";

const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const categoryConfig: Record<"Todos" | Category, { icon: any; color: string }> = {
  Todos: { icon: ShoppingCart, color: "from-zinc-500 to-zinc-700" },
  Cervejas: { icon: Beer, color: "from-amber-500 to-yellow-600" },
  Espetos: { icon: Flame, color: "from-red-500 to-orange-600" },
  Petiscos: { icon: UtensilsCrossed, color: "from-emerald-500 to-teal-600" },
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCat, setActiveCat] = useState<"Todos" | Category>("Todos");
  const [search, setSearch] = useState("");

  // Modals
  const [showManage, setShowManage] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [sales, setSales] = useState<SaleRecord[]>([]);

  const isAdmin = user?.role === "admin";

  // Receipt
  const [lastReceipt, setLastReceipt] = useState<{
    open: boolean;
    items: CartItem[];
    total: number;
    paid: number;
    change: number;
    method: string;
    saleId: number;
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await initDb();
        setProducts(listProducts());
        // restaura sessão
        try {
          const raw = localStorage.getItem(SESSION_KEY);
          if (raw) {
            const u = JSON.parse(raw) as PublicUser;
            if (u && u.id && u.username) setUser(u);
          }
        } catch {
          /* ignora */
        }
        setReady(true);
      } catch (e) {
        console.error("Erro ao iniciar banco:", e);
      }
    })();
  }, []);

  const handleLogin = (u: PublicUser) => {
    setUser(u);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    } catch {
      /* ignora */
    }
  };

  const handleLogout = () => {
    if (cart.length > 0) {
      if (!confirm("Há itens na comanda. Deseja realmente sair?")) return;
    }
    setUser(null);
    setCart([]);
    setShowManage(false);
    setShowHistory(false);
    setShowUsers(false);
    setShowPayment(false);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignora */
    }
  };

  const refresh = () => setProducts(listProducts());

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const okCat = activeCat === "Todos" || p.category === activeCat;
      const okSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return okCat && okSearch;
    });
  }, [products, activeCat, search]);

  const total = useMemo(
    () => cart.reduce((acc, it) => acc + it.product.price * it.qty, 0),
    [cart]
  );
  const totalQty = useMemo(
    () => cart.reduce((acc, it) => acc + it.qty, 0),
    [cart]
  );

  const addToCart = (p: Product) => {
    if (p.stock <= 0) return;
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      if (found) {
        if (found.qty >= p.stock) return prev;
        return prev.map((i) =>
          i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const incQty = (id: number) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.product.id !== id) return i;
        if (i.qty >= i.product.stock) return i;
        return { ...i, qty: i.qty + 1 };
      })
    );
  };
  const decQty = (id: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  };
  const removeItem = (id: number) =>
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  const clearCart = () => setCart([]);

  // Manage products handlers
  const handleSaveProduct = (
    p: Omit<Product, "id"> & { id?: number }
  ) => {
    if (p.id != null) {
      updateProduct(p as Product);
    } else {
      const { id: _id, ...rest } = p;
      void _id;
      addProduct(rest);
    }
    refresh();
    setShowForm(false);
    setEditing(null);
  };

  const handleDeleteProduct = (p: Product) => {
    if (confirm(`Remover "${p.name}"?`)) {
      deleteProduct(p.id);
      refresh();
      // remover do carrinho se estiver lá
      setCart((prev) => prev.filter((i) => i.product.id !== p.id));
    }
  };

  // Pagamento
  const handleConfirmPayment = (paid: number, change: number, method: string) => {
    const saleId = recordSale({
      total,
      paid,
      change,
      payment_method: method,
      cashier: user?.name,
      items: cart.map((i) => ({
        product_id: i.product.id,
        name: i.product.name,
        qty: i.qty,
        price: i.product.price,
      })),
    });
    refresh();
    setShowPayment(false);
    setLastReceipt({
      open: true,
      items: cart,
      total,
      paid,
      change,
      method,
      saleId,
    });
    setCart([]);
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
        <img src={logo} alt="Lima's Bar" className="w-72 mb-6 animate-pulse" />
        <div className="text-amber-400 font-semibold">Carregando banco de dados...</div>
        <div className="text-zinc-500 text-sm mt-1">Inicializando SQLite</div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-black to-zinc-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-black/80 border-b border-zinc-800">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Lima's Bar" className="h-12 md:h-14" />
            <div className="hidden md:block">
              <div className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                Sistema PDV
              </div>
              <div className="text-xs text-zinc-500"></div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={() => {
                    setSales(listSales());
                    setShowHistory(true);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-2 text-sm font-semibold transition"
                >
                  <History size={18} />
                  <span className="hidden sm:inline">Histórico</span>
                </button>
                <button
                  onClick={() => setShowUsers(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 px-3 py-2 text-sm font-bold text-white transition"
                >
                  <Users size={18} />
                  <span className="hidden sm:inline">Usuários</span>
                </button>
                <button
                  onClick={() => setShowManage(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-2 text-sm font-bold text-black transition"
                >
                  <Settings size={18} />
                  <span className="hidden sm:inline">Produtos</span>
                </button>
              </>
            )}

            {/* User badge + logout */}
            <div className="flex items-center gap-2 ml-1 pl-2 border-l border-zinc-800">
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-sm font-bold text-white">{user.name}</span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    isAdmin
                      ? "bg-purple-500/20 text-purple-300"
                      : "bg-blue-500/20 text-blue-300"
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isAdmin
                    ? "bg-purple-500/20 text-purple-300"
                    : "bg-blue-500/20 text-blue-300"
                }`}
                title={`${user.name} (${user.role})`}
              >
                {isAdmin ? <ShieldCheck size={18} /> : <UserCog size={18} />}
              </div>
              <button
                onClick={handleLogout}
                title="Sair"
                className="flex items-center gap-1 rounded-lg bg-zinc-800 hover:bg-red-500/20 hover:text-red-300 text-zinc-300 px-2.5 py-2 text-sm font-semibold transition"
              >
                <LogOut size={16} />
                <span className="hidden md:inline">Sair</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto p-4 grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-4">
        {/* Coluna produtos */}
        <main>
          {/* Busca */}
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar produto..."
              className="w-full rounded-xl bg-zinc-900 border border-zinc-800 pl-10 pr-3 py-3 text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* Categorias */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
            {(Object.keys(categoryConfig) as ("Todos" | Category)[]).map((c) => {
              const Icon = categoryConfig[c].icon;
              const active = activeCat === c;
              return (
                <button
                  key={c}
                  onClick={() => setActiveCat(c)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 font-semibold whitespace-nowrap transition border ${
                    active
                      ? `bg-gradient-to-r ${categoryConfig[c].color} text-white border-transparent shadow-lg`
                      : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  <Icon size={18} />
                  {c}
                </button>
              );
            })}
          </div>

          {/* Grade de produtos */}
          {filteredProducts.length === 0 ? (
            <div className="text-center text-zinc-500 py-20 rounded-2xl border border-dashed border-zinc-800">
              Nenhum produto encontrado.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredProducts.map((p) => {
                const out = p.stock <= 0;
                return (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    disabled={out}
                    className={`group relative rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-4 text-left transition hover:border-amber-500/60 hover:scale-[1.02] active:scale-95 ${
                      out ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="text-4xl">{p.emoji}</div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          p.category === "Cervejas"
                            ? "bg-amber-500/20 text-amber-400"
                            : p.category === "Espetos"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {p.category}
                      </span>
                    </div>
                    <div className="mt-3 font-bold text-white text-sm leading-tight line-clamp-2 min-h-[2.5rem]">
                      {p.name}
                    </div>
                    <div className="mt-2 flex items-end justify-between">
                      <div className="text-amber-400 font-extrabold text-lg">
                        {formatBRL(p.price)}
                      </div>
                      <div
                        className={`text-xs font-medium ${
                          p.stock < 5 ? "text-red-400" : "text-zinc-500"
                        }`}
                      >
                        {out ? "Esgotado" : `${p.stock} un.`}
                      </div>
                    </div>
                    {!out && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
                        <div className="rounded-full bg-amber-500 p-1.5 text-black shadow-lg">
                          <Plus size={14} strokeWidth={3} />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </main>

        {/* Coluna carrinho */}
        <aside className="lg:sticky lg:top-[88px] lg:h-[calc(100vh-104px)] flex flex-col rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-800 p-4">
            <div className="flex items-center gap-2">
              <ShoppingCart size={20} className="text-amber-400" />
              <h2 className="font-extrabold text-lg">Comanda</h2>
              {totalQty > 0 && (
                <span className="rounded-full bg-amber-500 text-black text-xs font-bold px-2 py-0.5">
                  {totalQty}
                </span>
              )}
            </div>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-zinc-400 hover:text-red-400 transition text-sm flex items-center gap-1"
              >
                <Trash2 size={14} /> Limpar
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {cart.length === 0 ? (
              <div className="text-center text-zinc-500 py-16 px-4">
                <ShoppingCart size={48} className="mx-auto opacity-30 mb-3" />
                <p className="font-medium">Comanda vazia</p>
                <p className="text-xs mt-1">
                  Toque nos produtos para adicionar
                </p>
              </div>
            ) : (
              cart.map((it) => (
                <div
                  key={it.product.id}
                  className="flex items-center gap-2 rounded-xl bg-zinc-800/70 border border-zinc-700/60 p-2.5"
                >
                  <div className="text-2xl">{it.product.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-white text-sm truncate">
                      {it.product.name}
                    </div>
                    <div className="text-xs text-zinc-400">
                      {formatBRL(it.product.price)} cada
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => decQty(it.product.id)}
                      className="rounded-lg bg-zinc-700 hover:bg-zinc-600 p-1.5 transition"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-7 text-center font-bold">{it.qty}</span>
                    <button
                      onClick={() => incQty(it.product.id)}
                      disabled={it.qty >= it.product.stock}
                      className="rounded-lg bg-zinc-700 hover:bg-zinc-600 p-1.5 transition disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="w-20 text-right font-bold text-amber-400">
                    {formatBRL(it.qty * it.product.price)}
                  </div>
                  <button
                    onClick={() => removeItem(it.product.id)}
                    className="text-zinc-500 hover:text-red-400 p-1 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-zinc-800 p-4 space-y-3 bg-black/40">
            <div className="flex justify-between text-zinc-300 text-sm">
              <span>Itens</span>
              <span>{totalQty}</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-zinc-300 font-semibold">TOTAL</span>
              <span className="text-3xl font-extrabold text-amber-400">
                {formatBRL(total)}
              </span>
            </div>
            <button
              onClick={() => setShowPayment(true)}
              disabled={cart.length === 0}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-3.5 font-extrabold text-white text-lg hover:from-emerald-400 hover:to-emerald-500 transition shadow-lg shadow-emerald-500/30 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              Finalizar Venda <ChevronRight size={20} />
            </button>
          </div>
        </aside>
      </div>

      {/* Modais */}
      <ManageProducts
        open={showManage}
        products={products}
        onClose={() => setShowManage(false)}
        onAdd={() => {
          setEditing(null);
          setShowForm(true);
        }}
        onEdit={(p) => {
          setEditing(p);
          setShowForm(true);
        }}
        onDelete={handleDeleteProduct}
      />

      <ProductFormModal
        open={showForm}
        product={editing}
        onClose={() => {
          setShowForm(false);
          setEditing(null);
        }}
        onSave={handleSaveProduct}
      />

      <PaymentModal
        open={showPayment}
        total={total}
        onClose={() => setShowPayment(false)}
        onConfirm={handleConfirmPayment}
      />

      {lastReceipt && (
        <ReceiptModal
          open={lastReceipt.open}
          items={lastReceipt.items}
          total={lastReceipt.total}
          paid={lastReceipt.paid}
          change={lastReceipt.change}
          method={lastReceipt.method}
          saleId={lastReceipt.saleId}
          onClose={() => setLastReceipt(null)}
        />
      )}

      <SalesHistoryModal
        open={showHistory}
        sales={sales}
        onClose={() => setShowHistory(false)}
      />

      {showUsers && isAdmin && (
        <ManageUsers
          currentUserId={user.id}
          onClose={() => setShowUsers(false)}
        />
      )}
    </div>
  );
}
