import React, { useState } from "react";
import { Plus, Search, Filter, Trash2, Edit2, Download, Upload, Image as ImageIcon, Eye, X, ArrowUpRight, ArrowDownRight, Calendar } from "lucide-react";
import { Transaction } from "../types";

interface TransactionsViewProps {
  transactions: Transaction[];
  onAddTransaction: (tx: Omit<Transaction, "id" | "createdAt" | "userId">) => void;
  onEditTransaction: (id: string, updated: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
  language: string;
  currency: string;
}

export default function TransactionsView({
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  language,
  currency
}: TransactionsViewProps) {
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";

  // State management
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Form State
  const [formType, setFormType] = useState<"income" | "expense">("expense");
  const [formAmount, setFormAmount] = useState<number>(0);
  const [formCategory, setFormCategory] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formNotes, setFormNotes] = useState("");
  const [formReceipt, setFormReceipt] = useState<string>("");

  // Preview receipt Modal State
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  // Constants
  const categories = {
    income: [
      isId ? "Gaji / Salary" : "Salary",
      isId ? "Investasi / Investment" : "Investment",
      isId ? "Bonus / Commission" : "Bonus",
      isId ? "Lainnya / Others" : "Others"
    ],
    expense: [
      isId ? "Makanan / Food" : "Food",
      isId ? "Belanja / Shopping" : "Shopping",
      isId ? "Transportasi / Transport" : "Transport",
      isId ? "Tagihan / Utility" : "Utility",
      isId ? "Hiburan / Entertainment" : "Entertainment",
      isId ? "Kesehatan / Health" : "Health",
      isId ? "Lainnya / Others" : "Others"
    ]
  };

  const handleOpenAddModal = (type: "income" | "expense") => {
    setEditingTx(null);
    setFormType(type);
    setFormAmount(0);
    setFormCategory(categories[type][0]);
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormNotes("");
    setFormReceipt("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setFormType(tx.type);
    setFormAmount(tx.amount);
    setFormCategory(tx.category);
    setFormDate(tx.date);
    setFormNotes(tx.notes);
    setFormReceipt(tx.receiptUrl || "");
    setIsModalOpen(true);
  };

  // Convert uploaded image to base64 for persistent simulation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormReceipt(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formAmount <= 0) {
      alert(isId ? "Jumlah nominal harus lebih besar dari 0" : "Amount must be greater than 0");
      return;
    }

