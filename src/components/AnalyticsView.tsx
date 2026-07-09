import React from "react";
import { TrendingUp, Award, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { Transaction, Budget } from "../types";

interface AnalyticsViewProps {
  transactions: Transaction[];
  budgets: Budget[];
  language: string;
  currency: string;
}

export default function AnalyticsView({
  transactions,
  budgets,
  language,
  currency
}: AnalyticsViewProps) {
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";

  // Calculations
  const incomes = transactions.filter((t) => t.type === "income");
  const expenses = transactions.filter((t) => t.type === "expense");

  const totalIncomes = incomes.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const netSavings = totalIncomes - totalExpenses;
  const savingsRate = totalIncomes > 0 ? (netSavings / totalIncomes) * 100 : 0;

  // 1. Group transactions by date for Area Trend Chart (Last 7 active days)
  const groupedByDate: { [key: string]: { income: number; expense: number } } = {};
  
  // Sort and filter last 14 days
  const sortedTransactions = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  sortedTransactions.forEach((t) => {
    const dateStr = t.date;
    if (!groupedByDate[dateStr]) {
      groupedByDate[dateStr] = { income: 0, expense: 0 };
    }
    if (t.type === "income") {
      groupedByDate[dateStr].income += t.amount;
    } else {
      groupedByDate[dateStr].expense += t.amount;
    }
  });

  const trendData = Object.keys(groupedByDate).map((date) => ({
    name: date,
    Income: groupedByDate[date].income,
    Expense: groupedByDate[date].expense,
    Balance: groupedByDate[date].income - groupedByDate[date].expense
  })).slice(-10); // last 10 days of activities

  // 2. Group expenses by category for Pie Chart
  const expenseByCategory: { [key: string]: number } = {};
  expenses.forEach((t) => {
    expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
  });

  const pieColors = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#6366f1"];
  const pieData = Object.keys(expenseByCategory).map((cat, idx) => ({
    name: cat,
    value: expenseByCategory[cat],
    color: pieColors[idx % pieColors.length]
  }));

  // 3. Budget comparison data
  const currentMonth = "2026-07"; // Hardcoded matching mock month
  const activeBudgets = budgets.filter((b) => b.month === currentMonth);
  const budgetComparisonData = activeBudgets.map((b) => {
    const categorySpent = expenses
      .filter((t) => t.category === b.category && t.date.startsWith(currentMonth))
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      name: b.category.split(" / ")[0],
      Limit: b.amount,
      Spent: categorySpent
    };
  });

  const formatCurr = (val: number) => {
    return symbol + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Activity className="h-6 w-6 text-emerald-400" />
          <span>{isId ? "Analisis Finansial" : "Financial Analytics"}</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isId 
            ? "Laporan analitik mendalam dengan visualisasi bento-grid, melacak pertumbuhan aset dan kebocoran dana."
            : "Deep analytics dashboard using bento-grid widgets to track asset growth and spending leakage."}
        </p>
      </div>

      {/* Quick stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Income */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>{isId ? "Pemasukan Total" : "Total Revenue"}</span>
            <span className="rounded-full bg-emerald-500/10 p-1 text-emerald-400">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-white">{formatCurr(totalIncomes)}</p>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
            <span className="text-emerald-400 font-semibold">{incomes.length}</span>
            <span>{isId ? "Penerimaan aktif" : "Active receipts"}</span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>{isId ? "Pengeluaran Total" : "Total Outflow"}</span>
            <span className="rounded-full bg-red-500/10 p-1 text-red-400">
              <ArrowDownRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-white">{formatCurr(totalExpenses)}</p>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
            <span className="text-red-400 font-semibold">{expenses.length}</span>
            <span>{isId ? "Transaksi pengeluaran" : "Expenses recorded"}</span>
          </div>
        </div>

        {/* Net Savings */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>{isId ? "Sisa Saldo Netto" : "Net Balance"}</span>
            <span className="rounded-full bg-blue-500/10 p-1 text-blue-400">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className={`mt-2 text-xl font-bold ${netSavings >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {formatCurr(netSavings)}
          </p>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
            <span>{isId ? "Akumulasi tabungan bersih" : "Accumulated net savings"}</span>
          </div>
        </div>

        {/* Savings Rate */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>{isId ? "Rasio Menabung" : "Savings Rate"}</span>
            <span className="rounded-full bg-indigo-500/10 p-1 text-indigo-400">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xl font-bold text-white">{savingsRate.toFixed(1)}%</p>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
            <span>{isId ? "Target disarankan: > 20%" : "Recommended limit: > 20%"}</span>
          </div>
        </div>
      </div>

      {/* Main Charts Bento Grid */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Left: Trend area chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 md:col-span-8 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200">
              {isId ? "Tren Kas Masuk & Keluar" : "Cash Flow Trends"}
            </h3>
            <span className="rounded-lg bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-400 border border-slate-800">
              {isId ? "Harian" : "Daily Trend"}
            </span>
          </div>

          <div className="h-72 w-full">
            {trendData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                {isId ? "Tidak ada data tren yang tersedia." : "No trend data available."}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                    itemStyle={{ fontSize: 12 }}
                    labelStyle={{ fontSize: 10, color: "#94a3b8" }}
                  />
                  <Area type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" name={isId ? "Kas Masuk" : "Income"} />
                  <Area type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" name={isId ? "Kas Keluar" : "Expense"} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right: Pie chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 md:col-span-4 backdrop-blur-md flex flex-col justify-between">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-slate-200">
              {isId ? "Alokasi Pengeluaran" : "Expense Allocation"}
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {isId ? "Distribusi kategori kas keluar" : "Outflow category distribution"}
            </p>
          </div>

          <div className="relative flex h-48 items-center justify-center">
            {pieData.length === 0 ? (
              <div className="text-xs text-slate-500">
                {isId ? "Belum ada transaksi pengeluaran." : "No expense data found."}
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatCurr(val)}
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }}
                      itemStyle={{ fontSize: 11, color: "#fff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text */}
                <div className="absolute flex flex-col items-center">
                  <span className="text-[9px] uppercase font-bold text-slate-500">
                    {isId ? "Total Belanja" : "Total Out"}
                  </span>
                  <span className="text-sm font-bold text-white mt-0.5">{formatCurr(totalExpenses)}</span>
                </div>
              </>
            )}
          </div>

          {/* Custom Category Legends */}
          <div className="max-h-32 overflow-y-auto flex flex-col gap-1.5 mt-2 pr-1">
            {pieData.map((data, idx) => (
              <div key={idx} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: data.color }} />
                  <span className="text-slate-400 truncate">{data.name.split(" / ")[0]}</span>
                </div>
                <span className="font-semibold text-slate-300 shrink-0">
                  {((data.value / totalExpenses) * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budgets comparison bar chart */}
      {budgetComparisonData.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md">
          <h3 className="text-sm font-bold text-slate-200 mb-4">
            {isId ? "Evaluasi Limit Anggaran" : "Budget vs Spending Audit"}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  formatter={(val: number) => formatCurr(val)}
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                  itemStyle={{ fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Limit" fill="#3b82f6" radius={[4, 4, 0, 0]} name={isId ? "Batas Anggaran" : "Budget Limit"} />
                <Bar dataKey="Spent" fill="#ef4444" radius={[4, 4, 0, 0]} name={isId ? "Realisasi Belanja" : "Spending"} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
