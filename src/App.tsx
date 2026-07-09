import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingDown, 
  PiggyBank, 
  Calendar as CalendarIcon, 
  Activity, 
  Calculator, 
  Sparkles, 
  FileText, 
  Settings as SettingsIcon, 
  Bell, 
  Lock, 
  Mail, 
  User, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  AlertTriangle, 
  Menu, 
  X, 
  WifiOff 
} from "lucide-react";

import { Transaction, Budget, SavingGoal, Bill, PandoraNotification } from "./types";
import { auth, db, PandoraService } from "./lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail, updateProfile } from "firebase/auth";
import { collection, doc, setDoc, deleteDoc, onSnapshot } from "firebase/firestore";

// Import custom subviews
import Header from "./components/Header";
import AnalyticsView from "./components/AnalyticsView";
import TransactionsView from "./components/TransactionsView";
import BudgetView from "./components/BudgetView";
import SavingsView from "./components/SavingsView";
import CalendarView from "./components/CalendarView";
import Calculators from "./components/Calculators";
import AIAssistantView from "./components/AIAssistantView";
import ReportsView from "./components/ReportsView";
import SettingsView from "./components/SettingsView";

export default function App() {
  // Global States
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [language, setLanguage] = useState<string>("id");
  const [currency, setCurrency] = useState<string>("IDR");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Core Data States
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savings, setSavings] = useState<SavingGoal[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [notifications, setNotifications] = useState<PandoraNotification[]>([]);

  // Auth Forms State
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Initialize Language & Currency Preferences
  useEffect(() => {
    setLanguage(PandoraService.getLanguage());
    setCurrency(PandoraService.getCurrency());
  }, []);

  // Handle Firebase Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsDemoMode(false);
        // Load data from Firestore in real-time
        syncFirestoreData(firebaseUser.uid);
      } else {
        setUser(null);
        setIsDemoMode(true);
        // Fallback to local storage demo data
        loadLocalStorageData();
      }
      // Premium loading animation hold
      setTimeout(() => setLoading(false), 1500);
    });

    return () => unsubscribe();
  }, []);

  // Sync real-time data from Firestore
  const syncFirestoreData = (uid: string) => {
    // 1. Transactions Listener
    const unsubscribeTx = onSnapshot(collection(db, "transactions"), (snapshot) => {
      const list: Transaction[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as Transaction;
        if (data.userId === uid) list.push(data);
      });
      // Sort newest date first
      list.sort((a, b) => b.date.localeCompare(a.date));
      setTransactions(list);
    });

    // 2. Budgets Listener
    const unsubscribeBg = onSnapshot(collection(db, "budgets"), (snapshot) => {
      const list: Budget[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as Budget;
        if (data.userId === uid) list.push(data);
      });
      setBudgets(list);
    });

    // 3. Savings Listener
    const unsubscribeSv = onSnapshot(collection(db, "savings"), (snapshot) => {
      const list: SavingGoal[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as SavingGoal;
        if (data.userId === uid) list.push(data);
      });
      setSavings(list);
    });

    // 4. Bills Listener
    const unsubscribeBl = onSnapshot(collection(db, "bills"), (snapshot) => {
      const list: Bill[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as Bill;
        if (data.userId === uid) list.push(data);
      });
      setBills(list);
    });

    // 5. Notifications Listener
    const unsubscribeNt = onSnapshot(collection(db, "notifications"), (snapshot) => {
      const list: PandoraNotification[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as PandoraNotification;
        if (data.userId === uid) list.push(data);
      });
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setNotifications(list);
    });

    return () => {
      unsubscribeTx();
      unsubscribeBg();
      unsubscribeSv();
      unsubscribeBl();
      unsubscribeNt();
    };
  };

  const loadLocalStorageData = () => {
    const tx = PandoraService.getTransactions();
    tx.sort((a, b) => b.date.localeCompare(a.date));
    setTransactions(tx);
    setBudgets(PandoraService.getBudgets());
    setSavings(PandoraService.getSavings());
    setBills(PandoraService.getBills());
    setNotifications(PandoraService.getNotifications());
  };

  // ----------------- AUTHENTICATION TRIGGERS -----------------

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!authEmail || !authPassword) {
      setAuthError(language === "id" ? "Email & Sandi wajib diisi." : "Email & Password are required.");
      return;
    }

    try {
      if (isSignUp) {
        if (!authName) {
          setAuthError(language === "id" ? "Nama lengkap wajib diisi." : "Name is required.");
          return;
        }
        // Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        await updateProfile(userCredential.user, { displayName: authName });
        // Create user profile in users Firestore collection
        await setDoc(doc(db, "users", userCredential.user.uid), {
          uid: userCredential.user.uid,
          email: authEmail,
          displayName: authName,
          currency,
          language,
          createdAt: new Date().toISOString()
        });
        setAuthSuccess(language === "id" ? "Pendaftaran berhasil!" : "Sign up successful!");
      } else {
        // Sign In
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        setAuthSuccess(language === "id" ? "Login berhasil!" : "Log in successful!");
      }
    } catch (err: any) {
      console.error(err);
      setAuthError(err?.message || "Authentication failed.");
    }
  };

  const handleForgotPassword = async () => {
    if (!authEmail) {
      setAuthError(language === "id" ? "Masukkan email Anda terlebih dahulu." : "Please enter your email first.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, authEmail);
      setAuthSuccess(language === "id" ? "Email pemulihan sandi telah dikirim!" : "Password recovery email sent!");
    } catch (err: any) {
      setAuthError(err?.message || "Reset request failed.");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsDemoMode(true);
    loadLocalStorageData();
  };

  // ----------------- CRUD ACTION LOGIC -----------------

  // 1. Transactions CRUD
  const handleAddTransaction = async (newTx: Omit<Transaction, "id" | "createdAt" | "userId">) => {
    const txId = "tx-" + Math.random().toString(36).substr(2, 9);
    const item: Transaction = {
      ...newTx,
      id: txId,
      userId: user ? user.uid : "demo-user",
      createdAt: new Date().toISOString()
    };

    if (user) {
      await setDoc(doc(db, "transactions", txId), item);
    } else {
      const list = [item, ...transactions];
      setTransactions(list);
      PandoraService.saveTransactions(list);
    }

    // Check Budget Limit Trigger
    checkBudgetExceededNotification(item.category, item.amount);
  };

  const handleEditTransaction = async (id: string, updated: Partial<Transaction>) => {
    if (user) {
      await setDoc(doc(db, "transactions", id), updated, { merge: true });
    } else {
      const list = transactions.map(t => t.id === id ? { ...t, ...updated } : t);
      setTransactions(list);
      PandoraService.saveTransactions(list);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, "transactions", id));
    } else {
      const list = transactions.filter(t => t.id !== id);
      setTransactions(list);
      PandoraService.saveTransactions(list);
    }
  };

  // 2. Budgets CRUD
  const handleAddBudget = async (newBg: Omit<Budget, "id" | "createdAt" | "userId">) => {
    const bgId = "bg-" + Math.random().toString(36).substr(2, 9);
    const item: Budget = {
      ...newBg,
      id: bgId,
      userId: user ? user.uid : "demo-user",
      createdAt: new Date().toISOString()
    };

    if (user) {
      await setDoc(doc(db, "budgets", bgId), item);
    } else {
      const list = [...budgets, item];
      setBudgets(list);
      PandoraService.saveBudgets(list);
    }
  };

  const handleEditBudget = async (id: string, updated: Partial<Budget>) => {
    if (user) {
      await setDoc(doc(db, "budgets", id), updated, { merge: true });
    } else {
      const list = budgets.map(b => b.id === id ? { ...b, ...updated } : b);
      setBudgets(list);
      PandoraService.saveBudgets(list);
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, "budgets", id));
    } else {
      const list = budgets.filter(b => b.id !== id);
      setBudgets(list);
      PandoraService.saveBudgets(list);
    }
  };

  // 3. Savings CRUD
  const handleAddSaving = async (newSv: Omit<SavingGoal, "id" | "createdAt" | "userId">) => {
    const svId = "sv-" + Math.random().toString(36).substr(2, 9);
    const item: SavingGoal = {
      ...newSv,
      id: svId,
      userId: user ? user.uid : "demo-user",
      createdAt: new Date().toISOString()
    };

    if (user) {
      await setDoc(doc(db, "savings", svId), item);
    } else {
      const list = [...savings, item];
      setSavings(list);
      PandoraService.saveSavings(list);
    }
  };

  const handleEditSaving = async (id: string, updated: Partial<SavingGoal>) => {
    if (user) {
      await setDoc(doc(db, "savings", id), updated, { merge: true });
    } else {
      const list = savings.map(s => s.id === id ? { ...s, ...updated } : s);
      setSavings(list);
      PandoraService.saveSavings(list);
    }
  };

  const handleDeleteSaving = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, "savings", id));
    } else {
      const list = savings.filter(s => s.id !== id);
      setSavings(list);
      PandoraService.saveSavings(list);
    }
  };

  // 4. Bills CRUD
  const handleAddBill = async (newBl: Omit<Bill, "id" | "createdAt" | "userId">) => {
    const blId = "bl-" + Math.random().toString(36).substr(2, 9);
    const item: Bill = {
      ...newBl,
      id: blId,
      userId: user ? user.uid : "demo-user",
      createdAt: new Date().toISOString()
    };

    if (user) {
      await setDoc(doc(db, "bills", blId), item);
    } else {
      const list = [...bills, item];
      setBills(list);
      PandoraService.saveBills(list);
    }
  };

  const handleEditBill = async (id: string, updated: Partial<Bill>) => {
    if (user) {
      await setDoc(doc(db, "bills", id), updated, { merge: true });
    } else {
      const list = bills.map(b => b.id === id ? { ...b, ...updated } : b);
      setBills(list);
      PandoraService.saveBills(list);
    }
  };

  const handleDeleteBill = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, "bills", id));
    } else {
      const list = bills.filter(b => b.id !== id);
      setBills(list);
      PandoraService.saveBills(list);
    }
  };

  // 5. Notifications trigger
  const triggerNotification = async (title: string, message: string, type: "info" | "warning" | "success") => {
    const ntId = "nt-" + Math.random().toString(36).substr(2, 9);
    const item: PandoraNotification = {
      id: ntId,
      userId: user ? user.uid : "demo-user",
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };

    if (user) {
      await setDoc(doc(db, "notifications", ntId), item);
    } else {
      const list = [item, ...notifications];
      setNotifications(list);
      PandoraService.saveNotifications(list);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    if (user) {
      await setDoc(doc(db, "notifications", id), { read: true }, { merge: true });
    } else {
      const list = notifications.map(n => n.id === id ? { ...n, read: true } : n);
      setNotifications(list);
      PandoraService.saveNotifications(list);
    }
  };

  // Check budget spending limit exceeded
  const checkBudgetExceededNotification = (category: string, amountAdded: number) => {
    const budgetObj = budgets.find(b => b.category === category);
    if (!budgetObj) return;

    const totalSpent = transactions
      .filter(t => t.type === "expense" && t.category === category && t.date.startsWith("2026-07"))
      .reduce((sum, t) => sum + t.amount, 0) + amountAdded;

    if (totalSpent > budgetObj.amount) {
      const overAmount = totalSpent - budgetObj.amount;
      const formattedOver = overAmount.toLocaleString(language === "id" ? "id-ID" : "en-US");
      triggerNotification(
        language === "id" ? "Anggaran Terlampaui!" : "Budget Exceeded!",
        language === "id" 
          ? `Pengeluaran kategori ${category} melebihi limit anggaran sebesar Rp${formattedOver}.`
          : `Expenses for category ${category} exceeded your budget limit by ${currency} ${formattedOver}.`,
        "warning"
      );
    }
  };

  // 6. Complete backup restoring
  const handleImportAllData = (importedData: {
    transactions: Transaction[];
    budgets: Budget[];
    savings: SavingGoal[];
    bills: Bill[];
  }) => {
    if (user) {
      // Restore on Firestore sequentially
      importedData.transactions.forEach(async t => {
        await setDoc(doc(db, "transactions", t.id), { ...t, userId: user.uid });
      });
      importedData.budgets.forEach(async b => {
        await setDoc(doc(db, "budgets", b.id), { ...b, userId: user.uid });
      });
      importedData.savings.forEach(async s => {
        await setDoc(doc(db, "savings", s.id), { ...s, userId: user.uid });
      });
      importedData.bills.forEach(async b => {
        await setDoc(doc(db, "bills", b.id), { ...b, userId: user.uid });
      });
    } else {
      // Restore on LocalStorage
      setTransactions(importedData.transactions);
      setBudgets(importedData.budgets);
      setSavings(importedData.savings);
      setBills(importedData.bills);
      PandoraService.saveTransactions(importedData.transactions);
      PandoraService.saveBudgets(importedData.budgets);
      PandoraService.saveSavings(importedData.savings);
      PandoraService.saveBills(importedData.bills);
    }
  };

  // ----------------- CALCULATED BALANCE METRICS -----------------

  const totalInflow = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflow = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = totalInflow - totalOutflow;

  const formatCurr = (val: number) => {
    const symbol = currency === "IDR" ? "Rp" : currency === "USD" ? "$" : "€";
    return symbol + " " + val.toLocaleString(language === "id" ? "id-ID" : "en-US", { maximumFractionDigits: 0 });
  };

  // Navigations Links
  const navLinks = [
    { id: "dashboard", label: language === "id" ? "Dasbor Utama" : "Dashboard", icon: LayoutDashboard },
    { id: "transactions", label: language === "id" ? "Pembukuan" : "Ledger", icon: ArrowUpRight },
    { id: "budgets", label: language === "id" ? "Limit Anggaran" : "Budgets", icon: TrendingDown },
    { id: "savings", label: language === "id" ? "Tabungan" : "Milestones", icon: PiggyBank },
    { id: "calendar", label: language === "id" ? "Kalender Tagihan" : "Schedules", icon: CalendarIcon },
    { id: "analytics", label: language === "id" ? "Analisis Visual" : "Analytics", icon: Activity },
    { id: "calculators", label: language === "id" ? "Kalkulator" : "Calculators", icon: Calculator },
    { id: "ai", label: "Pandora AI", icon: Sparkles },
    { id: "reports", label: language === "id" ? "Unduh Laporan" : "Reports", icon: FileText },
    { id: "settings", label: language === "id" ? "Pengaturan" : "Settings", icon: SettingsIcon }
  ];

  // Render Premium Loading Screen
  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 font-sans text-white">
        <div className="relative flex flex-col items-center gap-4">
          {/* Glowing Glass Icon */}
          <div className="relative">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-emerald-500 to-blue-600 blur-2xl opacity-40 animate-pulse" />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-slate-800 bg-slate-900/60 shadow-2xl backdrop-blur-md">
              <span className="bg-gradient-to-tr from-emerald-400 to-blue-500 bg-clip-text text-5xl font-black text-transparent">P</span>
            </div>
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-black tracking-wider text-slate-100">Pandora Finance</h2>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mt-1">
              Premium Fintech Ecosystem
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render Login / SignUp panel when not in Demo and not Signed-in
  if (!user && !isDemoMode) {
    return (
      <div className="flex min-h-screen w-screen bg-slate-950 font-sans text-white justify-center items-center p-4">
        {/* Background ambient light */}
        <div className="absolute top-1/4 left-1/4 h-[300px] w-[300px] rounded-full bg-emerald-500/10 blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[100px]" />

        <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-8 backdrop-blur-md shadow-2xl">
          <div className="text-center mb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-blue-600 font-extrabold text-2xl text-white shadow-lg mb-3">
              P
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              {isSignUp 
                ? (language === "id" ? "Daftar Akun Baru" : "Establish Account")
                : (language === "id" ? "Masuk ke Pandora Finance" : "Access Pandora Premium")}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {language === "id" ? "Masuk dengan akun terdaftar untuk sinkronisasi cloud real-time." : "Authenticate with your secure database profile."}
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400 text-center mb-4 leading-normal flex items-center justify-center gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400 text-center mb-4 leading-normal flex items-center justify-center gap-1.5">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>{authSuccess}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
            {isSignUp && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{language === "id" ? "Nama Lengkap" : "Display Name"}</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="contoh: Pandora Officer"
                    value={authName}
                    onChange={(e) => setFormNameState(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{language === "id" ? "Kata Sandi" : "Password"}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 pl-9 pr-10 py-2.5 text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {!isSignUp && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-right text-[10px] font-semibold text-emerald-400 hover:underline mt-0.5"
              >
                {language === "id" ? "Lupa Kata Sandi?" : "Forgot Password?"}
              </button>
            )}

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 py-3 text-xs font-bold text-white shadow-lg hover:opacity-90 transition"
            >
              {isSignUp ? (language === "id" ? "Buat Akun Sekarang" : "Register Account") : (language === "id" ? "Masuk Aplikasi" : "Sign In")}
            </button>
          </form>

          {/* Toggle buttons */}
          <div className="mt-6 flex flex-col gap-3 text-center text-xs">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-slate-400 hover:text-slate-200"
            >
              {isSignUp 
                ? (language === "id" ? "Sudah punya akun? Masuk" : "Already registered? Sign In")
                : (language === "id" ? "Belum punya akun? Daftar" : "First time? Set up profile")}
            </button>

            <div className="flex items-center gap-2 text-slate-600 py-1">
              <span className="flex-1 h-px bg-slate-800" />
              <span className="text-[10px] uppercase font-bold">{language === "id" ? "Alternatif Sandbox" : "Sandbox"}</span>
              <span className="flex-1 h-px bg-slate-800" />
            </div>

            <button
              onClick={() => {
                setIsDemoMode(true);
                loadLocalStorageData();
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 border border-slate-800 py-2.5 text-xs font-bold text-emerald-400 hover:bg-slate-900 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>{language === "id" ? "Quick Demo Mode (Tanpa Login)" : "Launch Quick Demo Sandbox"}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Set auth form helper
  const setFormNameState = (val: string) => {
    setAuthName(val);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 font-sans text-white overflow-hidden">
      {/* Offline Alert Bar */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 z-50 flex h-8 items-center justify-center bg-red-500/90 gap-2 text-xs font-bold text-white shadow-md backdrop-blur-md">
          <WifiOff className="h-4 w-4" />
          <span>{language === "id" ? "Mode Luring Aktif: Data disimpan di penyimpanan lokal." : "Offline Mode: Changes saved securely to device."}</span>
        </div>
      )}

      {/* PC Left Sidebar Navigation */}
      <aside className="hidden h-full w-64 shrink-0 border-r border-slate-800 bg-slate-950 lg:flex lg:flex-col lg:justify-between p-4">
        <div className="flex flex-col gap-6">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-blue-600 font-black text-lg text-white shadow-md">
              P
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight">Pandora Finance</span>
              <p className="text-[9px] uppercase font-bold tracking-widest text-emerald-400 mt-0.5">Fintech Premium</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const IconComp = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold tracking-wide transition ${
                    activeTab === link.id
                      ? "bg-slate-900 text-emerald-400 border border-slate-800"
                      : "text-slate-400 hover:bg-slate-900/40 hover:text-slate-200"
                  }`}
                >
                  <IconComp className="h-4 w-4 shrink-0" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Account Quick Logout / Access Trigger */}
        <div className="border-t border-slate-900 pt-3 flex flex-col gap-2">
          {isDemoMode ? (
            <button
              onClick={() => setIsDemoMode(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 py-2.5 text-xs font-bold text-white shadow"
            >
              <span>{language === "id" ? "Login Akun / Cloud Sync" : "Login Cloud Sync"}</span>
            </button>
          ) : (
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900/60 border border-slate-900">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Cloud Connected</p>
                <p className="text-[11px] font-semibold text-slate-300 truncate mt-0.5">{user?.displayName || "Profile"}</p>
              </div>
              <button
                onClick={handleLogout}
                className="text-[9px] font-bold text-red-400 hover:underline"
              >
                {language === "id" ? "Keluar" : "Log Out"}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Slide Navigation */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            {/* Backdrop click dismiss */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Sidebar shelf */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 20 }}
              className="relative flex h-full w-72 flex-col justify-between bg-slate-950 p-6 border-r border-slate-800"
            >
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-blue-600 font-extrabold text-white">P</div>
                    <span className="font-bold text-sm">Pandora Finance</span>
                  </div>
                  <button
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className="rounded-lg text-slate-500 hover:bg-slate-900 p-1"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5">
                  {navLinks.map((link) => {
                    const IconComp = link.icon;
                    return (
                      <button
                        key={link.id}
                        onClick={() => {
                          setActiveTab(link.id);
                          setIsMobileSidebarOpen(false);
                        }}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                          activeTab === link.id
                            ? "bg-slate-900 text-emerald-400 border border-slate-800"
                            : "text-slate-400 hover:bg-slate-900/40"
                        }`}
                      >
                        <IconComp className="h-4 w-4 shrink-0" />
                        <span>{link.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-slate-900 pt-3 flex flex-col gap-2">
                {isDemoMode ? (
                  <button
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      setIsDemoMode(false);
                    }}
                    className="flex w-full items-center justify-center py-2.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-blue-600 rounded-xl"
                  >
                    <span>{language === "id" ? "Login Cloud Sync" : "Login Cloud Sync"}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center justify-center py-2.5 text-xs font-bold text-red-400 bg-red-500/10 rounded-xl border border-red-500/20"
                  >
                    <span>{language === "id" ? "Keluar Akun" : "Log Out"}</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Right Content Column */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Universal Header */}
        <Header
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          language={language}
          setLanguage={(lang) => {
            setLanguage(lang);
            PandoraService.setLanguage(lang);
          }}
          currency={currency}
          setCurrency={(curr) => {
            setCurrency(curr);
            PandoraService.setCurrency(curr);
          }}
          user={user ? { displayName: user.displayName, email: user.email } : null}
          onLogout={handleLogout}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Content body wrapper */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "dashboard" && (
                <div className="flex flex-col gap-6">
                  {/* Banner quick summary */}
                  <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/20 to-slate-950 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between backdrop-blur-md">
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        {language === "id" ? "Selamat Datang di Pandora Finance" : "Welcome to Pandora Finance"}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        {language === "id" 
                          ? "Kecerdasan asisten finansial kami melacak semua aset Anda dengan presisi tinggi."
                          : "Our mathematical framework and persistent assets log secure your financial future."}
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end">
                      <span className="text-[10px] uppercase font-bold text-slate-500">{language === "id" ? "Total Saldo Bersih" : "Net Balance Capital"}</span>
                      <p className="text-xl font-extrabold text-emerald-400 mt-1">{formatCurr(totalBalance)}</p>
                    </div>
                  </div>

                  {/* Dashboard Cards Grid */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    {/* Income */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>{language === "id" ? "Total Pemasukan" : "Total Revenues"}</span>
                        <span className="rounded-full bg-emerald-500/10 p-1 text-emerald-400">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="text-lg font-bold text-white mt-2">{formatCurr(totalInflow)}</p>
                    </div>

                    {/* Expenses */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>{language === "id" ? "Total Pengeluaran" : "Total Outflow"}</span>
                        <span className="rounded-full bg-red-500/10 p-1 text-red-400">
                          <ArrowDownRight className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="text-lg font-bold text-white mt-2">{formatCurr(totalOutflow)}</p>
                    </div>

                    {/* Sisa Uang / Remaining ratio */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>{language === "id" ? "Rasio Menabung" : "Liquidity Margin"}</span>
                        <span className="rounded-full bg-blue-500/10 p-1 text-blue-400">
                          <Activity className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="text-lg font-bold text-white mt-2">
                        {totalInflow > 0 ? ((totalBalance / totalInflow) * 100).toFixed(1) : "0.0"}%
                      </p>
                    </div>
                  </div>

                  {/* Split visual lists */}
                  <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left: Quick Recent Ledger Table */}
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/20 p-5 lg:col-span-8">
                      <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-4">
                        <span className="text-xs font-bold uppercase text-slate-400">{language === "id" ? "Daftar Transaksi Terbaru" : "Recent Ledger Activity"}</span>
                        <button
                          onClick={() => setActiveTab("transactions")}
                          className="text-[10px] text-emerald-400 hover:underline font-semibold"
                        >
                          {language === "id" ? "Lihat Semua" : "View All"}
                        </button>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {transactions.slice(0, 5).length === 0 ? (
                          <p className="text-center text-xs text-slate-500 py-8">
                            {language === "id" ? "Belum ada transaksi terekam." : "No recent activity."}
                          </p>
                        ) : (
                          transactions.slice(0, 5).map((tx) => (
                            <div
                              key={tx.id}
                              className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-950/40 p-3"
                            >
                              <div>
                                <p className="text-xs font-bold text-slate-200">{tx.category}</p>
                                <p className="text-[9px] text-slate-500 mt-0.5">{tx.notes || "-"}</p>
                              </div>
                              <div className="text-right">
                                <p className={`text-xs font-extrabold ${tx.type === "income" ? "text-emerald-400" : "text-slate-300"}`}>
                                  {tx.type === "income" ? "+" : "-"}{formatCurr(tx.amount)}
                                </p>
                                <span className="text-[8px] text-slate-500">{tx.date}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Right: Quick Budget progress */}
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/20 p-5 lg:col-span-4 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-4">
                          <span className="text-xs font-bold uppercase text-slate-400">{language === "id" ? "Progres Anggaran" : "Budgets Overview"}</span>
                          <button
                            onClick={() => setActiveTab("budgets")}
                            className="text-[10px] text-emerald-400 hover:underline font-semibold"
                          >
                            {language === "id" ? "Atur Anggaran" : "Configure"}
                          </button>
                        </div>

                        <div className="flex flex-col gap-3">
                          {budgets.slice(0, 3).length === 0 ? (
                            <p className="text-center text-xs text-slate-500 py-8">
                              {language === "id" ? "Tidak ada kuota anggaran diatur." : "No budgets set."}
                            </p>
                          ) : (
                            budgets.slice(0, 3).map((bg) => {
                              const spent = transactions
                                .filter(t => t.type === "expense" && t.category === bg.category && t.date.startsWith("2026-07"))
                                .reduce((sum, t) => sum + t.amount, 0);
                              const percent = bg.amount > 0 ? (spent / bg.amount) * 100 : 0;
                              return (
                                <div key={bg.id} className="flex flex-col gap-1.5 text-xs">
                                  <div className="flex justify-between font-medium">
                                    <span className="text-slate-400 truncate max-w-[120px]">{bg.category.split(" / ")[0]}</span>
                                    <span className="text-slate-200 font-bold">{percent.toFixed(0)}%</span>
                                  </div>
                                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${percent >= 100 ? 'bg-red-500' : 'bg-emerald-500'}`}
                                      style={{ width: `${Math.min(100, percent)}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* AI Assistant Quick Trigger CTA */}
                      <div className="mt-6 rounded-xl bg-gradient-to-tr from-emerald-950/20 to-blue-950/20 p-4 border border-emerald-500/10 text-center flex flex-col gap-2">
                        <Sparkles className="h-5 w-5 text-yellow-400 mx-auto animate-pulse" />
                        <p className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">{language === "id" ? "Kecerdasan Buatan Pandora" : "Pandora Intelligence"}</p>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          {language === "id" ? "Buka laporan analitis otomatis dari asisten AI secara real-time." : "Unlock persistent financial recommendations from Gemini."}
                        </p>
                        <button
                          onClick={() => setActiveTab("ai")}
                          className="mt-1.5 rounded-lg bg-emerald-500 py-1.5 text-[10px] font-bold text-slate-950 hover:bg-emerald-400 transition"
                        >
                          {language === "id" ? "Tanya Pandora AI" : "Ask Pandora AI"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "transactions" && (
                <TransactionsView
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  onEditTransaction={handleEditTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "budgets" && (
                <BudgetView
                  budgets={budgets}
                  transactions={transactions}
                  onAddBudget={handleAddBudget}
                  onEditBudget={handleEditBudget}
                  onDeleteBudget={handleDeleteBudget}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "savings" && (
                <SavingsView
                  savings={savings}
                  onAddSaving={handleAddSaving}
                  onEditSaving={handleEditSaving}
                  onDeleteSaving={handleDeleteSaving}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "calendar" && (
                <CalendarView
                  bills={bills}
                  onAddBill={handleAddBill}
                  onEditBill={handleEditBill}
                  onDeleteBill={handleDeleteBill}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "analytics" && (
                <AnalyticsView
                  transactions={transactions}
                  budgets={budgets}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "calculators" && (
                <Calculators
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "ai" && (
                <AIAssistantView
                  transactions={transactions}
                  budgets={budgets}
                  savings={savings}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "reports" && (
                <ReportsView
                  transactions={transactions}
                  budgets={budgets}
                  savings={savings}
                  bills={bills}
                  onImportAllData={handleImportAllData}
                  language={language}
                  currency={currency}
                />
              )}

              {activeTab === "settings" && (
                <SettingsView
                  displayName={user ? user.displayName : "Demo Sandbox User"}
                  onUpdateProfile={async (name) => {
                    if (user) {
                      await updateProfile(auth.currentUser!, { displayName: name });
                      // Update settings doc
                      await setDoc(doc(db, "users", user.uid), { displayName: name }, { merge: true });
                    }
                  }}
                  language={language}
                  setLanguage={(lang) => {
                    setLanguage(lang);
                    PandoraService.setLanguage(lang);
                  }}
                  currency={currency}
                  setCurrency={(curr) => {
                    setCurrency(curr);
                    PandoraService.setCurrency(curr);
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