    if (editingTx) {
      onEditTransaction(editingTx.id, {
        type: formType,
        amount: formAmount,
        category: formCategory,
        date: formDate,
        notes: formNotes,
        receiptUrl: formReceipt
      });
    } else {
      onAddTransaction({
        type: formType,
        amount: formAmount,
        category: formCategory,
        date: formDate,
        notes: formNotes,
        receiptUrl: formReceipt
      });
    }
    setIsModalOpen(false);
  };

  // Filtering Logic
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = 
      tx.notes.toLowerCase().includes(search.toLowerCase()) ||
      tx.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory === "all" || tx.category === selectedCategory;
    const matchesType = selectedType === "all" || tx.type === selectedType;

    const matchesStartDate = !startDate || tx.date >= startDate;
    const matchesEndDate = !endDate || tx.date <= endDate;

    return matchesSearch && matchesCategory && matchesType && matchesStartDate && matchesEndDate;
  });

  const formatCurr = (val: number) => {
    return symbol + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title & Add Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Plus className="h-6 w-6 text-emerald-400" />
            <span>{isId ? "Pembukuan Keuangan" : "Transaction Ledger"}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isId 
              ? "Kelola arus keluar masuk dana Anda, lampirkan bukti foto nota pembelian secara digital."
              : "Manage your revenue inflows and spending logs, and attach receipt photos digitally."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => handleOpenAddModal("income")}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 active:scale-95 transition"
          >
            <ArrowUpRight className="h-4 w-4" />
            <span>{isId ? "Tambah Pemasukan" : "Add Income"}</span>
          </button>

          <button
            onClick={() => handleOpenAddModal("expense")}
            className="flex items-center gap-1.5 rounded-lg bg-red-500/10 border border-red-500/20 px-3.5 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 active:scale-95 transition"
          >
            <ArrowDownRight className="h-4 w-4" />
            <span>{isId ? "Tambah Pengeluaran" : "Add Expense"}</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Panel */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 backdrop-blur-md flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder={isId ? "Cari catatan/kategori..." : "Search description..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-slate-700"
            />
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 focus:outline-none"
          >
            <option value="all">{isId ? "Semua Tipe" : "All Types"}</option>
            <option value="income">{isId ? "Pemasukan Saja" : "Income Only"}</option>
            <option value="expense">{isId ? "Pengeluaran Saja" : "Expense Only"}</option>
          </select>

          {/* Combined Category filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 focus:outline-none"
          >
            <option value="all">{isId ? "Semua Kategori" : "All Categories"}</option>
            {categories.income.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
            {categories.expense.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Start Date */}
          <div className="relative flex items-center">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder={isId ? "Mulai Tanggal" : "Start Date"}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 focus:outline-none"
            />
          </div>

          {/* End Date */}
          <div className="relative flex items-center">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder={isId ? "Sampai Tanggal" : "End Date"}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Transaction Log Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-950/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">{isId ? "Tanggal" : "Date"}</th>
                <th className="px-6 py-3.5">{isId ? "Kategori" : "Category"}</th>
                <th className="px-6 py-3.5">{isId ? "Catatan" : "Description"}</th>
                <th className="px-6 py-3.5 text-right">{isId ? "Nominal" : "Amount"}</th>
                <th className="px-6 py-3.5 text-center">{isId ? "Bukti" : "Receipt"}</th>
                <th className="px-6 py-3.5 text-center">{isId ? "Kelola" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    {isId ? "Tidak menemukan riwayat transaksi." : "No ledger transactions found."}
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/30 transition">
                    <td className="px-6 py-4 font-semibold text-slate-300 whitespace-nowrap">
                      {new Date(tx.date).toLocaleDateString(isId ? "id-ID" : "en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric"
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        tx.type === "income" 
                          ? "bg-emerald-500/10 text-emerald-400" 
                          : "bg-red-500/10 text-red-400"
                      }`}>
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-[150px] truncate font-medium text-slate-400">
                      {tx.notes || "-"}
                    </td>
                    <td className={`px-6 py-4 text-right font-bold whitespace-nowrap ${
                      tx.type === "income" ? "text-emerald-400" : "text-slate-200"
                    }`}>
                      {tx.type === "income" ? "+" : "-"}{formatCurr(tx.amount)}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      {tx.receiptUrl ? (
                        <button
                          onClick={() => setPreviewReceiptUrl(tx.receiptUrl || null)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                          title="Preview Receipt"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(tx)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-sky-400"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(isId ? "Hapus transaksi ini?" : "Delete this transaction?")) {
                              onDeleteTransaction(tx.id);
                            }
                          }}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-slate-950">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h3 className="text-sm font-bold text-slate-200">
                {editingTx 
                  ? (isId ? "Edit Transaksi" : "Edit Transaction")
                  : (formType === "income" ? (isId ? "Tambah Kas Masuk" : "Record Income") : (isId ? "Tambah Pengeluaran Baru" : "Record Expense"))}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg text-slate-500 hover:bg-slate-900 hover:text-slate-300 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              {/* Type Switcher (only when creating new) */}
              {!editingTx && (
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormType("income");
                      setFormCategory(categories.income[0]);
                    }}
                    className={`rounded-md py-1.5 text-xs font-semibold transition ${
                      formType === "income" 
                        ? "bg-slate-800 text-emerald-400" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {isId ? "Kas Masuk" : "Income"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormType("expense");
                      setFormCategory(categories.expense[0]);
                    }}
                    className={`rounded-md py-1.5 text-xs font-semibold transition ${
                      formType === "expense" 
                        ? "bg-slate-800 text-red-400" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {isId ? "Kas Keluar" : "Expense"}
                  </button>
                </div>
              )}

              {/* Amount */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Nominal Transaksi" : "Amount"}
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

              {/* Category */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Kategori" : "Category"}
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  {categories[formType].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Tanggal Transaksi" : "Transaction Date"}
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                />
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Catatan / Deskripsi" : "Description / Notes"}
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder={isId ? "Isi keterangan detail..." : "e.g. Starbucks Coffee"}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              {/* File Upload for Receipts */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Unggah Bukti Nota / Resi" : "Attach Receipt Image"}
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-800 bg-slate-900/40 p-4 text-xs font-semibold text-slate-400 hover:bg-slate-900 transition">
                    <Upload className="h-4 w-4 text-slate-500" />
                    <span>{formReceipt ? (isId ? "Ganti Nota" : "Replace Receipt") : (isId ? "Pilih Berkas Foto" : "Choose File")}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {formReceipt && (
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                      <img src={formReceipt} alt="Receipt Preview" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormReceipt("")}
                        className="absolute right-0.5 top-0.5 rounded-full bg-slate-950/80 p-0.5 text-red-400 hover:text-red-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <button
                type="submit"
                className="mt-2 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-blue-600 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90 active:scale-95 transition"
              >
                {isId ? "Simpan Transaksi" : "Save Record"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Preview Receipt Fullscreen Modal */}
      {previewReceiptUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative max-w-lg w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-4">
            <button
              onClick={() => setPreviewReceiptUrl(null)}
              className="absolute right-4 top-4 rounded-full bg-slate-900 text-slate-400 hover:text-white p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex flex-col gap-2 pt-8">
              <span className="text-xs font-bold text-slate-400 mb-2">{isId ? "Bukti Unggahan Transaksi Digital" : "Digital Receipt Attachment"}</span>
              <img src={previewReceiptUrl} alt="Attached Receipt" className="w-full max-h-[450px] object-contain rounded-lg bg-slate-900 border border-slate-800" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
