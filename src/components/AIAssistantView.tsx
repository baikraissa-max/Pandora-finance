import React, { useState } from "react";
import { Sparkles, Brain, AlertTriangle, Lightbulb, CheckCircle2, Send, Loader2 } from "lucide-react";
import { Transaction, Budget, SavingGoal, AIAnalysisResult } from "../types";

interface AIAssistantViewProps {
  transactions: Transaction[];
  budgets: Budget[];
  savings: SavingGoal[];
  language: string;
  currency: string;
}

export default function AIAssistantView({
  transactions,
  budgets,
  savings,
  language,
  currency
}: AIAssistantViewProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [customQuestion, setCustomQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isId = language === "id";
  const currencySymbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";

  const handleRunAnalysis = async (question?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          transactions,
          budgets,
          savings,
          language,
          currency: currencySymbol,
          question: question || null
        })
      });

      if (!response.ok) {
        throw new Error(isId ? "Gagal memproses analisis AI." : "Failed to process AI analysis.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || (isId ? "Terjadi kesalahan koneksi ke asisten AI." : "An error occurred connecting to the AI Assistant."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-emerald-400" />
          <span>Pandora AI Advisor</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isId 
            ? "Minta asisten kecerdasan buatan kami menganalisis kebiasaan finansial, mendeteksi kebocoran anggaran, dan memberi kiat menabung."
            : "Get our smart artificial intelligence assistant to analyze your financial habits, detect budget leaks, and suggest saving tips."}
        </p>
      </div>

      {/* Main AI Interaction Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Trigger and custom queries */}
        <div className="lg:col-span-4 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/40 p-6 backdrop-blur-md justify-between">
          <div className="flex flex-col items-center text-center gap-4 py-4">
            {/* Pulsing AI Core */}
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl animate-pulse" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-500/30 bg-slate-900 shadow-xl shadow-emerald-500/10">
                <Brain className={`h-10 w-10 text-emerald-400 ${loading ? "animate-spin" : ""}`} />
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-200">Pandora Brain v3.5</h3>
              <p className="text-xs text-slate-500 mt-1">
                {isId ? "Model Kecerdasan Buatan Terkalibrasi" : "Calibrated AI Advisory Engine"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {/* Custom Question input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">
                {isId ? "Ajukan pertanyaan spesifik (Opsional)" : "Ask a specific question (Optional)"}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder={isId ? "Bagaimana cara hemat bulan ini?" : "How do I cut back this month?"}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/60 pl-3 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && customQuestion.trim()) {
                      handleRunAnalysis(customQuestion);
                      setCustomQuestion("");
                    }
                  }}
                />
                <button
                  onClick={() => {
                    if (customQuestion.trim()) {
                      handleRunAnalysis(customQuestion);
                      setCustomQuestion("");
                    }
                  }}
                  disabled={loading || !customQuestion.trim()}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Main Trigger Button */}
            <button
              onClick={() => handleRunAnalysis()}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/10 hover:opacity-90 active:scale-95 transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isId ? "Menganalisis Data..." : "Analyzing Data..."}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{isId ? "Mulai Analisis Keuangan AI" : "Launch AI Financial Audit"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column: Results display */}
        <div className="lg:col-span-8 min-h-[350px] rounded-2xl border border-slate-800 bg-slate-950/20 p-6 backdrop-blur-md flex flex-col justify-center">
          {loading && (
            <div className="flex flex-col items-center justify-center text-center gap-4 py-12 animate-pulse">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
                <Loader2 className="h-6 w-6 text-emerald-400 animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-300">
                  {isId ? "Pandora AI sedang menghitung saldo Anda..." : "Pandora AI is calculating your balances..."}
                </p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-sm">
                  {isId 
                    ? "Menganalisis pengeluaran bulanan, mengelompokkan kategori, menguji kepatuhan anggaran, serta mengevaluasi target tabungan..."
                    : "Analyzing monthly expenditures, grouping categories, auditing budget limits, and calculating savings rates..."}
                </p>
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center">
              <p className="text-xs font-semibold text-red-400">{error}</p>
              <button
                onClick={() => handleRunAnalysis()}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
              >
                {isId ? "Coba lagi" : "Retry analysis"}
              </button>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="flex flex-col items-center justify-center text-center gap-3 py-12">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="max-w-md">
                <h3 className="text-sm font-semibold text-slate-300">
                  {isId ? "Siap Melakukan Audit Finansial" : "Ready for Financial Audit"}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {isId 
                    ? "Klik tombol di sebelah kiri atau ajukan pertanyaan spesifik. Pandora AI akan memeriksa tren transaksi Anda dan memformulasikan rencana aksi finansial eksklusif."
                    : "Click the launch button or type a question. Pandora AI will analyze your actual transactions and formulate an premium financial game plan."}
                </p>
              </div>
            </div>
          )}

          {!loading && result && (
            <div className="flex flex-col gap-6 animate-in fade-in duration-300">
              {/* Executive Summary */}
              <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-5 border border-emerald-500/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                  <Brain className="h-4 w-4" />
                  <span>{isId ? "Ringkasan Eksekutif AI" : "AI Executive Summary"}</span>
                </h4>
                <p className="text-xs font-medium text-slate-300 mt-2.5 leading-relaxed">
                  {result.summary}
                </p>
              </div>

              {/* Three-part breakdowns */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Budget Alerts */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{isId ? "Peringatan Anggaran" : "Budget Alerts"}</span>
                  </h4>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {result.budgetAlerts && result.budgetAlerts.length > 0 ? (
                      result.budgetAlerts.map((alert, idx) => (
                        <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-1.5">
                          <span className="text-amber-500 select-none shrink-0">•</span>
                          <span>{alert}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-slate-500 leading-relaxed italic">
                        {isId ? "Tidak ada peringatan terdeteksi." : "No alerts detected."}
                      </li>
                    )}
                  </ul>
                </div>

                {/* Savings Tips */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                    <span>{isId ? "Kiat Menabung" : "Savings Strategy"}</span>
                  </h4>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {result.savingsTips && result.savingsTips.length > 0 ? (
                      result.savingsTips.map((tip, idx) => (
                        <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-1.5">
                          <span className="text-blue-500 select-none shrink-0">•</span>
                          <span>{tip}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-slate-500 leading-relaxed italic">
                        {isId ? "Kumpulkan data transaksi untuk mendapatkan saran." : "Gather transactions to unlock advice."}
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* General Recommendations */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{isId ? "Rekomendasi Rencana Aksi" : "Action Recommendations"}</span>
                </h4>
                <ul className="mt-2.5 grid gap-2 md:grid-cols-2">
                  {result.generalRecommendations && result.generalRecommendations.length > 0 ? (
                    result.generalRecommendations.map((rec, idx) => (
                      <li key={idx} className="text-xs text-slate-300 leading-relaxed flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))
                  ) : (
                    <li className="col-span-2 text-xs text-slate-500 leading-relaxed italic text-center">
                      {isId ? "Tidak ada rekomendasi spesifik." : "No specific recommendations."}
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
