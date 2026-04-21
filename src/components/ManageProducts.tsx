import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X, Search } from "lucide-react";
import type { Category, Product } from "../types";

interface Props {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onAdd: () => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
}

const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const cats: ("Todos" | Category)[] = ["Todos", "Cervejas", "Espetos", "Petiscos"];

export default function ManageProducts({
  open,
  products,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  const [filter, setFilter] = useState<"Todos" | Category>("Todos");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const okCat = filter === "Todos" || p.category === filter;
      const okSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return okCat && okSearch;
    });
  }, [products, filter, search]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-700 p-5">
          <h2 className="text-xl font-bold text-white">Gerenciar Produtos</h2>
          <div className="flex gap-2">
            <button
              onClick={onAdd}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-black hover:bg-amber-400 transition"
            >
              <Plus size={18} /> Novo
            </button>
            <button
              onClick={onClose}
              className="rounded-lg bg-zinc-800 p-2 text-zinc-300 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-5 border-b border-zinc-800 space-y-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar produto..."
              className="w-full rounded-lg bg-zinc-800 border border-zinc-700 pl-10 pr-3 py-2.5 text-white focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  filter === c
                    ? "bg-amber-500 text-black"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="text-center text-zinc-500 py-12">Nenhum produto encontrado.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl bg-zinc-800/60 border border-zinc-700 p-3"
                >
                  <div className="text-3xl">{p.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white truncate">{p.name}</div>
                    <div className="text-xs text-zinc-400">
                      {p.category} • Estoque: {p.stock}
                    </div>
                    <div className="text-amber-400 font-bold mt-0.5">
                      {formatBRL(p.price)}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => onEdit(p)}
                      className="rounded-lg bg-blue-600/80 hover:bg-blue-500 p-2 text-white transition"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(p)}
                      className="rounded-lg bg-red-600/80 hover:bg-red-500 p-2 text-white transition"
                      title="Remover"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
