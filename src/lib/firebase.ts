import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { Transaction, Budget, SavingGoal, Bill, PandoraNotification, UserProfile } from "../types";

// Firebase Config from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyDpLu59itArbw35IAlMTfV8B7rI4WJkaNc",
  authDomain: "gen-lang-client-0023638491.firebaseapp.com",
  projectId: "gen-lang-client-0023638491",
  storageBucket: "gen-lang-client-0023638491.firebasestorage.app",
  messagingSenderId: "461279695996",
  appId: "1:461279695996:web:050aef12cfc3c33332e5f9"
};

// Initialize App safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Initialize Firestore with custom databaseId
export const db = getFirestore(app, "ai-studio-b0b68fe0-1676-416f-b7b6-904b83d18cfc");


// ----------------- LOCAL STORAGE & PRE-POPULATED DATA -----------------

const STORAGE_KEYS = {
  TRANSACTIONS: "pandora_transactions",
  BUDGETS: "pandora_budgets",
  SAVINGS: "pandora_savings",
  BILLS: "pandora_bills",
  NOTIFICATIONS: "pandora_notifications",
  PROFILE: "pandora_profile",
  LANGUAGE: "pandora_language",
  CURRENCY: "pandora_currency",
  THEME: "pandora_theme"
};

// Realistic mock data for Indonesian / Global experience
const DEFAULT_TRANSACTIONS = (): Transaction[] => [
  {
    id: "tx-1",
    userId: "demo-user",
    type: "income",
    amount: 15000000,
    category: "Gaji / Salary",
    date: "2026-07-01",
    notes: "Gaji Bulanan Utama",
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-2",
    userId: "demo-user",
    type: "expense",
    amount: 1200000,
    category: "Belanja / Shopping",
    date: "2026-07-02",
    notes: "Belanja Bulanan Supermarket",
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-3",
    userId: "demo-user",
    type: "expense",
    amount: 450000,
    category: "Makanan / Food",
    date: "2026-07-03",
    notes: "Makan Malam Bersama Keluarga",
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-4",
    userId: "demo-user",
    type: "expense",
    amount: 250000,
    category: "Transportasi / Transport",
    date: "2026-07-04",
    notes: "Isi bensin & Grab/Gojek",
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-5",
    userId: "demo-user",
    type: "income",
    amount: 2500000,
    category: "Investasi / Investment",
    date: "2026-07-05",
    notes: "Dividen Saham bulanan",
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-6",
    userId: "demo-user",
    type: "expense",
    amount: 850000,
    category: "Tagihan / Utility",
    date: "2026-07-06",
    notes: "Tagihan Listrik & WiFi",
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-7",
    userId: "demo-user",
    type: "expense",
    amount: 300000,
    category: "Hiburan / Entertainment",
    date: "2026-07-07",
    notes: "Tiket Bioskop & Kopi",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_BUDGETS = (): Budget[] => [
  {
    id: "bg-1",
    userId: "demo-user",
    category: "Makanan / Food",
    amount: 3000000,
    month: "2026-07",
    createdAt: new Date().toISOString()
  },
  {
    id: "bg-2",
    userId: "demo-user",
    category: "Belanja / Shopping",
    amount: 2000000,
    month: "2026-07",
    createdAt: new Date().toISOString()
  },
  {
    id: "bg-3",
    userId: "demo-user",
    category: "Transportasi / Transport",
    amount: 1000000,
    month: "2026-07",
    createdAt: new Date().toISOString()
  },
  {
    id: "bg-4",
    userId: "demo-user",
    category: "Hiburan / Entertainment",
    amount: 1500000,
    month: "2026-07",
    createdAt: new Date().toISOString()
  },
  {
    id: "bg-5",
    userId: "demo-user",
    category: "Tagihan / Utility",
    amount: 1500000,
    month: "2026-07",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_SAVINGS = (): SavingGoal[] => [
  {
    id: "sv-1",
    userId: "demo-user",
    title: "Dana Darurat / Emergency Fund",
    targetAmount: 30000000,
    currentAmount: 18000000,
    deadline: "2026-12-31",
    createdAt: new Date().toISOString()
  },
  {
    id: "sv-2",
    userId: "demo-user",
    title: "Liburan ke Jepang / Japan Trip",
    targetAmount: 25000000,
    currentAmount: 12500000,
    deadline: "2027-04-30",
    createdAt: new Date().toISOString()
  },
  {
    id: "sv-3",
    userId: "demo-user",
    title: "Ganti Laptop Baru / New Laptop",
    targetAmount: 15000000,
    currentAmount: 9000000,
    deadline: "2026-09-15",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_BILLS = (): Bill[] => [
  {
    id: "bl-1",
    userId: "demo-user",
    title: "Bayar Tagihan WiFi",
    amount: 450000,
    dueDate: "2026-07-10",
    frequency: "monthly",
    status: "unpaid",
    createdAt: new Date().toISOString()
  },
  {
    id: "bl-2",
    userId: "demo-user",
    title: "Premi Asuransi Kesehatan",
    amount: 750000,
    dueDate: "2026-07-15",
    frequency: "monthly",
    status: "unpaid",
    createdAt: new Date().toISOString()
  },
  {
    id: "bl-3",
    userId: "demo-user",
    title: "Bayar Cicilan Motor",
    amount: 1200000,
    dueDate: "2026-07-20",
    frequency: "monthly",
    status: "paid",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_NOTIFICATIONS = (): PandoraNotification[] => [
  {
    id: "nt-1",
    userId: "demo-user",
    title: "Sistem Siap!",
    message: "Selamat datang di Pandora Finance! Sistem pengelola keuangan premium Anda telah aktif.",
    type: "info",
    read: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "nt-2",
    userId: "demo-user",
    title: "Pengingat Tagihan",
    message: "Tagihan WiFi sebesar Rp450.000 jatuh tempo dalam 2 hari lagi.",
    type: "warning",
    read: false,
    createdAt: new Date().toISOString()
  }
];

// Helper to check if localStorage is empty and populate default
export function initLocalData() {
  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BUDGETS)) {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(DEFAULT_BUDGETS()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SAVINGS)) {
    localStorage.setItem(STORAGE_KEYS.SAVINGS, JSON.stringify(DEFAULT_SAVINGS()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BILLS)) {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(DEFAULT_BILLS()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(DEFAULT_NOTIFICATIONS()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LANGUAGE)) {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, "id");
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENCY)) {
    localStorage.setItem(STORAGE_KEYS.CURRENCY, "IDR");
  }
}

// ----------------- SERVICE LAYER -----------------

export const PandoraService = {
  // Get all data
  getTransactions(): Transaction[] {
    initLocalData();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || "[]");
  },

  getBudgets(): Budget[] {
    initLocalData();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.BUDGETS) || "[]");
  },

  getSavings(): SavingGoal[] {
    initLocalData();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVINGS) || "[]");
  },

  getBills(): Bill[] {
    initLocalData();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.BILLS) || "[]");
  },

  getNotifications(): PandoraNotification[] {
    initLocalData();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || "[]");
  },

  // Save changes
  saveTransactions(data: Transaction[]) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data));
  },

  saveBudgets(data: Budget[]) {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(data));
  },

  saveSavings(data: SavingGoal[]) {
    localStorage.setItem(STORAGE_KEYS.SAVINGS, JSON.stringify(data));
  },

  saveBills(data: Bill[]) {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(data));
  },

  saveNotifications(data: PandoraNotification[]) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(data));
  },

  // Language & Currency Preferences
  getLanguage(): string {
    return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || "id";
  },

  setLanguage(lang: string) {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  },

  getCurrency(): string {
    return localStorage.getItem(STORAGE_KEYS.CURRENCY) || "IDR";
  },

  setCurrency(curr: string) {
    localStorage.setItem(STORAGE_KEYS.CURRENCY, curr);
  }
};
