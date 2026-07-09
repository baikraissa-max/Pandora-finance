import React, { useState } from "react";
import { Bell, User, Globe, DollarSign, LogOut, Check, Menu } from "lucide-react";
import { PandoraNotification } from "../types";

interface HeaderProps {
  notifications: PandoraNotification[];
  onMarkNotificationRead: (id: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  currency: string;
  setCurrency: (curr: string) => void;
  user: any;
  onLogout: () => void;
  onOpenMobileSidebar?: () => void;
}

export default function Header({
  notifications,
  onMarkNotificationRead,
  language,
  setLanguage,
  currency,
  setCurrency,
  user,
  onLogout,
  onOpenMobileSidebar
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleToggleLanguage = () => {
    const nextLang = language === "id" ? "en" : "id";
    setLanguage(nextLang);
  };

  const handleToggleCurrency = () => {
    const nextCurr = currency === "IDR" ? "USD" : currency === "USD" ? "EUR" : "IDR";
    setCurrency(nextCurr);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur-md">
      {/* Left section: Logo & Mobile Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-blue-600 font-bold text-white shadow-lg shadow-emerald-500/20">
            P
          </div>
          <span className="hidden bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:block">
            Pandora<span className="text-emerald-400 font-medium">Finance</span>
          </span>
        </div>
      </div>

      {/* Right actions: Lang, Curr, Notif, User */}
      <div className="flex items-center gap-3">
        {/* Currency Switcher */}
        <button
          onClick={handleToggleCurrency}
          title="Switch Currency"
          className="flex h-10 items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
        >
          <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
          <span>{currency}</span>
        </button>

        {/* Language Switcher */}
        <button
          onClick={handleToggleLanguage}
          title="Switch Language"
          className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
        >
          <Globe className="h-3.5 w-3.5 text-blue-400" />
          <span className="uppercase">{language}</span>
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 transition"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-slate-950">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-slate-900 p-2 shadow-2xl shadow-slate-950/80 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
                <span className="text-xs font-semibold text-slate-300">
                  {language === "id" ? "Notifikasi" : "Notifications"}
                </span>
                {unreadCount > 0 && (
                  <span className="rounded bg-red-500/10 px-1.5 py-0.5 text-[10px] font-medium text-red-400">
                    {unreadCount} {language === "id" ? "Baru" : "New"}
                  </span>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto py-1">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-500">
                    {language === "id" ? "Tidak ada notifikasi" : "No notifications"}
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        onMarkNotificationRead(notif.id);
                      }}
                      className={`flex flex-col gap-1 rounded-lg p-2.5 transition hover:bg-slate-800 cursor-pointer ${
                        notif.read ? "opacity-60" : "bg-slate-800/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-xs font-semibold ${
                          notif.type === "warning" ? "text-amber-400" : 
                          notif.type === "success" ? "text-emerald-400" : "text-blue-400"
                        }`}>
                          {notif.title}
                        </span>
                        {!notif.read && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-normal">{notif.message}</p>
                      <span className="text-[9px] text-slate-500">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex h-10 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 transition"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-tr from-blue-600 to-indigo-600 text-xs font-bold text-white">
              {user?.displayName ? user.displayName[0].toUpperCase() : "U"}
            </div>
            <span className="hidden text-xs font-medium max-w-[80px] truncate sm:block">
              {user?.displayName || "Demo User"}
            </span>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-800 bg-slate-900 p-1 shadow-2xl shadow-slate-950/80 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {user?.displayName || "Demo User"}
                </p>
                <p className="text-[10px] text-slate-500 truncate">
                  {user?.email || "demo@pandorafinance.com"}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{language === "id" ? "Keluar Akun" : "Log Out"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
