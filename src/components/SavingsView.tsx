import React, { useState } from "react";
import { Plus, Edit2, Trash2, X, TrendingUp, Sparkles, PiggyBank, Calendar, PlusCircle, MinusCircle } from "lucide-react";
import { SavingGoal } from "../types";

interface SavingsViewProps {
  savings: SavingGoal[];
  onAddSaving: (sv: Omit<SavingGoal, "id" | "createdAt" | "userId">) => void;
  onEditSaving: (id: string, updated: Partial<SavingGoal>) => void;
  onDeleteSaving: (id: string) => void;
  language: string;
  currency: string;
}

export default function SavingsView({
  savings,
  onAddSaving,
  onEditSaving,
  onDeleteSaving,
  language,
  currency
}: SavingsViewProps) {
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";

  // Modals & form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSaving, setEditingSaving] = useState<SavingGoal | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formTarget, setFormTarget] = useState<number>(0);
  const [formCurrent, setFormCurrent] = useState<number>(0);
  const [formDeadline, setFormDeadline] = useState("");

  // Deposit/Withdraw fund modal
  const [isFundModalOpen, setIsFundModalOpen] = useState(false);
  const [targetFundGoal, setTargetFundGoal] = useState<SavingGoal | null>(null);
  const [fundActionType, setFundActionType] = useState<"deposit" | "withdraw">("deposit");
  const [fundAmount, setFundAmount] = useState<number>(0);

  const handleOpenAdd = () => {
    setEditingSaving(null);
    setFormTitle("");
    setFormTarget(0);
    setFormCurrent(0);
    setFormDeadline(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]); // 90 days default
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sv: SavingGoal) => {
    setEditingSaving(sv);
    setFormTitle(sv.title);
    setFormTarget(sv.targetAmount);
    setFormCurrent(sv.currentAmount);
    setFormDeadline(sv.deadline);
    setIsModalOpen(true);
  };

  const handleOpenFund = (sv: SavingGoal, type: "deposit" | "withdraw") => {
    setTargetFundGoal(sv);
    setFundActionType(type);
    setFundAmount(0);
    setIsFundModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    if (formTarget <= 0) {
      alert(isId ? "Target tabungan harus lebih dari 0" : "Target amount must be greater than 0");
      return;
    }

    if (editingSaving) {
      onEditSaving(editingSaving.id, {
        title: formTitle,
        targetAmount: formTarget,
        currentAmount: formCurrent,
        deadline: formDeadline
      });
    } else {
      onAddSaving({
        title: formTitle,
        targetAmount: formTarget,
        currentAmount: formCurrent,
        deadline: formDeadline
      });
    }
    setIsModalOpen(false);
  };

  const handleFundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetFundGoal || fundAmount <= 0) return;

    let nextAmount = targetFundGoal.currentAmount;
    if (fundActionType === "deposit") {
      nextAmount += fundAmount;
    } else {
      nextAmount = Math.max(0, nextAmount - fundAmount);
    }

    onEditSaving(targetFundGoal.id, { currentAmount: nextAmount });
    setIsFundModalOpen(false);
  };

  const formatCurr = (val: number) => {
    return symbol + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Title */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <PiggyBank className="h-6 w-6 text-emerald-400" />
            <span>{isId ? "Target Tabungan Impian" : "Financial Milestones"}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isId 
              ? "Tetapkan target dana darurat, liburan, investasi, atau impian, dan pantau kalkulasi estimasi tercapai."
              : "Set milestones for emergency funds, travel, or big purchases, and estimate completion schedules."}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-95 transition"
        >
          <Plus className="h-4 w-4" />
          <span>{isId ? "Tambah Target Baru" : "Establish Goal"}</span>
        </button>
      </div>

      {/* Grid Goals Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {savings.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-slate-800 bg-slate-950/20 p-12 text-center text-slate-500">
            {isId ? "Belum memiliki rencana tabungan impian." : "No milestones established yet."}
          </div>
        ) : (
          savings.map((sv) => {
            const percent = sv.targetAmount > 0 ? (sv.currentAmount / sv.targetAmount) * 100 : 0;
            const remaining = Math.max(0, sv.targetAmount - sv.currentAmount);

            // Calculations for estimation
            const today = new Date();
            const targetDate = new Date(sv.deadline);
            const timeDiff = targetDate.getTime() - today.getTime();
            const daysRemaining = Math.max(0, Math.ceil(timeDiff / (1000 * 3600 * 24)));
            const monthsRemaining = Math.max(1, Math.round(daysRemaining / 30));
            const monthlySavingNeeded = remaining / monthsRemaining;

            return (
              <div
                key={sv.id}
                className="relative rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md flex flex-col justify-between gap-5 hover:border-slate-700 transition"
              >
                <div>
                  {/* Top: Title & Edit/Delete actions */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-900 pb-3">
                    <div>
                      <h3 className="text-xs font-bold text-slate-200">{sv.title}</h3>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>
                          {isId ? "Batas akhir: " : "Deadline: "}
                          {new Date(sv.deadline).toLocaleDateString(isId ? "id-ID" : "en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleOpenEdit(sv)}
                        className="inline-flex h-6.5 w-6.5 items-center justify-center rounded bg-slate-900 text-slate-400 hover:text-sky-400"
                        title="Edit"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(isId ? "Hapus rencana ini?" : "Delete this milestone?")) {
                            onDeleteSaving(sv.id);
                          }
                        }}
                        className="inline-flex h-6.5 w-6.5 items-center justify-center rounded bg-slate-900 text-slate-400 hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Milestones stats block */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[9px] font-bold uppercase text-slate-500">{isId ? "Target" : "Goal Target"}</span>
                      <p className="text-sm font-bold text-white mt-0.5">{formatCurr(sv.targetAmount)}</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold uppercase text-slate-500">{isId ? "Terkumpul" : "Saved"}</span>
                      <p className="text-sm font-black text-emerald-400 mt-0.5">{formatCurr(sv.currentAmount)}</p>
                    </div>
                  </div>
                </div>

                {/* Progress bar and smart estimate */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 font-medium">
                      {isId ? "Progres Pengumpulan" : "Goal Progress"}
                    </span>
                    <span className="font-bold text-emerald-400">
                      {percent.toFixed(0)}%
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, percent)}%` }}
                    />
                  </div>

                  {/* Interactive Savings adjustments */}
                  <div className="flex gap-2 border-t border-slate-900 pt-3 mt-1.5">
                    <button
                      onClick={() => handleOpenFund(sv, "deposit")}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 py-1.5 text-[10px] font-bold text-emerald-400 hover:bg-emerald-500/20 transition"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>{isId ? "Tambah Dana" : "Deposit"}</span>
                    </button>
                    <button
                      onClick={() => handleOpenFund(sv, "withdraw")}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-red-500/10 border border-red-500/20 py-1.5 text-[10px] font-bold text-red-400 hover:bg-red-500/20 transition"
                    >
                      <MinusCircle className="h-3.5 w-3.5" />
                      <span>{isId ? "Tarik Dana" : "Withdraw"}</span>
                    </button>
                  </div>

                  {/* Estimation Info text */}
                  {remaining > 0 ? (
                    <div className="mt-1 flex items-start gap-1 text-[10px] text-slate-400 bg-slate-900/40 border border-slate-900 rounded-lg p-2">
                      <Sparkles className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5 animate-pulse" />
                      <p className="leading-relaxed">
                        {isId 
                          ? `Butuh ${formatCurr(monthlySavingNeeded)} / bulan untuk sisa ${daysRemaining} hari lagi.` 
                          : `Requires ${formatCurr(monthlySavingNeeded)} / mo for remaining ${daysRemaining} days.`}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-1 flex items-start gap-1 text-[10px] text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-2 font-semibold">
                      <Sparkles className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5 animate-bounce" />
                      <p className="leading-relaxed">
                        {isId ? "Selamat! Target dana impian Anda telah terpenuhi." : "Outstanding! Your savings goal has been fully met."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Establish Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-slate-950">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h3 className="text-sm font-bold text-slate-200">
                {editingSaving 
                  ? (isId ? "Sesuaikan Target Impian" : "Adjust Goal Details")
                  : (isId ? "Tambah Rencana Tabungan Baru" : "Establish New Savings Goal")}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg text-slate-500 hover:bg-slate-900 hover:text-slate-300 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              {/* Title */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Nama Rencana / Impian" : "Goal Title"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isId ? "contoh: Dana Liburan Jepang, Pembelian Motor" : "e.g. Dream House, Emergency Fund"}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              {/* Goal Target */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Target Nominal Dana" : "Target Amount"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-semibold text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    required
                    value={formTarget || ""}
                    onChange={(e) => setFormTarget(Number(e.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Current Amount */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Dana Terkumpul Saat Ini" : "Current Amount Already Saved"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-semibold text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    required
                    value={formCurrent || ""}
                    onChange={(e) => setFormCurrent(Number(e.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Target Date (Deadline) */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Target Batas Tanggal Pencapaian" : "Target Completion Date"}
                </label>
                <input
                  type="date"
                  required
                  value={formDeadline}
                  onChange={(e) => setFormDeadline(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                />
              </div>

              {/* Actions */}
              <button
                type="submit"
                className="mt-2 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-blue-600 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90 transition"
              >
                {isId ? "Simpan Tabungan Impian" : "Save Milestone"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Deposit/Withdraw Fund Modal */}
      {isFundModalOpen && targetFundGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-slate-950">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h3 className="text-sm font-bold text-slate-200">
                {fundActionType === "deposit" 
                  ? (isId ? "Tambah Alokasi Tabungan" : "Deposit Savings Funds")
                  : (isId ? "Tarik / Ambil Alokasi Dana" : "Withdraw Savings Funds")}
              </h3>
              <button
                onClick={() => setIsFundModalOpen(false)}
                className="rounded-lg text-slate-500 hover:bg-slate-900 hover:text-slate-300 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFundSubmit} className="mt-4 flex flex-col gap-4">
              <div className="rounded-lg bg-slate-900 p-2.5 border border-slate-800 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-500">{isId ? "Rencana Terpilih" : "Target Milestone"}</p>
                <p className="text-xs font-semibold text-slate-200 mt-1">{targetFundGoal.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{isId ? "Saldo saat ini: " : "Current balance: "} <span className="font-bold text-emerald-400">{formatCurr(targetFundGoal.currentAmount)}</span></p>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Nominal Dana" : "Amount of Funds"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-semibold text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    required
                    value={fundAmount || ""}
                    onChange={(e) => setFundAmount(Number(e.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`mt-2 w-full rounded-lg py-2.5 text-xs font-bold text-white transition ${
                  fundActionType === "deposit"
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-90"
                    : "bg-gradient-to-r from-red-500 to-red-600 hover:opacity-90"
                }`}
              >
                {fundActionType === "deposit" 
                  ? (isId ? "Masukkan Tabungan" : "Confirm Deposit")
                  : (isId ? "Konfirmasi Penarikan" : "Confirm Withdrawal")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
