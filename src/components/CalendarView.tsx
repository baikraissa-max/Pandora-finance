import React, { useState } from "react";
import { Plus, Check, X, Calendar as CalendarIcon, CheckSquare, Square, AlertCircle, Sparkles } from "lucide-react";
import { Bill } from "../types";

interface CalendarViewProps {
  bills: Bill[];
  onAddBill: (bill: Omit<Bill, "id" | "createdAt" | "userId">) => void;
  onEditBill: (id: string, updated: Partial<Bill>) => void;
  onDeleteBill: (id: string) => void;
  language: string;
  currency: string;
}

export default function CalendarView({
  bills,
  onAddBill,
  onEditBill,
  onDeleteBill,
  language,
  currency
}: CalendarViewProps) {
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";

  // State management
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Bill Form State
  const [formTitle, setFormTitle] = useState("");
  const [formAmount, setFormAmount] = useState<number>(0);
  const [formDueDate, setFormDueDate] = useState("2026-07-10");
  const [formFreq, setFormFreq] = useState<"once" | "monthly">("monthly");

  // July 2026 starts on Wednesday, 31 days
  const daysInJuly = 31;
  const startDayOffset = 3; // Wednesday is 3rd day of week (Sun=0, Mon=1, Tue=2, Wed=3)
  
  const calendarDays = Array.from({ length: 42 }, (_, i) => {
    const dayNumber = i + 1 - startDayOffset;
    return dayNumber > 0 && dayNumber <= daysInJuly ? dayNumber : null;
  });

  const getBillsForDay = (day: number) => {
    const dateStr = `2026-07-${day.toString().padStart(2, "0")}`;
    return bills.filter((b) => b.dueDate === dateStr);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || formAmount <= 0) return;

    onAddBill({
      title: formTitle,
      amount: formAmount,
      dueDate: formDueDate,
      frequency: formFreq,
      status: "unpaid"
    });
    setIsModalOpen(false);
  };

  const handleToggleStatus = (b: Bill) => {
    const nextStatus = b.status === "paid" ? "unpaid" : "paid";
    onEditBill(b.id, { status: nextStatus });
  };

  const formatCurr = (val: number) => {
    return symbol + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-emerald-400" />
            <span>{isId ? "Kalender Tagihan & Jadwal" : "Billing Schedules"}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isId 
              ? "Pantau tagihan bulanan berulang Anda, tandai status lunas, dan hindari denda jatuh tempo."
              : "Monitor your recurring monthly bills, mark payments, and avoid late payment penalties."}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-95 transition"
        >
          <Plus className="h-4 w-4" />
          <span>{isId ? "Jadwalkan Tagihan Baru" : "Schedule Bill"}</span>
        </button>
      </div>

      {/* Main Grid: Calendar & Details */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Monthly Calendar Grid */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md">
          {/* Calendar Header Month */}
          <div className="flex items-center justify-between mb-4 border-b border-slate-900 pb-3">
            <span className="text-sm font-bold text-slate-200">
              {isId ? "Juli 2026" : "July 2026"}
            </span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest">
              {isId ? "Kalender Interaktif" : "Interactive Planner"}
            </span>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            <span>{isId ? "Min" : "Sun"}</span>
            <span>{isId ? "Sen" : "Mon"}</span>
            <span>{isId ? "Sel" : "Tue"}</span>
            <span>{isId ? "Rab" : "Wed"}</span>
            <span>{isId ? "Kam" : "Thu"}</span>
            <span>{isId ? "Jum" : "Fri"}</span>
            <span>{isId ? "Sab" : "Sat"}</span>
          </div>

          {/* Days numbers */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-12 rounded-lg bg-slate-950/10 opacity-20" />;
              }

              const dayBills = getBillsForDay(day);
              const hasUnpaid = dayBills.some((b) => b.status === "unpaid");
              const hasPaid = dayBills.some((b) => b.status === "paid");
              const isSelected = selectedDay === day;

              return (
                <button
                  key={`day-${day}`}
                  onClick={() => setSelectedDay(day)}
                  className={`relative flex h-12 flex-col items-center justify-between rounded-lg p-1 text-xs border transition ${
                    isSelected 
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" 
                      : "border-slate-900 bg-slate-950/50 text-slate-400 hover:border-slate-800 hover:text-white"
                  }`}
                >
                  <span className="font-bold">{day}</span>
                  
                  {/* Indicator dots */}
                  <div className="flex gap-1">
                    {hasUnpaid && (
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" title="Unpaid bills" />
                    )}
                    {hasPaid && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Paid bills" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Day Bills / Details panel */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-900 pb-2">
              {isId ? "Jadwal Pembayaran Tagihan" : "Schedules Breakdown"}
            </h3>

            {/* List all bills if no day selected */}
            {selectedDay === null ? (
              <div className="mt-4 flex flex-col gap-3">
                <span className="text-[10px] text-slate-500">
                  {isId ? "Klik tanggal di kalender atau lihat rangkuman berikut:" : "Click any day or review all upcoming bills below:"}
                </span>

                <div className="flex flex-col gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {bills.length === 0 ? (
                    <p className="text-center text-xs text-slate-500 py-6">
                      {isId ? "Tidak ada tagihan terjadwal." : "No scheduled bills."}
                    </p>
                  ) : (
                    bills.map((bill) => (
                      <div
                        key={bill.id}
                        className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-950/80 p-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            onClick={() => handleToggleStatus(bill)}
                            className="mt-0.5 text-slate-400 hover:text-emerald-400 transition"
                            title={bill.status === "paid" ? "Mark Unpaid" : "Mark Paid"}
                          >
                            {bill.status === "paid" ? (
                              <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
                            ) : (
                              <Square className="h-4.5 w-4.5 text-slate-500" />
                            )}
                          </button>
                          <div className="min-w-0">
                            <p className={`text-xs font-bold truncate ${bill.status === "paid" ? "line-through text-slate-500" : "text-slate-200"}`}>
                              {bill.title}
                            </p>
                            <p className="text-[9px] text-slate-500 mt-0.5">
                              {isId ? "Jatuh Tempo: " : "Due: "}
                              {new Date(bill.dueDate).toLocaleDateString(isId ? "id-ID" : "en-US")}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <span className="text-xs font-extrabold text-slate-300">{formatCurr(bill.amount)}</span>
                          <button
                            onClick={() => onDeleteBill(bill.id)}
                            className="text-[9px] text-red-500 hover:underline"
                          >
                            {isId ? "Hapus" : "Delete"}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              // Bills for selected day
              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    {isId ? `Tagihan Tanggal ${selectedDay} Juli` : `Bills due on July ${selectedDay}`}
                  </span>
                  <button
                    onClick={() => setSelectedDay(null)}
                    className="text-[10px] text-emerald-400 font-semibold hover:underline"
                  >
                    {isId ? "Lihat Semua" : "Show All"}
                  </button>
                </div>

                <div className="flex flex-col gap-2.5">
                  {getBillsForDay(selectedDay).length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500 italic">
                      {isId ? "Bebas tagihan di tanggal ini!" : "No bills due on this date!"}
                    </div>
                  ) : (
                    getBillsForDay(selectedDay).map((bill) => (
                      <div
                        key={bill.id}
                        className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-950/80 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            onClick={() => handleToggleStatus(bill)}
                            className="mt-0.5 text-slate-400 hover:text-emerald-400 transition"
                          >
                            {bill.status === "paid" ? (
                              <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
                            ) : (
                              <Square className="h-4.5 w-4.5 text-slate-500" />
                            )}
                          </button>
                          <div>
                            <p className={`text-xs font-bold ${bill.status === "paid" ? "line-through text-slate-500" : "text-slate-200"}`}>
                              {bill.title}
                            </p>
                            <span className="inline-flex rounded bg-slate-900 px-1 py-0.5 text-[8px] font-bold text-slate-500 uppercase mt-0.5">
                              {bill.frequency}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className="text-xs font-extrabold text-slate-300">{formatCurr(bill.amount)}</span>
                          <button
                            onClick={() => onDeleteBill(bill.id)}
                            className="text-[9px] text-red-500 hover:underline"
                          >
                            {isId ? "Hapus" : "Delete"}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Stats Summary Footer */}
          <div className="mt-6 border-t border-slate-900 pt-3 flex items-start gap-2 text-[10px] text-slate-500">
            <AlertCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isId 
                ? "Pembayaran terjadwal dikalkulasikan secara dinamis dalam anggaran bulanan Anda untuk menjaga kestabilan finansial."
                : "Scheduled payments are dynamically calculated in your budgeting plan to maintain asset liquidity."}
            </p>
          </div>
        </div>
      </div>

      {/* Bill Scheduler Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-slate-950">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h3 className="text-sm font-bold text-slate-200">
                {isId ? "Jadwalkan Tagihan Finansial" : "Schedule Bill Payment"}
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
                  {isId ? "Nama Tagihan" : "Bill Title"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isId ? "contoh: Tagihan WiFi, Premi BPJS" : "e.g. Netflix Subscription, WiFi Bill"}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              {/* Amount */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Nominal Pembayaran" : "Payment Amount"}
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

              {/* Due Date */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Tanggal Jatuh Tempo" : "Due Date"}
                </label>
                <input
                  type="date"
                  required
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                />
              </div>

              {/* Frequency */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "Sifat Pembayaran" : "Frequency"}
                </label>
                <select
                  value={formFreq}
                  onChange={(e) => setFormFreq(e.target.value as "once" | "monthly")}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="once">{isId ? "Sekali Bayar" : "One-Time Payment"}</option>
                  <option value="monthly">{isId ? "Rutin Bulanan" : "Monthly Recurring"}</option>
                </select>
              </div>

              {/* Actions */}
              <button
                type="submit"
                className="mt-2 w-full rounded-lg bg-gradient-to-r from-emerald-500 to-blue-600 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90 active:scale-95 transition"
              >
                {isId ? "Jadwalkan Tagihan" : "Save Schedule"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
