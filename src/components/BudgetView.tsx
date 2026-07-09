import React, { useState } from "react";
import { Plus, Edit2, Trash2, X, AlertOctagon, CheckCircle, TrendingDown, DollarSign } from "lucide-react";
import { Budget, Transaction } from "../types";

interface BudgetViewProps {
  budgets: Budget[];
  transactions: Transaction[];
  onAddBudget: (bg: Omit<Budget, "id" | "createdAt" | "userId">) => void;
  onEditBudget: (id: string, updated: Partial<Budget>) => void;
  onDeleteBudget: (id: string) => void;
  language: string;
  currency: string;
}

export default function BudgetView({
  budgets,
  transactions,
  onAddBudget,
  onEditBudget,
  onDeleteBudget,
  language,
  currency
}: BudgetViewProps) {
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";
  const currentMonth = "2026-07"; // standard mock month

  // Modal & form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [formCategory, setFormCategory] = useState("Makanan / Food");
  const [formAmount, setFormAmount] = useState<number>(0);

  const categories = [
    "Makanan / Food",
    "Belanja / Shopping",
    "Transportasi / Transport",
    "Tagihan / Utility",
    "Hiburan / Entertainment",
    "Kesehatan / Health",
    "Lainnya / Others"
  ];

  const handleOpenAdd = () => {
    setEditingBudget(null);
    setFormCategory(categories[0]);
    setFormAmount(0);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (bg: Budget) => {
    setEditingBudget(bg);
    setFormCategory(bg.category);
    setFormAmount(bg.amount);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formAmount <= 0) {
      alert(isId ? "Nominal anggaran harus lebih dari 0" : "Budget limit must be greater than 0");
      return;
    }

    if (editingBudget) {
      onEditBudget(editingBudget.id, {
        category: formCategory,
        amount: formAmount
      });
    } else {
      // Check if budget for this category already exists for the month
      const exists = budgets.some(b => b.category === formCategory && b.month === currentMonth);
      if (exists) {
        alert(isId ? "Anggaran untuk kategori ini sudah diatur bulan ini!" : "Budget for this category is already setup for this month!");
        return;
      }
      onAddBudget({
        category: formCategory,
        amount: formAmount,
        month: currentMonth
      });
    }
    setIsModalOpen(false);
  };

  const formatCurr = (val: number) => {
    return symbol + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <TrendingDown className="h-6 w-6 text-emerald-400" />
            <span>{isId ? "Manajemen Anggaran" : "Monthly Budgets"}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isId 
              ? "Atur dan awasi batas pengeluaran kategori bulanan Anda agar terhindar dari pemborosan finansial."
              : "Set up and monitor category spending limits to prevent budget overruns and stay on track."}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-95 transition"
        >
          <Plus className="h-4 w-4" />
          <span>{isId ? "Atur Anggaran Kategori" : "Create Budget"}</span>
        </button>
      </div>

      {/* Budgets Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {budgets.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-slate-800 bg-slate-950/20 p-12 text-center text-slate-500">
            {isId ? "Belum ada batas anggaran yang dibuat." : "No budget limits configured."}
          </div>
        ) : (
          budgets.map((bg) => {
            // Calculate total expenses for this budget's category in the current month
            const spent = transactions
              .filter(t => t.type === "expense" && t.category === bg.category && t.date.startsWith(currentMonth))
              .reduce((sum, t) => sum + t.amount, 0);

            const remaining = bg.amount - spent;
            const percent = bg.amount > 0 ? (spent / bg.amount) * 100 : 0;
            const isBreached = spent > bg.amount;

            // Bar colors
            const barColor = percent >= 100 
              ? "bg-red-500" 
              : percent >= 75 
                ? "bg-amber-500" 
                : "bg-emerald-500";

            return (
              <div
                key={bg.id}
                className={`rounded-2xl border bg-slate-950/40 p-5 backdrop-blur-md flex flex-col justify-between gap-4 transition ${
                  isBreached ? "border-red-500/20 shadow-lg shadow-red-500/5" : "border-slate-800"
                }`}
              >
                <div>
                  {/* Category Title & Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold text-slate-200">{bg.category}</h3>
                      <span className="text-[9px] uppercase font-bold text-slate-500">
                        {isId ? "Juli 2026" : "July 2026"}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(bg)}
                        className="inline-flex h-6.5 w-6.5 items-center justify-center rounded bg-slate-900 text-slate-400 hover:text-sky-400"
                        title="Edit"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(isId ? "Hapus anggaran ini?" : "Delete this budget?")) {
                            onDeleteBudget(bg.id);
                          }
                        }}
                        className="inline-flex h-6.5 w-6.5 items-center justify-center rounded bg-slate-900 text-slate-400 hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Limit vs Spent summary */}
                  <div className="mt-4 grid grid-cols-2 gap-2 border-b border-slate-900 pb-3">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">{isId ? "Batas Limit" : "Limit"}</span>
                      <p className="text-sm font-semibold text-slate-200 mt-0.5">{formatCurr(bg.amount)}</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase">{isId ? "Terpakai" : "Spent"}</span>
                      <p className={`text-sm font-bold mt-0.5 ${isBreached ? 'text-red-400' : 'text-slate-300'}`}>
                        {formatCurr(spent)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress bar and warnings */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 font-medium">
                      {isId ? "Persentase Pemakaian" : "Usage"}
                    </span>
                    <span className={`font-bold ${isBreached ? 'text-red-400' : 'text-slate-300'}`}>
                      {percent.toFixed(0)}%
                    </span>
                  </div>

                  {/* Progress bar line */}
                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                    />
                  </div>

                  {/* Breach notice / remaining funds */}
                  <div className="flex items-center gap-1.5 mt-1.5">
                    {isBreached ? (
                      <div className="flex items-start gap-1 text-[10px] text-red-400 font-semibold leading-tight">
                        <AlertOctagon className="h-3.5 w-3.5 text-red-400 shrink-0 mt-0.5" />
                        <span>
                          {isId 
                            ? `Overbudget sebesar ${formatCurr(Math.abs(remaining))}`
                            : `Overbudget by ${formatCurr(Math.abs(remaining))}`}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-start gap-1 text-[10px] text-emerald-400 font-semibold leading-tight">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          {isId 
                            ? `Sisa kuota: ${formatCurr(remaining)}`
                            : `Safe: ${formatCurr(remaining)} remaining`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Budget configuration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-slate-950">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h3 className="text-sm font-bold text-slate-200">
                {editingBudget 
                  ? (isId ? "Sesuaikan Batas Anggaran" : "Adjust Budget Target")
                  : (isId ? "Atur Anggaran Kategori Baru" : "Configure New Category Budget")}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg text-slate-500 hover:bg-slate-900 hover:text-slate-300 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              {/* Category */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Kategori Pengeluaran" : "Expense Category"}
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  disabled={!!editingBudget}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none disabled:opacity-55"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Amount Limit */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Batas Anggaran Bulanan" : "Monthly Limit Amount"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-semibold text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    required
                    value={formAmount || ""}
                    onChange={(e) => setFormAmount(Number(e.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Month information */}
              <div className="rounded-lg bg-slate-900 p-3 text-[10px] text-slate-400">
                {isId 
                  ? "*Anggaran ini dikunci secara otomatis untuk periode berjalan (Juli 2026)."
                  : "*This budget is locked automatically for the current active period (July 2026)."}
              </div>

              {/* Actions */}
              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-blue-600 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90 active:scale-95 transition"
              >
                {isId ? "Simpan Anggaran" : "Save Budget"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
