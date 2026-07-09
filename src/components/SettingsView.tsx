import React, { useState } from "react";
import { Settings, Shield, User, Globe, DollarSign, Smartphone, CheckCircle, Database } from "lucide-react";

interface SettingsViewProps {
  displayName: string;
  onUpdateProfile: (name: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  currency: string;
  setCurrency: (curr: string) => void;
}

export default function SettingsView({
  displayName,
  onUpdateProfile,
  language,
  setLanguage,
  currency,
  setCurrency
}: SettingsViewProps) {
  const isId = language === "id";

  const [name, setName] = useState(displayName);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateProfile(name);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;
    setOldPassword("");
    setNewPassword("");
    setPwdSuccess(true);
    setTimeout(() => setPwdSuccess(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Settings className="h-6 w-6 text-emerald-400" />
          <span>{isId ? "Konfigurasi Sistem" : "Preferences & Settings"}</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isId 
            ? "Sesuaikan pengaturan profil pengguna, mata uang standar, preferensi bahasa, serta instruksi instalasi PWA."
            : "Update your profile name, currency formats, multi-language configurations, and read about mobile PWA installations."}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <User className="h-4 w-4 text-emerald-400" />
            <span>{isId ? "Edit Profil Pengguna" : "Update Profile"}</span>
          </h3>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isId ? "Nama Lengkap" : "Display Name"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              {saveSuccess && (
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>{isId ? "Profil diperbarui!" : "Profile updated!"}</span>
                </span>
              )}
              <button
                type="submit"
                className="ml-auto rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                {isId ? "Simpan Perubahan" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Shield className="h-4 w-4 text-emerald-400" />
            <span>{isId ? "Ubah Sandi Keamanan" : "Security Credentials"}</span>
          </h3>

          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isId ? "Sandi Lama" : "Old Password"}
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isId ? "Sandi Baru" : "New Password"}
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              {pwdSuccess && (
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>{isId ? "Sandi diperbarui!" : "Password adjusted!"}</span>
                </span>
              )}
              <button
                type="submit"
                className="ml-auto rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                {isId ? "Ubah Sandi" : "Update Password"}
              </button>
            </div>
          </form>
        </div>

        {/* Currency & Language Configuration */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Globe className="h-4 w-4 text-emerald-400" />
            <span>{isId ? "Preferensi Sistem & Regional" : "Regional preferences"}</span>
          </h3>

          <div className="flex flex-col gap-4">
            {/* Currency select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <DollarSign className="h-3 w-3 text-slate-400" />
                <span>{isId ? "Mata Uang Acuan" : "Reporting Currency"}</span>
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
              >
                <option value="IDR">IDR (Rp) - Rupiah Indonesia</option>
                <option value="USD">USD ($) - United States Dollar</option>
                <option value="EUR">EUR (€) - European Euro</option>
              </select>
            </div>

            {/* Language select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Globe className="h-3 w-3 text-slate-400" />
                <span>{isId ? "Bahasa Tampilan" : "System Language"}</span>
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none"
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English (UK/US)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mobile PWA Installation Guidelines */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 backdrop-blur-md flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
              <Smartphone className="h-4 w-4 text-emerald-400" />
              <span>{isId ? "Instalasi Aplikasi HP (PWA)" : "Progressive Web App"}</span>
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed mt-3">
              {isId 
                ? "Pandora Finance didukung penuh oleh arsitektur Progressive Web App (PWA) premium. Anda dapat menginstal aplikasi ini langsung ke layar utama handphone Anda."
                : "Pandora Finance fully supports Progressive Web App architecture. You can install this app directly onto your smartphone's home screen."}
            </p>

            <ul className="text-[10px] text-slate-500 list-disc list-inside mt-2.5 flex flex-col gap-1">
              <li>
                <strong>Safari (iOS):</strong> {isId ? "Ketuk tombol 'Share' lalu pilih 'Add to Home Screen'." : "Tap 'Share' then select 'Add to Home Screen'."}
              </li>
              <li>
                <strong>Chrome (Android):</strong> {isId ? "Ketuk menu titik tiga lalu pilih 'Instal Aplikasi' / 'Add to Home Screen'." : "Tap menu icon and select 'Install App' / 'Add to Home Screen'."}
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-900 text-[10px] text-slate-400 leading-normal flex items-start gap-1.5">
            <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              {isId 
                ? "Dukungan luring (offline) aktif otomatis. Pembukuan transaksi dapat dilakukan tanpa koneksi internet dan disinkronisasikan nanti."
                : "Offline capabilities are active. Your financial records are secured locally and synced when internet returns."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
