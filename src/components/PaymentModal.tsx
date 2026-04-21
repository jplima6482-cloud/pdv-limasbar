import { useEffect, useMemo, useState } from "react";
import { X, Banknote, CreditCard, QrCode } from "lucide-react";

interface Props {
  open: boolean;
  total: number;
  onClose: () => void;
  onConfirm: (paid: number, change: number, method: string) => void;
}

const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const quickValues = [5, 10, 20, 50, 100, 200];

export default function PaymentModal({ open, total, onClose, onConfirm }: Props) {
  const [method, setMethod] = useState("Dinheiro");
  const [paidStr, setPaidStr] = useState("");

  useEffect(() => {
    if (open) {
      setMethod("Dinheiro");
      setPaidStr("");
    }
  }, [open]);

  const paid = useMemo(() => {
    const v = parseFloat(paidStr.replace(",", "."));
    return isNaN(v) ? 0 : v;
  }, [paidStr]);

  const isCash = method === "Dinheiro";
  const effectivePaid = isCash ? paid : total;
  const change = effectivePaid - total;
  const canConfirm = isCash ? paid >= total : true;

  if (!open) return null;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm(effectivePaid, Math.max(0, change), method);
  };

  const addQuick = (v: number) => {
    setPaidStr(String((paid || 0) + v));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-700 p-5">
          <h2 className="text-xl font-bold text-white">Finalizar Venda</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition">
            <X size={22} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Total */}
          <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-5 text-black shadow-lg">
            <div className="text-sm font-semibold uppercase tracking-wider opacity-80">
              Total a pagar
            </div>
            <div className="text-4xl font-extrabold">{formatBRL(total)}</div>
          </div>

          {/* Métodos */}
          <div>
            <div className="text-sm font-medium text-zinc-300 mb-2">Forma de pagamento</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "Dinheiro", icon: Banknote },
                { id: "Cartão", icon: CreditCard },
                { id: "PIX", icon: QrCode },
              ].map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setMethod(id)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border-2 p-3 transition ${
                    method === id
                      ? "border-amber-500 bg-amber-500/10 text-amber-400"
                      : "border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-600"
                  }`}
                >
                  <Icon size={22} />
                  <span className="text-sm font-medium">{id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Valor pago (só dinheiro) */}
          {isCash && (
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Valor recebido (R$)
              </label>
              <input
                autoFocus
                type="text"
                inputMode="decimal"
                value={paidStr}
                onChange={(e) => setPaidStr(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-3 text-2xl font-bold text-white focus:border-amber-500 focus:outline-none"
              />
              <div className="grid grid-cols-6 gap-2 mt-2">
                {quickValues.map((v) => (
                  <button
                    key={v}
                    onClick={() => addQuick(v)}
                    className="rounded-lg bg-zinc-800 border border-zinc-700 py-2 text-sm font-semibold text-white hover:bg-zinc-700 transition"
                  >
                    +{v}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPaidStr(String(total))}
                className="mt-2 w-full rounded-lg bg-zinc-800 border border-zinc-700 py-2 text-sm font-semibold text-zinc-300 hover:bg-zinc-700 transition"
              >
                Valor exato
              </button>
            </div>
          )}

          {/* Troco */}
          {isCash && (
            <div
              className={`rounded-xl p-4 border-2 ${
                change >= 0
                  ? "border-emerald-600 bg-emerald-500/10"
                  : "border-red-600 bg-red-500/10"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                  {change >= 0 ? "Troco" : "Falta"}
                </span>
                <span
                  className={`text-3xl font-extrabold ${
                    change >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {formatBRL(Math.abs(change))}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-4 text-lg font-extrabold text-white hover:from-emerald-400 hover:to-emerald-500 transition shadow-lg shadow-emerald-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Confirmar Pagamento
          </button>
        </div>
      </div>
    </div>
  );
}
