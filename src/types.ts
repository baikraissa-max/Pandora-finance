export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  currency: string; // "IDR" | "USD" | "EUR"
  language: string; // "id" | "en"
  theme: "light" | "dark";
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  notes: string;
  receiptUrl?: string; // base64 receipt/photo or mock url
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  amount: number;
  month: string; // YYYY-MM
  createdAt: string;
}

export interface SavingGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  createdAt: string;
}

export interface Bill {
  id: string;
  userId: string;
  title: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  frequency: "once" | "monthly";
  status: "paid" | "unpaid";
  createdAt: string;
}

export interface PandoraNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success";
  read: boolean;
  createdAt: string;
}

export interface AIAnalysisResult {
  summary: string;
  budgetAlerts: string[];
  savingsTips: string[];
  generalRecommendations: string[];
}
