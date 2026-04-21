import { X } from "lucide-react";
import type { SaleRecord } from "../types";

interface Props {
  open: boolean;
  sales: SaleRecord[];
  onClose: () => void;
}

const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function SalesHistoryModal({ open, sales, onClose }: Props) {
  if (!open) return null;
  const totalDay = sales.reduce((acc, s) => acc + s.total, 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-700 p-5">
          <div>
            <h2 className="text-xl font-bold text-white">Histórico de Vendas</h2>
            <p className="text-sm text-amber-400 font-semibold">
              Total: {formatBRL(totalDay)} • {sales.length} vendas
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-zinc-800 p-2 text-zinc-300 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {sales.length === 0 && (
            <div className="text-center text-zinc-500 py-12">
              Nenhuma venda registrada ainda.
            </div>
          )}
          {sales.map((s) => (
            <div
              key={s.id}
              className="rounded-xl bg-zinc-800/60 border border-zinc-700 p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-bold text-white">Pedido #{s.id}</div>
                  <div className="text-xs text-zinc-400">
                    {new Date(s.created_at).toLocaleString("pt-BR")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-amber-400 font-extrabold text-lg">
                    {formatBRL(s.total)}
                  </div>
                  <div className="text-xs text-zinc-400">{s.payment_method}</div>
                </div>
              </div>
              <div className="text-xs text-zinc-300 space-y-0.5 border-t border-zinc-700 pt-2 mt-2">
                {s.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>
                      {it.qty}x {it.name}
                    </span>
                    <span>{formatBRL(it.qty * it.price)}</span>
                  </div>
                ))}
              </div>
              {s.change > 0 && (
                <div className="mt-2 text-xs text-emerald-400 font-semibold">
                  Troco: {formatBRL(s.change)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
