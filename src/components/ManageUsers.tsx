import { useMemo, useState, type FormEvent } from "react";
import {
  X,
  Plus,
  Search,
  Trash2,
  Pencil,
  ShieldCheck,
  UserCog,
  CheckCircle2,
  XCircle,
  Save,
} from "lucide-react";
import {
  addUser,
  deleteUser,
  listUsers,
  updateUser,
} from "../db/database";
import type { PublicUser, UserRole } from "../types";

interface Props {
  currentUserId: number;
  onClose: () => void;
}

interface FormState {
  id: number | null;
  username: string;
  name: string;
  password: string;
  role: UserRole;
  active: boolean;
}

const emptyForm: FormState = {
  id: null,
  username: "",
  name: "",
  password: "",
  role: "operador",
  active: true,
};

export default function ManageUsers({ currentUserId, onClose }: Props) {
  const [users, setUsers] = useState<PublicUser[]>(listUsers());
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    );
  }, [users, search]);

  function refresh() {
    setUsers(listUsers());
  }

  function flash(msg: string) {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 2200);
  }

  function startEdit(u: PublicUser) {
    setForm({
      id: u.id,
      username: u.username,
      name: u.name,
      password: "",
      role: u.role,
      active: u.active,
    });
    setError(null);
  }

  function cancelEdit() {
    setForm(emptyForm);
    setError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.id == null) {
      const r = addUser({
        username: form.username,
        name: form.name,
        password: form.password,
        role: form.role,
        active: form.active,
      });
      if (!r.ok) {
        setError(r.error || "Erro ao cadastrar");
        return;
      }
      flash("Usuário cadastrado com sucesso!");
    } else {
      const r = updateUser({
        id: form.id,
        username: form.username,
        name: form.name,
        role: form.role,
        active: form.active,
        password: form.password || undefined,
      });
      if (!r.ok) {
        setError(r.error || "Erro ao atualizar");
        return;
      }
      flash("Usuário atualizado!");
    }
    setForm(emptyForm);
    refresh();
  }

  function handleDelete(u: PublicUser) {
    if (u.id === currentUserId) {
      setError("Você não pode excluir seu próprio usuário");
      return;
    }
    if (!confirm(`Excluir o usuário "${u.name}"? Esta ação não pode ser desfeita.`)) return;
    const r = deleteUser(u.id);
    if (!r.ok) {
      setError(r.error || "Erro ao excluir");
      return;
    }
    flash("Usuário excluído");
    refresh();
  }

  function toggleActive(u: PublicUser) {
    if (u.id === currentUserId && u.active) {
      setError("Você não pode desativar seu próprio usuário");
      return;
    }
    const r = updateUser({
      id: u.id,
      username: u.username,
      name: u.name,
      role: u.role,
      active: !u.active,
    });
    if (!r.ok) {
      setError(r.error || "Erro ao alterar status");
      return;
    }
    refresh();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-gradient-to-r from-purple-600/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="bg-purple-500/20 p-2 rounded-xl">
              <UserCog className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Gerenciar Usuários</h2>
              <p className="text-xs text-zinc-400">Cadastre, edite e remova operadores do sistema</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden grid lg:grid-cols-[380px_1fr]">
          {/* Form lateral */}
          <div className="border-r border-zinc-800 p-5 overflow-y-auto bg-zinc-950/50">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              {form.id == null ? (
                <>
                  <Plus className="w-4 h-4 text-amber-400" /> Novo Usuário
                </>
              ) : (
                <>
                  <Pencil className="w-4 h-4 text-blue-400" /> Editando #{form.id}
                </>
              )}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">
                  Nome completo
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 focus:border-amber-500 outline-none rounded-lg px-3 py-2 text-white"
                  placeholder="Ex: João Silva"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">
                  Usuário (login)
                </label>
                <input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 focus:border-amber-500 outline-none rounded-lg px-3 py-2 text-white font-mono"
                  placeholder="ex: joao"
                  autoComplete="off"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">
                  Senha {form.id != null && <span className="text-zinc-500 normal-case font-normal">(deixe em branco para manter)</span>}
                </label>
                <input
                  type="text"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 focus:border-amber-500 outline-none rounded-lg px-3 py-2 text-white font-mono"
                  placeholder="mín. 4 caracteres"
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">
                  Perfil
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role: "admin" })}
                    className={`p-3 rounded-lg border-2 transition flex flex-col items-center gap-1 ${
                      form.role === "admin"
                        ? "bg-purple-500/15 border-purple-500 text-purple-300"
                        : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600"
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                    <span className="text-xs font-bold">Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role: "operador" })}
                    className={`p-3 rounded-lg border-2 transition flex flex-col items-center gap-1 ${
                      form.role === "operador"
                        ? "bg-blue-500/15 border-blue-500 text-blue-300"
                        : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600"
                    }`}
                  >
                    <UserCog className="w-5 h-5" />
                    <span className="text-xs font-bold">Operador</span>
                  </button>
                </div>
                <p className="text-[11px] text-zinc-500 mt-2">
                  {form.role === "admin"
                    ? "Acesso total: vendas, produtos, histórico e usuários."
                    : "Acesso apenas ao PDV (realizar vendas)."}
                </p>
              </div>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="w-4 h-4 accent-amber-500"
                />
                <span className="text-sm text-zinc-300">Usuário ativo</span>
              </label>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                {form.id != null && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-lg transition"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/20"
                >
                  <Save className="w-4 h-4" />
                  {form.id == null ? "Cadastrar" : "Salvar"}
                </button>
              </div>
            </form>
          </div>

          {/* Lista */}
          <div className="flex flex-col overflow-hidden">
            <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nome ou usuário..."
                  className="w-full bg-zinc-800 border border-zinc-700 focus:border-amber-500 outline-none rounded-lg pl-10 pr-3 py-2 text-white"
                />
              </div>
              <span className="text-sm text-zinc-400">
                {filtered.length} de {users.length}
              </span>
            </div>

            {success && (
              <div className="mx-4 mt-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm rounded-lg px-3 py-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> {success}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filtered.length === 0 && (
                <div className="text-center text-zinc-500 py-12">Nenhum usuário encontrado</div>
              )}
              {filtered.map((u) => {
                const isMe = u.id === currentUserId;
                return (
                  <div
                    key={u.id}
                    className={`bg-zinc-800/60 border rounded-xl p-4 flex items-center gap-4 transition ${
                      form.id === u.id
                        ? "border-amber-500/50 ring-1 ring-amber-500/30"
                        : "border-zinc-700 hover:border-zinc-600"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        u.role === "admin"
                          ? "bg-purple-500/20 text-purple-300"
                          : "bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      {u.role === "admin" ? (
                        <ShieldCheck className="w-6 h-6" />
                      ) : (
                        <UserCog className="w-6 h-6" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white truncate">{u.name}</span>
                        {isMe && (
                          <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                            VOCÊ
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            u.role === "admin"
                              ? "bg-purple-500/20 text-purple-300"
                              : "bg-blue-500/20 text-blue-300"
                          }`}
                        >
                          {u.role}
                        </span>
                        {!u.active && (
                          <span className="text-[10px] font-bold bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full uppercase">
                            inativo
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-zinc-400 font-mono mt-0.5">@{u.username}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleActive(u)}
                        title={u.active ? "Desativar" : "Ativar"}
                        className={`p-2 rounded-lg transition ${
                          u.active
                            ? "text-emerald-400 hover:bg-emerald-500/10"
                            : "text-zinc-500 hover:bg-zinc-700"
                        }`}
                      >
                        {u.active ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <XCircle className="w-5 h-5" />
                        )}
                      </button>
                      <button
                        onClick={() => startEdit(u)}
                        title="Editar"
                        className="p-2 rounded-lg text-blue-400 hover:bg-blue-500/10 transition"
                      >
                        <Pencil className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(u)}
                        title="Excluir"
                        disabled={isMe}
                        className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
