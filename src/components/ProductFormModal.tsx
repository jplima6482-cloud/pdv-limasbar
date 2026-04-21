import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Category, Product } from "../types";

interface Props {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onSave: (p: Omit<Product, "id"> & { id?: number }) => void;
}

const categories: Category[] = ["Cervejas", "Espetos", "Petiscos"];
const emojiSuggestions = ["🍺", "🍻", "🍾", "🥫", "🥩", "🍗", "🌭", "❤️", "🧀", "🍢", "🍟", "🌶️", "🥟", "🥔", "🥓", "🍽️"];

export default function ProductFormModal({ open, product, onClose, onSave }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("Cervejas");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [emoji, setEmoji] = useState("🍺");

  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategory(product.category);
      setPrice(String(product.price));
      setStock(String(product.stock));
      setEmoji(product.emoji);
    } else {
      setName("");
      setCategory("Cervejas");
      setPrice("");
      setStock("");
      setEmoji("🍺");
    }
  }, [product, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(price.replace(",", "."));
    const stockNum = parseInt(stock, 10);
    if (!name.trim() || isNaN(priceNum) || priceNum < 0 || isNaN(stockNum) || stockNum < 0) {
      return;
    }
    onSave({
      id: product?.id,
      name: name.trim(),
      category,
      price: priceNum,
      stock: stockNum,
      emoji,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-700 p-5">
          <h2 className="text-xl font-bold text-white">
            {product ? "Editar Produto" : "Novo Produto"}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition">
            <X size={22} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Nome</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Ícone</label>
              <select
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none"
              >
                {emojiSuggestions.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Preço (R$)</label>
              <input
                type="text"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Estoque</label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none"
                required
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-white font-medium hover:bg-zinc-700 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-black font-bold hover:from-amber-400 hover:to-orange-400 transition shadow-lg shadow-amber-500/20"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
