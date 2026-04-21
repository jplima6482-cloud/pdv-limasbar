import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LogIn, User as UserIcon, Lock, ShieldCheck, UserCog } from "lucide-react";
import logo from "../assets/logo.png";
import { authenticate } from "../db/database";
import type { PublicUser } from "../types";

interface Props {
  onLogin: (user: PublicUser) => void;
}

export default function Login({ onLogin }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // pequeno delay para feedback visual
    setTimeout(() => {
      const result = authenticate(username, password);
      if (result.ok) {
        onLogin(result.user);
      } else {
        setError(result.error);
        setLoading(false);
      }
    }, 250);
  }

  function quickLogin(u: string, p: string) {
    setUsername(u);
    setPassword(p);
    setError(null);
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black relative overflow-hidden">
      {/* Glow background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl shadow-2xl p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-black rounded-2xl p-4 mb-4 shadow-lg ring-1 ring-amber-500/30">
              <img src={logo} alt="Lima's Bar" className="h-16 w-auto" />
            </div>
            <h1 className="text-2xl font-bold text-white">Sistema PDV</h1>
            <p className="text-zinc-400 text-sm mt-1">Faça login para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Usuário
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  autoComplete="username"
                  className="w-full bg-zinc-800/70 border border-zinc-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none rounded-xl pl-10 pr-3 py-3 text-white placeholder-zinc-500 transition"
                  placeholder="seu usuário"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full bg-zinc-800/70 border border-zinc-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none rounded-xl pl-10 pr-10 py-3 text-white placeholder-zinc-500 transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !username || !password}
              className="w-full bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 disabled:from-zinc-700 disabled:to-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/20"
            >
              <LogIn className="w-5 h-5" />
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          {/* Credenciais padrão */}
          <div className="mt-6 pt-6 border-t border-zinc-800">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 text-center">
              Acesso rápido — usuários padrão
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickLogin("admin", "")}
                className="group bg-zinc-800/50 hover:bg-purple-500/10 border border-zinc-700 hover:border-purple-500/50 rounded-xl p-3 text-left transition"
              >
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-bold text-purple-300 uppercase">Admin</span>
                </div>
                <div className="text-sm text-white font-mono">admin</div>
                <div className="text-xs text-zinc-500 font-mono"></div>
              </button>
              <button
                type="button"
                onClick={() => quickLogin("operador", "")}
                className="group bg-zinc-800/50 hover:bg-blue-500/10 border border-zinc-700 hover:border-blue-500/50 rounded-xl p-3 text-left transition"
              >
                <div className="flex items-center gap-2 mb-1">
                  <UserCog className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold text-blue-300 uppercase">Operador</span>
                </div>
                <div className="text-sm text-white font-mono">operador</div>
                <div className="text-xs text-zinc-500 font-mono"></div>
              </button>
            </div>
            <p className="text-[11px] text-zinc-600 text-center mt-3">
              Clique em um cartão para preencher automaticamente
            </p>
          </div>
        </div>

        <p className="text-center text-zinc-600 text-xs mt-6">
          © {new Date().getFullYear()} Lima's Bar — Sistema PDV
        </p>
      </div>
    </div>
  );
}
