import { Check, X, Printer, Wallet } from "lucide-react";
import type { CartItem } from "../types";
import logo from "../assets/logo.png";

interface Props {
  open: boolean;
  items: CartItem[];
  total: number;
  paid: number;
  change: number;
  method: string;
  saleId: number;
  onClose: () => void;
}

const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function ReceiptModal({
  open,
  items,
  total,
  paid,
  change,
  method,
  saleId,
  onClose,
}: Props) {
  if (!open) return null;
  const now = new Date();

  const handlePrint = () => {
    const win = window.open("", "PRINT", "height=600,width=400");
    if (!win) {
      alert("Habilite os pop-ups para imprimir o cupom.");
      return;
    }

    const itemsHtml = items
      .map(
        (it) => `
          <tr>
            <td class="qty">${it.qty}x</td>
            <td class="name">${it.product.name}</td>
            <td class="price">${formatBRL(it.qty * it.product.price)}</td>
          </tr>`
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>Cupom #${saleId} - Lima's Bar</title>
<style>
  @page { size: 80mm auto; margin: 4mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Courier New', monospace;
    width: 72mm;
    margin: 0 auto;
    padding: 4px;
    color: #000;
    font-size: 12px;
    line-height: 1.35;
  }
  .center { text-align: center; }
  .title { font-size: 18px; font-weight: 900; letter-spacing: 2px; margin: 4px 0; }
  .sub { font-size: 11px; }
  .divider {
    border: 0;
    border-top: 1px dashed #000;
    margin: 6px 0;
  }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 2px 0; vertical-align: top; font-size: 12px; }
  td.qty { width: 28px; }
  td.price { text-align: right; white-space: nowrap; }
  td.name { padding-right: 4px; word-break: break-word; }
  .row { display: flex; justify-content: space-between; padding: 1px 0; }
  .total { font-size: 16px; font-weight: 900; padding: 4px 0; border-top: 1px solid #000; border-bottom: 1px solid #000; margin: 4px 0; }
  .change-box {
    border: 2px solid #000;
    padding: 8px;
    margin-top: 8px;
    text-align: center;
  }
  .change-box .label { font-size: 12px; font-weight: bold; }
  .change-box .value { font-size: 22px; font-weight: 900; margin-top: 2px; }
  .footer { margin-top: 10px; text-align: center; font-size: 11px; }
  .order { font-size: 14px; font-weight: bold; }
</style>
</head>
<body>
  <div class="center">
    <div class="title">LIMA'S BAR</div>
    <div class="sub">Cervejas • Espetos • Petiscos</div>
  </div>
  <hr class="divider" />
  <div class="row"><span><strong>Pedido:</strong></span><span class="order">#${saleId}</span></div>
  <div class="row"><span>Data:</span><span>${now.toLocaleString("pt-BR")}</span></div>
  <hr class="divider" />
  <div class="center sub"><strong>CUPOM NÃO FISCAL</strong></div>
  <hr class="divider" />
  <table>
    <thead>
      <tr>
        <td class="qty"><strong>QTD</strong></td>
        <td class="name"><strong>ITEM</strong></td>
        <td class="price"><strong>TOTAL</strong></td>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>
  <div class="total row">
    <span>TOTAL</span>
    <span>${formatBRL(total)}</span>
  </div>
  <div class="row"><span>Pagamento:</span><span>${method}</span></div>
  <div class="row"><span>Valor pago:</span><span>${formatBRL(paid)}</span></div>
  ${
    change > 0
      ? `<div class="change-box">
           <div class="label">TROCO</div>
           <div class="value">${formatBRL(change)}</div>
         </div>`
      : ""
  }
  <div class="footer">
    <p>Obrigado pela preferência!<br/>Volte sempre 🍺</p>
  </div>
  <script>
    window.onload = function() {
      window.focus();
      window.print();
      setTimeout(function(){ window.close(); }, 300);
    };
  </script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl overflow-hidden my-4">
        <div className="flex flex-col items-center bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 text-white">
          <div className="rounded-full bg-white/20 p-3 mb-2 animate-bounce">
            <Check size={36} strokeWidth={3} />
          </div>
          <h2 className="text-2xl font-extrabold">Venda concluída!</h2>
          <p className="text-emerald-100 text-sm mt-1">Pedido #{saleId}</p>
        </div>

        <div className="p-5">
          <div className="flex flex-col items-center text-center mb-3">
            <img src={logo} alt="Lima's Bar" className="h-12 object-contain mb-1" />
            <div className="text-xs text-zinc-400">
              {now.toLocaleString("pt-BR")}
            </div>
          </div>

          {/* DESTAQUE TROCO - aparece se houver troco */}
          {change > 0 && (
            <div className="mb-4 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-green-700 p-5 text-center shadow-lg shadow-emerald-900/50 border-2 border-emerald-400 animate-pulse-slow">
              <div className="flex items-center justify-center gap-2 text-emerald-50 text-sm font-semibold uppercase tracking-wider">
                <Wallet size={18} />
                Troco a devolver
              </div>
              <div className="text-5xl font-black text-white mt-2 drop-shadow-lg">
                {formatBRL(change)}
              </div>
              <div className="text-xs text-emerald-100 mt-2">
                Pago {formatBRL(paid)} • Total {formatBRL(total)}
              </div>
            </div>
          )}

          <div className="border-t border-dashed border-zinc-700 my-3" />
          <div className="space-y-1.5 text-sm max-h-48 overflow-y-auto pr-1">
            {items.map((it) => (
              <div key={it.product.id} className="flex justify-between text-zinc-200">
                <span className="truncate pr-2">
                  {it.qty}x {it.product.name}
                </span>
                <span className="font-medium">
                  {formatBRL(it.qty * it.product.price)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-zinc-700 my-3" />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-zinc-300">
              <span>Pagamento</span>
              <span className="font-semibold">{method}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Valor pago</span>
              <span>{formatBRL(paid)}</span>
            </div>
            {change > 0 && (
              <div className="flex justify-between text-emerald-400 font-bold">
                <span>Troco</span>
                <span>{formatBRL(change)}</span>
              </div>
            )}
            <div className="flex justify-between text-white text-lg font-extrabold pt-2 border-t border-zinc-700 mt-2">
              <span>TOTAL</span>
              <span>{formatBRL(total)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-5">
            <button
              onClick={handlePrint}
              className="rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 py-3 font-bold text-white transition flex items-center justify-center gap-2"
            >
              <Printer size={18} />
            </button>
            <button
              onClick={onClose}
              className="rounded-xl bg-amber-500 py-3 font-bold text-black hover:bg-amber-400 transition flex items-center justify-center gap-2"
            >
              <X size={18} /> Nova Venda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
