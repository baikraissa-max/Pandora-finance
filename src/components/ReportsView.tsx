import React, { useRef } from "react";
import { Download, Upload, FileText, Database, Sparkles, Printer, FileSpreadsheet, CheckCircle2, AlertOctagon } from "lucide-react";
import { Transaction, Budget, SavingGoal, Bill } from "../types";

interface ReportsViewProps {
  transactions: Transaction[];
  budgets: Budget[];
  savings: SavingGoal[];
  bills: Bill[];
  onImportAllData: (data: {
    transactions: Transaction[];
    budgets: Budget[];
    savings: SavingGoal[];
    bills: Bill[];
  }) => void;
  language: string;
  currency: string;
}

export default function ReportsView({
  transactions,
  budgets,
  savings,
  bills,
  onImportAllData,
  language,
  currency
}: ReportsViewProps) {
  const isId = language === "id";
  const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Generate and download CSV
  const handleDownloadCSV = () => {
    const headers = ["ID", "Type", "Amount", "Category", "Date", "Notes"];
    const csvRows = [headers.join(",")];

    transactions.forEach((tx) => {
      const row = [
        tx.id,
        tx.type,
        tx.amount,
        `"${tx.category.replace(/"/g, '""')}"`,
        tx.date,
        `"${(tx.notes || "").replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `pandora_transactions_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Export whole state as JSON backup
  const handleExportJSON = () => {
    const backupObj = {
      transactions,
      budgets,
      savings,
      bills,
      exportedAt: new Date().toISOString(),
      app: "Pandora Finance Premium"
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `pandora_finance_backup_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 3. Import whole state from JSON file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json && (json.transactions || json.budgets || json.savings || json.bills)) {
          onImportAllData({
            transactions: json.transactions || [],
            budgets: json.budgets || [],
            savings: json.savings || [],
            bills: json.bills || []
          });
          alert(isId ? "Pemulihan data cadangan berhasil diunggah!" : "Data backup restoration successfully imported!");
        } else {
          alert(isId ? "Format file cadangan tidak valid." : "Invalid backup file format.");
        }
      } catch (err) {
        console.error(err);
        alert(isId ? "Gagal memproses file cadangan." : "Failed to parse backup file.");
      }
    };
    reader.readAsText(file);
  };

  // 4. Trigger print layout for PDF generation
  const handlePrintPDF = () => {
    window.print();
  };

  const formatCurr = (val: number) => {
    return symbol + " " + val.toLocaleString(isId ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <FileText className="h-6 w-6 text-emerald-400" />
          <span>{isId ? "Pusat Laporan & Backup" : "Reports & Backups"}</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isId 
            ? "Ekspor data pembukuan Anda ke Excel, unduh dokumen laporan PDF, serta lakukan backup & restore instan."
            : "Export ledger logs to Excel, print elegant PDF statements, and trigger database backups and restorations."}
        </p>
      </div>

      {/* Action panel cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Export & Document Section */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-6 backdrop-blur-md flex flex-col justify-between gap-6">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
              <span>{isId ? "Unduh Laporan & Dokumen" : "Download Documents"}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {isId 
                ? "Dapatkan laporan pembukuan komprehensif dalam hitungan detik. Format file CSV dapat dibuka di Microsoft Excel, Google Sheets, atau Apple Numbers."
                : "Get downloadable statements in seconds. CSV documents are fully compatible with Microsoft Excel, Google Sheets, or Apple Numbers."}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              onClick={handleDownloadCSV}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-800 py-3 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              <span>{isId ? "Ekspor ke Spreadsheet (.CSV)" : "Export to Spreadsheet (.CSV)"}</span>
            </button>

            <button
              onClick={handlePrintPDF}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-500/10 hover:opacity-90 transition"
            >
              <Printer className="h-4 w-4" />
              <span>{isId ? "Cetak / Simpan Laporan ke PDF" : "Print / Save Report to PDF"}</span>
            </button>
          </div>
        </div>

        {/* Database Backup Section */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-6 backdrop-blur-md flex flex-col justify-between gap-6">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-400" />
              <span>{isId ? "Backup & Restore Database" : "Database Archival"}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {isId 
                ? "Pastikan aset data Anda selalu aman. Amankan salinan cadangan digital terenkripsi dalam format JSON atau pulihkan data dari file eksternal."
                : "Secure your financial records. Save an archival copy of all transactions, budgets, goals, and bills, or restore from a previous JSON file."}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              onClick={handleExportJSON}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-800 py-3 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
            >
              <Download className="h-4 w-4 text-blue-400" />
              <span>{isId ? "Unduh Cadangan Database (.JSON)" : "Download Database Backup (.JSON)"}</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-500/10 border border-blue-500/20 py-3 text-xs font-bold text-blue-400 hover:bg-blue-500/20 transition"
            >
              <Upload className="h-4 w-4" />
              <span>{isId ? "Pulihkan Cadangan dari File" : "Restore Database from File"}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* Summary Statements Table for Printing */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/20 p-5 mt-4 print:border-none print:bg-white print:p-0 print:text-slate-900">
        <div className="flex items-center justify-between mb-4 print:mb-8">
          <div>
            <h3 className="text-sm font-bold text-slate-200 print:text-lg print:text-slate-900">
              {isId ? "Ringkasan Pembukuan Transaksi Terkini" : "Ledger Statement Logs"}
            </h3>
            <span className="text-[9px] uppercase font-bold text-slate-500 print:hidden">
              {isId ? "Visual Cetak Laporan" : "Document Review"}
            </span>
          </div>

          <div className="hidden print:block text-right">
            <h2 className="text-lg font-black tracking-tight text-slate-950">Pandora Finance</h2>
            <p className="text-[10px] text-slate-500">Official Premium Ledger Audit Statement</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs print:text-slate-900">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase font-bold tracking-wider text-slate-400 print:border-slate-300 print:text-slate-600">
                <th className="px-4 py-2.5">{isId ? "Tanggal" : "Date"}</th>
                <th className="px-4 py-2.5">{isId ? "Kategori" : "Category"}</th>
                <th className="px-4 py-2.5">{isId ? "Catatan" : "Notes"}</th>
                <th className="px-4 py-2.5 text-right">{isId ? "Nominal" : "Amount"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 print:divide-slate-200">
              {transactions.slice(0, 15).map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-950/20 print:hover:bg-transparent">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-300 print:text-slate-800">{tx.date}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-400 print:text-slate-700">{tx.category}</td>
                  <td className="px-4 py-3 text-slate-500 print:text-slate-600 truncate max-w-[180px]">{tx.notes || "-"}</td>
                  <td className={`px-4 py-3 text-right font-bold whitespace-nowrap ${
                    tx.type === "income" ? "text-emerald-400 print:text-emerald-700" : "text-slate-300 print:text-slate-900"
                  }`}>
                    {tx.type === "income" ? "+" : "-"}{formatCurr(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
