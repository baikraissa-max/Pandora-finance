import React, { useState } from "react";
import { Calculator, Percent, Sparkles, HelpCircle, ArrowRightLeft, Landmark, DollarSign, Receipt, TrendingUp } from "lucide-react";

interface CalculatorsProps {
  language: string;
  currency: string;
}

export default function Calculators({ language, currency }: CalculatorsProps) {
  const [activeTab, setActiveTab] = useState<string>("interest");
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";

  // State definitions for calculators
  // Simple/Compound Interest State
  const [interestPrincipal, setInterestPrincipal] = useState<number>(10000000);
  const [interestRate, setInterestRate] = useState<number>(5);
  const [interestTime, setInterestTime] = useState<number>(3);
  const [compoundFreq, setCompoundFreq] = useState<number>(12); // monthly

  // Savings Goal State
  const [targetAmount, setTargetAmount] = useState<number>(50000000);
  const [startingAmount, setStartingAmount] = useState<number>(5000000);
  const [savingTimeMonths, setSavingTimeMonths] = useState<number>(12);

  // Loan Installment State
  const [loanAmount, setLoanAmount] = useState<number>(150000000);
  const [loanInterest, setLoanInterest] = useState<number>(8.5);
  const [loanTenureYears, setLoanTenureYears] = useState<number>(5);

  // Discount & Tax State
  const [originalPrice, setOriginalPrice] = useState<number>(500000);
  const [discountPercent, setDiscountPercent] = useState<number>(20);
  const [taxPercent, setTaxPercent] = useState<number>(11);

  // Profit & Percentage State
  const [costPrice, setCostPrice] = useState<number>(200000);
  const [sellingPrice, setSellingPrice] = useState<number>(275000);

  // Currency Converter State
  const [fromCurrency, setFromCurrency] = useState<string>("IDR");
  const [toCurrency, setToCurrency] = useState<string>("USD");
  const [convertAmount, setConvertAmount] = useState<number>(1000000);

  // Calculations
  // 1. Simple & Compound Interest
  const simpleInterest = (interestPrincipal * (interestRate / 100) * interestTime);
  const simpleTotal = interestPrincipal + simpleInterest;

  const compoundTotal = interestPrincipal * Math.pow(1 + (interestRate / 100) / compoundFreq, compoundFreq * interestTime);
  const compoundInterest = compoundTotal - interestPrincipal;

  // 2. Savings Target
  const remainingToSave = Math.max(0, targetAmount - startingAmount);
  const monthlySavingsNeeded = remainingToSave / savingTimeMonths;

  // 3. Loan Installment (EMI Formula)
  const monthlyRate = (loanInterest / 100) / 12;
  const totalPayments = loanTenureYears * 12;
  const monthlyEMI = monthlyRate > 0 
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1)
    : loanAmount / totalPayments;
  const loanTotalPayment = monthlyEMI * totalPayments;
  const loanTotalInterest = loanTotalPayment - loanAmount;

  // 4. Discount & Tax
  const discountAmount = originalPrice * (discountPercent / 100);
  const priceAfterDiscount = originalPrice - discountAmount;
  const taxAmount = priceAfterDiscount * (taxPercent / 100);
  const finalPrice = priceAfterDiscount + taxAmount;

  // 5. Profit & Percentage
  const profitAmount = sellingPrice - costPrice;
  const profitMarginPercent = costPrice > 0 ? (profitAmount / costPrice) * 100 : 0;

  // 6. Currency Converter (Simulated standard 2026 rates)
  const rates: { [key: string]: number } = {
    IDR_USD: 1 / 15800,
    USD_IDR: 15800,
    IDR_EUR: 1 / 17100,
    EUR_IDR: 17100,
    USD_EUR: 0.92,
    EUR_USD: 1.08,
    IDR_IDR: 1,
    USD_USD: 1,
    EUR_EUR: 1
  };
  const conversionKey = `${fromCurrency}_${toCurrency}`;
  const convertedValue = convertAmount * (rates[conversionKey] || 1);

  const formatCurr = (val: number, customSymbol?: string) => {
    return (customSymbol || symbol) + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  const tabs = [
    { id: "interest", name: isId ? "Bunga & Investasi" : "Interest & Investment", icon: Landmark },
    { id: "savings", name: isId ? "Target Tabungan" : "Savings Goal", icon: TrendingUp },
    { id: "loan", name: isId ? "Cicilan Kredit" : "Loan & EMI", icon: Calculator },
    { id: "discount", name: isId ? "Diskon & Pajak" : "Discount & Tax", icon: Receipt },
    { id: "profit", name: isId ? "Profit & Keuntungan" : "Profit & Margin", icon: Percent },
    { id: "currency", name: isId ? "Konverter Valas" : "Currency Converter", icon: ArrowRightLeft }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Calculator className="h-6 w-6 text-emerald-400" />
          <span>{isId ? "Kalkulator Keuangan Pandora" : "Pandora Financial Calculators"}</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isId 
            ? "Rencanakan masa depan keuangan Anda secara instan menggunakan kalkulator interaktif profesional kami."
            : "Plan your financial future instantly using our professional interactive calculators."}
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        {tabs.map((tab) => {
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-emerald-500 to-blue-600 text-white shadow-lg shadow-emerald-500/10"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <IconComp className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Calculator Body */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Inputs */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-950/40 p-6 backdrop-blur-md">
          {activeTab === "interest" && (
            <div className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-emerald-400" />
                <span>{isId ? "Kalkulator Bunga Sederhana & Majemuk" : "Simple & Compound Interest Calculator"}</span>
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Modal Awal / Pokok" : "Principal Amount"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={interestPrincipal}
                    onChange={(e) => setInterestPrincipal(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Suku Bunga Tahunan" : "Annual Interest Rate"}</span>
                  <span className="text-emerald-400 font-bold">{interestRate}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-emerald-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Jangka Waktu (Tahun)" : "Period (Years)"}</span>
                  <span className="text-blue-400 font-bold">{interestTime} {isId ? "Tahun" : "Years"}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  value={interestTime}
                  onChange={(e) => setInterestTime(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-blue-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Frekuensi Bunga Majemuk" : "Compound Frequency"}
                </label>
                <select
                  value={compoundFreq}
                  onChange={(e) => setCompoundFreq(Number(e.target.value))}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value={1}>{isId ? "Setiap Tahun" : "Annually"}</option>
                  <option value={4}>{isId ? "Setiap Kuartal" : "Quarterly"}</option>
                  <option value={12}>{isId ? "Setiap Bulan" : "Monthly"}</option>
                  <option value={365}>{isId ? "Setiap Hari" : "Daily"}</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "savings" && (
            <div className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-400" />
                <span>{isId ? "Kalkulator Target Tabungan" : "Savings Goal Calculator"}</span>
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Jumlah Target Tabungan" : "Target Savings Amount"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Tabungan Awal (Modal Saat Ini)" : "Current Savings (Start Capital)"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={startingAmount}
                    onChange={(e) => setStartingAmount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Jangka Waktu Pencapaian" : "Timeframe to Reach"}</span>
                  <span className="text-blue-400 font-bold">{savingTimeMonths} {isId ? "Bulan" : "Months"}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="120"
                  value={savingTimeMonths}
                  onChange={(e) => setSavingTimeMonths(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-blue-500"
                />
              </div>
            </div>
          )}

          {activeTab === "loan" && (
            <div className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <Calculator className="h-5 w-5 text-indigo-400" />
                <span>{isId ? "Kalkulator Cicilan & Kredit (EMI)" : "Loan & Installment (EMI) Calculator"}</span>
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Jumlah Pinjaman / Kredit" : "Loan Principal Amount"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Suku Bunga Pinjaman (Tahunan)" : "Loan Interest Rate (Annual)"}</span>
                  <span className="text-red-400 font-bold">{loanInterest}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="25"
                  step="0.1"
                  value={loanInterest}
                  onChange={(e) => setLoanInterest(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-red-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Jangka Waktu Pinjaman (Tenor)" : "Loan Tenure"}</span>
                  <span className="text-blue-400 font-bold">{loanTenureYears} {isId ? "Tahun" : "Years"}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={loanTenureYears}
                  onChange={(e) => setLoanTenureYears(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-blue-500"
                />
              </div>
            </div>
          )}

          {activeTab === "discount" && (
            <div className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-400" />
                <span>{isId ? "Kalkulator Harga, Diskon & Pajak" : "Price, Discount & Tax Calculator"}</span>
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Harga Barang Asli" : "Original Item Price"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Persentase Diskon" : "Discount Percentage"}</span>
                  <span className="text-amber-400 font-bold">{discountPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="95"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">{isId ? "Pajak Pertambahan Nilai (PPN)" : "Tax (VAT)"}</span>
                  <span className="text-emerald-400 font-bold">{taxPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-emerald-500"
                />
              </div>
            </div>
          )}

          {activeTab === "profit" && (
            <div className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <Percent className="h-5 w-5 text-emerald-400" />
                <span>{isId ? "Kalkulator Keuntungan & Margin Bisnis" : "Business Profit & Margin Calculator"}</span>
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Harga Modal (Harga Beli)" : "Cost Price (Buying Price)"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={costPrice}
                    onChange={(e) => setCostPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Harga Jual" : "Selling Price"}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{symbol}</span>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "currency" && (
            <div className="flex flex-col gap-5">
              <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5 text-purple-400" />
                <span>{isId ? "Konverter Mata Uang Instan" : "Instant Currency Converter"}</span>
              </h2>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-400">
                  {isId ? "Jumlah Nominal Konversi" : "Amount to Convert"}
                </label>
                <input
                  type="number"
                  value={convertAmount}
                  onChange={(e) => setConvertAmount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-400">{isId ? "Dari" : "From"}</label>
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="IDR">IDR (Rupiah)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-400">{isId ? "Ke" : "To"}</label>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="IDR">IDR (Rupiah)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Output / Results Display */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-emerald-950/10 p-6 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Sparkles className="h-4 w-4" />
              <span>{isId ? "Hasil Perhitungan Pandora" : "Pandora Calculations Output"}</span>
            </div>

            {activeTab === "interest" && (
              <div className="mt-5 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-950/50 p-4 border border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-400">{isId ? "Pilihan Bunga Sederhana" : "Simple Interest Option"}</span>
                  <p className="text-xl font-bold text-white mt-1">{formatCurr(simpleTotal)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {isId ? "Bunga yang diperoleh:" : "Interest earned:"} <span className="text-emerald-400">{formatCurr(simpleInterest)}</span>
                  </p>
                </div>

                <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Pilihan Bunga Majemuk" : "Compound Interest Option"}</span>
                  <p className="text-2xl font-black text-white mt-1">{formatCurr(compoundTotal)}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isId ? "Bunga majemuk diperoleh:" : "Compound interest earned:"} <span className="text-emerald-400 font-bold">{formatCurr(compoundInterest)}</span>
                  </p>
                </div>
              </div>
            )}

            {activeTab === "savings" && (
              <div className="mt-5 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-950/50 p-4 border border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-400">{isId ? "Total Target Sisa" : "Remaining Target"}</span>
                  <p className="text-xl font-bold text-white mt-1">{formatCurr(remainingToSave)}</p>
                </div>

                <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Kewajiban Nabung Bulanan" : "Required Monthly Savings"}</span>
                  <p className="text-2xl font-black text-white mt-1">{formatCurr(monthlySavingsNeeded)}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isId 
                      ? `Menabunglah konsisten selama ${savingTimeMonths} bulan untuk mencapai target.` 
                      : `Save consistently for ${savingTimeMonths} months to reach your goal.`}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "loan" && (
              <div className="mt-5 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-950/50 p-4 border border-slate-900">
                  <div className="flex justify-between">
                    <span className="text-[10px] uppercase font-bold text-slate-400">{isId ? "Total Pokok" : "Total Principal"}</span>
                    <span className="text-[10px] uppercase font-bold text-red-400">{isId ? "Total Bunga" : "Total Interest"}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm font-semibold text-white">{formatCurr(loanAmount)}</p>
                    <p className="text-sm font-semibold text-red-400">{formatCurr(loanTotalInterest)}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Cicilan Bulanan (EMI)" : "Monthly Installment (EMI)"}</span>
                  <p className="text-2xl font-black text-white mt-1">{formatCurr(monthlyEMI)}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isId ? "Total pembayaran kredit:" : "Total payments over tenor:"} <span className="text-emerald-400 font-bold">{formatCurr(loanTotalPayment)}</span>
                  </p>
                </div>
              </div>
            )}

            {activeTab === "discount" && (
              <div className="mt-5 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-950/50 p-4 border border-slate-900">
                  <div className="flex justify-between">
                    <span className="text-[10px] uppercase font-bold text-amber-400">{isId ? "Hemat Diskon" : "Discount Saved"}</span>
                    <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Pajak (PPN)" : "Tax Charged"}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm font-semibold text-amber-400">-{formatCurr(discountAmount)}</p>
                    <p className="text-sm font-semibold text-emerald-400">+{formatCurr(taxAmount)}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Harga Akhir Bersih" : "Final Net Price"}</span>
                  <p className="text-2xl font-black text-white mt-1">{formatCurr(finalPrice)}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isId 
                      ? "Sudah termasuk potongan diskon dan penambahan PPN." 
                      : "Includes promotional discount and standard VAT."}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "profit" && (
              <div className="mt-5 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-950/50 p-4 border border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-400">{isId ? "Keuntungan Bersih" : "Net Profit"}</span>
                  <p className={`text-xl font-bold mt-1 ${profitAmount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatCurr(profitAmount)}
                  </p>
                </div>

                <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Persentase Margin Keuntungan" : "Profit Margin"}</span>
                  <p className="text-2xl font-black text-white mt-1">{profitMarginPercent.toFixed(1)}%</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isId 
                      ? profitAmount >= 0 ? "Bagus! Margin bisnis bernilai positif." : "Perhatian: Harga jual lebih rendah dari modal."
                      : profitAmount >= 0 ? "Splendid! Business margin is positive." : "Warning: Selling price is below cost."}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "currency" && (
              <div className="mt-5 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-950/50 p-4 border border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-400">{isId ? "Mata Uang Asal" : "Source Currency"}</span>
                  <p className="text-sm font-semibold text-slate-300 mt-1">
                    {formatCurr(convertAmount, fromCurrency === "IDR" ? "Rp" : fromCurrency === "USD" ? "$" : "€")}
                  </p>
                </div>

                <div className="rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">{isId ? "Hasil Konversi" : "Converted Value"}</span>
                  <p className="text-2xl font-black text-white mt-1">
                    {formatCurr(convertedValue, toCurrency === "IDR" ? "Rp" : toCurrency === "USD" ? "$" : "€")}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {isId 
                      ? "*Kurs simulasi standar 2026. Nilai tukar asli dapat sedikit berbeda di pasar real-time."
                      : "*Standard 2026 simulated rates. Real market rates may vary slightly."}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-slate-950/40 p-3 text-[11px] text-slate-400 border border-slate-900">
            <HelpCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isId 
                ? "Gunakan kalkulator ini untuk mengoptimalkan alokasi keuangan Anda di Pandora. Semua kalkulasi dilakukan secara instan di sisi klien."
                : "Use these calculators to optimize your asset allocation in Pandora. All calculations run instantly client-side."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
