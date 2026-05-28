import React, { useState } from "react";
import { LogIn, UserPlus, Key, Eye, EyeOff, Sparkles, Server, ShieldCheck, CheckCircle, AlertTriangle } from "lucide-react";
import { User, Role } from "../types";
import { apiService } from "../services/api";

interface AuthScreenProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
  onRegisterSuccess: (newUser: User) => void;
}

export default function AuthScreen({
  users,
  onLoginSuccess,
  onRegisterSuccess
}: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Form states
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<Role>("petugas_kandang");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!username.trim() || !password.trim()) {
      setError("Username dan password wajib diisi.");
      setLoading(false);
      return;
    }

    try {
      const data = await apiService.auth.login(username.trim().toLowerCase(), password.trim());
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || "Gagal masuk. Periksa username dan sandi.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!username.trim() || !fullName.trim() || !password.trim()) {
      setError("Semua kolom registrasi wajib diisi.");
      setLoading(false);
      return;
    }

    try {
      const newUser = await apiService.auth.register({
        username: username.trim().toLowerCase(),
        fullName: fullName.trim(),
        role: role,
        password: password.trim()
      });
      
      onRegisterSuccess(newUser);
      setSuccess("Registrasi berhasil! Silakan masuk dengan kata sandi baru.");
      setUsername(newUser.username);
      setPassword("");
      setIsLogin(true);
    } catch (err: any) {
      setError(err.message || "Gagal registrasi.");
    } finally {
      setLoading(false);
    }
  };

  const triggerQuickLogin = async (roleName: Role) => {
    setError("");
    setLoading(true);
    const demoUser = users.find((u) => u.role === roleName);
    if (!demoUser) {
      setError("Demo user tidak ditemukan");
      setLoading(false);
      return;
    }

    const defaultPasswords: Record<string, string> = {
      admin: "admin123",
      kandang: "kandang123",
      gudang: "gudang123",
      dokter: "dokter123",
      owner: "owner123"
    };

    const pass = defaultPasswords[demoUser.username] || `${demoUser.username}123`;

    try {
      const data = await apiService.auth.login(demoUser.username, pass);
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(`Gagal quick login: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getRoleLabel = (r: Role) => {
    switch (r) {
      case "admin": return "Administrator";
      case "petugas_kandang": return "Petugas Kandang";
      case "petugas_gudang": return "Petugas Gudang";
      case "dokter_hewan": return "Dokter Hewan / Vet";
      case "owner": return "Pemilik / Owner";
    }
  };

  const getRoleBadgeColor = (r: Role) => {
    switch (r) {
      case "admin": return "bg-red-50 text-red-700 border-red-100";
      case "petugas_kandang": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "petugas_gudang": return "bg-blue-50 text-blue-700 border-blue-100";
      case "dokter_hewan": return "bg-purple-50 text-purple-700 border-purple-100";
      case "owner": return "bg-amber-50 text-amber-700 border-amber-100";
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Panel: App Identity & Concepts Intro */}
        <div className="lg:col-span-5 bg-emerald-950 text-white rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden shadow-xl border border-emerald-900">
          {/* Decorative background circle */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-800 rounded-full blur-3xl opacity-20 -mr-20 -mt-20"></div>
          
          <div>
            <div className="flex items-center gap-2 mb-8">
              <div className="p-2.5 bg-emerald-500 rounded-2xl shadow-md">
                <Server className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight font-sans">FarmConnect</span>
            </div>

            <div className="space-y-6">
              <span className="p-1 px-3 bg-emerald-900 text-emerald-300 text-[10px] font-semibold rounded-full uppercase tracking-wider border border-emerald-800">
                Sistem Terdistribusi Aktif
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight font-sans leading-tight">
                Kelola Peternakan Terpusat, Handal, Realtime.
              </h1>
              <p className="text-emerald-200 text-sm leading-relaxed">
                FarmConnect menyinkronkan data peternakan secara desentralisasi di seluruh cabang. Atasi database offline secara elegan tanpa kehilangan data mutasi harian.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-emerald-900/60 space-y-4">
            <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-widest">Fitur Terdistribusi</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="p-1 rounded bg-emerald-900 text-emerald-400 mt-0.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h5 className="text-xs font-semibold text-white">Consensus State Syncing</h5>
                  <p className="text-[11px] text-emerald-200">Replikasi data di Jawa, Sumatera, dan Sulawesi secara paralel.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="p-1 rounded bg-emerald-900 text-emerald-400 mt-0.5">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h5 className="text-xs font-semibold text-white">Keamanan Role-Based</h5>
                  <p className="text-[11px] text-emerald-200">Hak akses ketat disesuaikan dengan jenis tugas operasional di lapangan.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Auth Forms & Developer Simulator Switcher */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {/* Main Auth Form Container */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm flex-1 flex flex-col justify-center">
            
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-gray-950 font-sans tracking-tight">
                {isLogin ? "Selamat Datang" : "Daftar Akun Baru"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {isLogin 
                  ? "Masuk ke platform FarmConnect untuk memantau ternak."
                  : "Buat akun baru sesuai fungsionalitas tim di peternakan."}
              </p>
            </div>

            {/* Error & Success States */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
              {!isLogin && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Nama Lengkap</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Hermawan S."
                      className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 uppercase font-medium focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 placeholder-gray-400 font-sans transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Role Kategori</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans transition-all"
                    >
                      <option value="petugas_kandang">Petugas Kandang</option>
                      <option value="petugas_gudang">Petugas Gudang</option>
                      <option value="dokter_hewan">Dokter Hewan</option>
                      <option value="owner">Owner / Pemilik</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: kandang / gudang / dokter"
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 placeholder-gray-400 font-sans transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Password Keamanan</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan sandi..."
                    className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 placeholder-gray-400 font-sans pr-12 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-[50%] -translate-y-[50%] text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-md flex items-center justify-center gap-2 text-sm transition-all active:scale-98 cursor-pointer mt-2"
              >
                {isLogin ? (
                  <>
                    <LogIn className="h-4 w-4" /> Masuk ke Dashboard
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" /> Daftarkan Akun Baru
                  </>
                )}
              </button>
            </form>

            {/* Toggle Action */}
            <div className="mt-5 text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setSuccess("");
                }}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline cursor-pointer"
              >
                {isLogin ? "Belum punya akun? Registrasi di sini" : "Sudah punya akun? Masuk di sini"}
              </button>
            </div>
          </div>

          {/* Bottom Quick-Login Demo Simulator (Extremely good for presentation) */}
          <div className="bg-slate-50 border border-slate-100/70 rounded-3xl p-5 md:p-6 shadow-xs">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-orange-500" />
              Quick-Demo Simulator Akses Role
            </h3>
            <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
              Pilih salah satu role pra-konfigurasi di bawah ini untuk mensimulasikan otorisasi spesifik dan melihat filter data yang sesuai secara instan.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {users.map((demoU) => (
                <button
                  key={demoU.id}
                  onClick={() => triggerQuickLogin(demoU.role)}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all hover:bg-white hover:shadow-xs active:scale-95 cursor-pointer ${getRoleBadgeColor(demoU.role)}`}
                >
                  <Key className="h-3.5 w-3.5 mb-1 opacity-70" />
                  <span className="text-[10px] font-bold block leading-tight">{getRoleLabel(demoU.role)}</span>
                  <span className="text-[8px] font-mono opacity-50 block mt-0.5">@{demoU.username}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

