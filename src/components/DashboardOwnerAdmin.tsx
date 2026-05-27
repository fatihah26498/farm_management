import React, { useState } from "react";
import { Users, UserX, UserCheck, Shield, ChevronRight, Check, Sparkles, Milk, TrendingUp, HelpCircle, UserPlus, Database, AlertCircle } from "lucide-react";
import { User, Role, Ternak, Kandang, ProduksiTernak, BarangGudang } from "../types";

interface DashboardOwnerAdminProps {
  currentUser: User;
  users: User[];
  onAddUser: (u: User) => void;
  onUpdateUser: (u: User) => void;
  onDeleteUser: (id: string) => void;
  
  ternakList: Ternak[];
  kandangList: Kandang[];
  produksiList: ProduksiTernak[];
  barangList: BarangGudang[];
}

export default function DashboardOwnerAdmin({
  currentUser,
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  ternakList,
  kandangList,
  produksiList,
  barangList
}: DashboardOwnerAdminProps) {
  const [activeTab, setActiveTab] = useState<"laporan" | "pengguna" | "inventaris">("laporan");
  
  // States for user creation
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    username: "",
    fullName: "",
    role: "petugas_kandang" as Role
  });

  // Calculate aggregation statistics
  const totalLivestockTail = ternakList.reduce((acc, cr) => acc + cr.jumlah, 0);
  const totalBarnCapacity = kandangList.reduce((acc, cr) => acc + cr.kapasitasMax, 0);
  const averageOccupancyPercent = ((totalLivestockTail / totalBarnCapacity) * 100).toFixed(1);
  const sickLivestockCount = ternakList.filter(t => t.kondisi === "Sakit" || t.kondisi === "Karantina").reduce((acc, cr) => acc + cr.jumlah, 0);

  // Filter 3 days production of Sapi A
  const milkProductionData = produksiList
    .filter((p) => p.tipe === "Susu")
    .slice(-4); // last few inputs

  const eggProductionData = produksiList
    .filter((p) => p.tipe === "Telur")
    .slice(-4);

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.username.trim() || !newUserData.fullName.trim()) {
      alert("Lengkapi semua isian pengguna baru.");
      return;
    }

    if (users.some(u => u.username === newUserData.username.trim().toLowerCase())) {
      alert("Username sudah digunakan.");
      return;
    }

    const newUser: User = {
      id: `U-${Math.floor(Math.random() * 900) + 100}`,
      username: newUserData.username.trim().toLowerCase(),
      fullName: newUserData.fullName.trim(),
      role: newUserData.role,
      nodeId: ["node-java-01", "node-sumatra-02", "node-sulawesi-03"][Math.floor(Math.random() * 3)]
    };

    onAddUser(newUser);
    setShowAddUserModal(false);
    setNewUserData({ username: "", fullName: "", role: "petugas_kandang" });
  };

  const getRoleLabel = (r: Role) => {
    switch (r) {
      case "admin": return "Administrator";
      case "petugas_kandang": return "Petugas Kandang";
      case "petugas_gudang": return "Petugas Gudang";
      case "dokter_hewan": return "Veterinary Doctor";
      case "owner": return "Business Owner";
    }
  };

  const getRoleBadgeStyle = (r: Role) => {
    switch (r) {
      case "admin": return "bg-rose-50 border-rose-100 text-rose-700";
      case "petugas_kandang": return "bg-emerald-50 border-emerald-100 text-emerald-700";
      case "petugas_gudang": return "bg-blue-50 border-blue-100 text-blue-700";
      case "dokter_hewan": return "bg-indigo-50 border-indigo-100 text-indigo-700";
      case "owner": return "bg-amber-50 border-amber-100 text-amber-700";
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner identity */}
      <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <span className="text-[9px] font-bold px-2.5 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-full tracking-wider uppercase">
            {currentUser.role === "admin" ? "Sistem Otoritas Admin" : "Sistem Riwayat Eksekutif"}
          </span>
          <h2 className="text-xl md:text-2xl font-black font-sans tracking-tight mt-1.5 flex items-center gap-2">
            <Shield className="h-5.5 w-5.5 text-amber-500" />
            Control Hub: {currentUser.role === "admin" ? "Administrator" : "Owner/Pemilik"}
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Pengguna Aktif: <strong className="text-white">{currentUser.fullName}</strong> — Mengawasi log pergerakan stok, neraca produksi, and memverifikasi integritas node Jawa-Sumatra-Sulawesi.
          </p>
        </div>

        {/* Local Tab Switcher */}
        <div className="flex bg-slate-800/80 p-1 rounded-2xl border border-slate-700/80 self-start md:self-center">
          <button
            onClick={() => setActiveTab("laporan")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "laporan" ? "bg-amber-500 text-slate-950 font-bold shadow-xs" : "text-slate-400 hover:text-white"
            }`}
          >
            Laporan & Grafik Produksi
          </button>
          
          <button
            onClick={() => setActiveTab("pengguna")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "pengguna" ? "bg-amber-500 text-slate-950 font-bold shadow-xs" : "text-slate-400 hover:text-white"
            }`}
          >
            Manajemen Akun ({users.length})
          </button>

          <button
            onClick={() => setActiveTab("inventaris")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "inventaris" ? "bg-amber-500 text-slate-950 font-bold shadow-xs" : "text-slate-400 hover:text-white"
            }`}
          >
            Ringkasan Inventaris
          </button>
        </div>
      </div>

      {/* Conditional Sub-Views rendering */}

      {/* TAB 1: REPORTS AND STATS + REAL GRAPHICS */}
      {activeTab === "laporan" && (
        <div className="space-y-6">
          {/* Bento Grid Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Populasi Ternak Aktif</span>
              <span className="text-2xl font-black text-gray-950 block mt-2">{totalLivestockTail} <span className="text-xs font-normal text-gray-500">Kambing & Sapi</span></span>
              <div className="mt-3 text-[10px] text-emerald-600 bg-emerald-50 rounded px-2.5 py-1 inline-block font-semibold">
                ● Status: Tersinkronisasi Global
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Okupansi Kandang</span>
              <span className="text-2xl font-black text-gray-950 block mt-2">{averageOccupancyPercent}% <span className="text-xs font-normal text-gray-500">Terisi</span></span>
              <p className="text-[10px] text-gray-400 mt-3 font-medium">Batas tampung: {totalBarnCapacity} ekor maks.</p>
            </div>

            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Rasio Hewan Sakit</span>
              <span className="text-2xl font-black text-red-650 block mt-2">{sickLivestockCount} <span className="text-xs font-normal text-gray-500">Ekor Karantina</span></span>
              <p className="text-[10px] text-red-700 bg-red-50/50 rounded px-2 py-0.5 inline-block font-semibold mt-3">
                ⚠ Sedang di bangsal karantina (K-05)
              </p>
            </div>

            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Total Ragam Pakan Gudang</span>
              <span className="text-2xl font-black text-blue-750 block mt-2">
                {barangList.filter(b => b.kategori === "Pakan").reduce((sum, item) => sum + item.stok, 0).toLocaleString("id-ID")} <span className="text-xs font-normal text-gray-500">Kg</span>
              </span>
              <p className="text-[10px] text-gray-400 mt-3">Disuplai oleh {Array.from(new Set(barangList.map(b => b.supplier))).length} supplier utama.</p>
            </div>
          </div>

          {/* Graphical Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Milk Yield Chart (Susu Sapi harian) */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-extrabold text-gray-950 text-md tracking-tight flex items-center gap-1.5">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                    Grafik Produksi Susu Sapi Perah (Liter)
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5 font-sans">Menunjukkan fluktuasi panen harian dari Kandang Sapi A.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-700 block bg-emerald-50 rounded-lg px-2 py-1">Tren Terbaru</span>
                </div>
              </div>

              {/* Simple Custom Beautiful SVG Bar & Line Chart combination */}
              <div className="h-60 w-full relative">
                <svg viewBox="0 0 400 200" className="w-full h-full">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="380" y2="20" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="40" y1="70" x2="380" y2="70" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="40" y1="120" x2="380" y2="120" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="40" y1="170" x2="380" y2="170" stroke="#eaeaea" strokeWidth="1.5" />

                  {/* Axis labels */}
                  <text x="35" y="25" fill="#9ca3af" fontSize="9" textAnchor="end">400 L</text>
                  <text x="35" y="75" fill="#9ca3af" fontSize="9" textAnchor="end">250 L</text>
                  <text x="35" y="125" fill="#9ca3af" fontSize="9" textAnchor="end">100 L</text>
                  <text x="35" y="175" fill="#9ca3af" fontSize="9" textAnchor="end">0 L</text>

                  {/* SVG Bars & Line Paths */}
                  {/* Point 1: 380 L (170 - (380/400)*150 = 27.5) */}
                  {/* Point 2: 395 L (170 - (395/400)*150 = 21.87) */}
                  {/* Point 3: 350 L (170 - (350/400)*150 = 38.75) */}
                  <rect x="90" y="27.5" width="28" height="142.5" fill="#10b981" rx="4" opacity="0.3" />
                  <rect x="180" y="21.87" width="28" height="148.13" fill="#10b981" rx="4" opacity="0.3" stroke="#059669" strokeWidth="1" />
                  <rect x="270" y="38.75" width="28" height="131.25" fill="#10b981" rx="4" opacity="0.75" />

                  {/* Trend Line Connecting */}
                  <path d="M 104 27.5 L 194 21.87 L 284 38.75" fill="none" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
                  
                  {/* Circles on dots */}
                  <circle cx="104" cy="27.5" r="5" fill="#047857" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="194" cy="21.87" r="5" fill="#047857" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="284" cy="38.75" r="5" fill="#047857" stroke="#ffffff" strokeWidth="2" />

                  {/* Text on nodes */}
                  <text x="104" y="15" fill="#111827" fontSize="10" fontWeight="bold" textAnchor="middle">380 L</text>
                  <text x="194" y="10" fill="#111827" fontSize="10" fontWeight="bold" textAnchor="middle">395 L</text>
                  <text x="284" y="25" fill="#c2410c" fontSize="10" fontWeight="bold" textAnchor="middle">350 L ⚠</text>

                  {/* Date labels */}
                  <text x="104" y="190" fill="#6b7280" fontSize="9" textAnchor="middle">25 Mei</text>
                  <text x="194" y="190" fill="#6b7280" fontSize="9" textAnchor="middle">26 Mei</text>
                  <text x="284" y="190" fill="#6b7280" fontSize="9" textAnchor="middle">Hari Ini</text>
                </svg>
              </div>

              {/* Informational warning underneath */}
              <div className="mt-4 p-3 bg-red-50/50 border border-red-100 rounded-xl text-[11px] text-red-800 flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                <span>Rapat Evaluasi: Produksi susu harian menurun 45 Liter akibat cuaca panas dan penyesuaian pakan hijauan baru di kandang A.</span>
              </div>
            </div>

            {/* Egg Yield chart (Telur Ayam harian) */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-extrabold text-gray-950 text-md tracking-tight flex items-center gap-1.5">
                    <TrendingUp className="h-5 w-5 text-amber-500" />
                    Grafik Produksi Telur Ayam (Butir)
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5 font-sans">Data rekaman panen berkala dari kandang batere ayam petelur C.</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-amber-700 block bg-amber-50 rounded-lg px-2 py-1 text-right">Tren Meningkat</span>
                </div>
              </div>

              {/* Simple Custom Beautiful SVG Bar Map */}
              <div className="h-60 w-full relative">
                <svg viewBox="0 0 400 200" className="w-full h-full">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="380" y2="20" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="40" y1="70" x2="380" y2="70" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="40" y1="120" x2="380" y2="120" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="40" y1="170" x2="380" y2="170" stroke="#eaeaea" strokeWidth="1.5" />

                  {/* Axis labels */}
                  <text x="35" y="25" fill="#9ca3af" fontSize="9" textAnchor="end">1000 Pcs</text>
                  <text x="35" y="75" fill="#9ca3af" fontSize="9" textAnchor="end">600 Pcs</text>
                  <text x="35" y="125" fill="#9ca3af" fontSize="9" textAnchor="end">300 Pcs</text>
                  <text x="35" y="175" fill="#9ca3af" fontSize="9" textAnchor="end">0 Pcs</text>

                  {/* SVG Bars & Line Paths */}
                  {/* Point 1: 780 Pcs (170 - (780/1000)*150 = 53) */}
                  {/* Point 2: 790 Pcs (170 - (790/1000)*150 = 51.5) */}
                  {/* Point 3: 810 Pcs (170 - (810/1000)*150 = 48.5) */}
                  <rect x="90" y="53" width="28" height="117" fill="#f59e0b" rx="4" opacity="0.3" />
                  <rect x="180" y="51.5" width="28" height="118.5" fill="#f59e0b" rx="4" opacity="0.3" />
                  <rect x="270" y="48.5" width="28" height="121.5" fill="#f59e0b" rx="4" opacity="0.75" stroke="#d97706" strokeWidth="1" />

                  {/* Connecting Line path */}
                  <path d="M 104 53 L 194 51.5 L 284 48.5" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />

                  {/* Dots on nodes */}
                  <circle cx="104" cy="53" r="5" fill="#b45309" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="194" cy="51.5" r="5" fill="#b45309" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="284" cy="48.5" r="5" fill="#b45309" stroke="#ffffff" strokeWidth="2" />

                  {/* Labels on dots */}
                  <text x="104" y="40" fill="#111827" fontSize="10" fontWeight="bold" textAnchor="middle">780 bt</text>
                  <text x="194" y="38" fill="#111827" fontSize="10" fontWeight="bold" textAnchor="middle">790 bt</text>
                  <text x="284" y="35" fill="#047857" fontSize="10" fontWeight="bold" textAnchor="middle">810 bt ↑</text>

                  {/* Date labels */}
                  <text x="104" y="190" fill="#6b7280" fontSize="9" textAnchor="middle">25 Mei</text>
                  <text x="194" y="190" fill="#6b7280" fontSize="9" textAnchor="middle">26 Mei</text>
                  <text x="284" y="190" fill="#6b7280" fontSize="9" textAnchor="middle">Hari Ini</text>
                </svg>
              </div>

              {/* Success information underneath */}
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-[11px] text-emerald-800 flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Panen Cemerlang: Konsistensi temperatur kandang batere ayam C menjaga rasio bertelur konstan di atas 95.3%.</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: MANAJEMEN PENGGUNA DAFTAR AKUN */}
      {activeTab === "pengguna" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-1.5">
                <Users className="h-5 w-5 text-gray-400" />
                Kelola Pengguna Sistem Terdistribusi
              </h3>
              <p className="text-xs text-gray-400 mt-1">Daftar otoritas tim peternakan di berbagai cabang dan fungsionalitas node database lokal.</p>
            </div>

            {currentUser.role === "admin" && (
              <button
                onClick={() => setShowAddUserModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" /> Daftarkan Anggota
              </button>
            )}
          </div>

          {currentUser.role !== "admin" && (
            <div className="mb-4 p-3 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <Database className="h-4 w-4 shrink-0" />
              <span>Sebagai <strong>Owner</strong>, Anda memiliki hak akses <strong>Baca Seluruh Cabang (Read-Only Global Admin)</strong>. Penambahan karyawan baru wajib melalui Administrator.</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">UserID</th>
                  <th className="p-4">Nama Petugas / Anggota</th>
                  <th className="p-4">Username (Login)</th>
                  <th className="p-4">Role Akses</th>
                  <th className="p-4">Pusat Node Konek</th>
                  {currentUser.role === "admin" && <th className="p-4 text-center">Tindakan</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-100/30 transition-colors">
                    <td className="p-4 font-mono text-xs font-bold text-gray-500">{u.id}</td>
                    <td className="p-4 text-xs font-bold text-gray-950 flex items-center gap-1.5 mt-0.5">
                      {u.role === "admin" ? <Shield className="h-3.5 w-3.5 text-rose-650" /> : <ChevronRight className="h-3.5 w-3.5 text-gray-400" />}
                      {u.fullName}
                      {u.id === currentUser.id && <span className="text-[8px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 rounded uppercase">Anda</span>}
                    </td>
                    <td className="p-4 font-mono text-xs text-gray-400">@{u.username}</td>
                    <td className="p-4">
                      <span className={`text-[10px] font-bold border rounded-full px-2.5 py-1 ${getRoleBadgeStyle(u.role)}`}>
                        {getRoleLabel(u.role)}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs text-gray-500 uppercase">{u.nodeId}</td>
                    {currentUser.role === "admin" && (
                      <td className="p-4 text-center">
                        <button
                          disabled={u.id === currentUser.id}
                          onClick={() => {
                            if (confirm(`Matikan akses pengguna ${u.fullName}?`)) {
                              onDeleteUser(u.id);
                            }
                          }}
                          className={`p-1.5 rounded-lg hover:bg-gray-100 transition-all ${
                            u.id === currentUser.id ? "text-gray-300 cursor-not-allowed" : "text-gray-400 hover:text-red-700 cursor-pointer"
                          }`}
                          title="Hapus / Cabut Akses Karyawan"
                        >
                          <UserX className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: INVENTARIS RINGKASAN */}
      {activeTab === "inventaris" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-gray-950 mb-1">Daftar Audit Gudang Pusat & Kebutuhan</h3>
            <p className="text-xs text-gray-400 mb-6">Penyeimbangan neraca pakan, obat, vaksin, serta bahan sanitasi cabang.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">Nama Barang</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4 text-right">Laporan Volume Stok</th>
                  <th className="p-4">Rekomendasi Distributor / Instansi Rekanan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {barangList.map((bg) => {
                  const isLow = (bg.kategori === "Pakan" && bg.stok < 300) || (bg.kategori === "Obat & Vaksin" && bg.stok < 30);
                  return (
                    <tr key={bg.id} className="hover:bg-gray-100/30 transition-colors">
                      <td className="p-4 text-xs font-bold text-gray-900">{bg.nama}</td>
                      <td className="p-4">
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-650 px-2 py-0.5 rounded">
                          {bg.kategori}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <span className={`font-mono font-bold text-xs rounded-lg px-2 py-0.5 ${isLow ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-800"}`}>
                          {bg.stok} {bg.satuan}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-semibold text-gray-400">{bg.supplier}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL UNTUK ADMINISTRATOR MENDAFTARKAN ANGGOTA BARU */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-gray-500/20 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-950 mb-1">Daftarkan Karyawan / Cabang Baru</h3>
            <p className="text-xs text-gray-400 mb-6">Akun secara otomatis dialokasikan ke salah satu distributed edge node terdekat.</p>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Nama Lengkap Anggota</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Drh. Ahmad Z."
                  value={newUserData.fullName}
                  onChange={(e) => setNewUserData({ ...newUserData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl text-xs text-gray-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Username Akun</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: ahmad_vet"
                  value={newUserData.username}
                  onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl text-xs text-gray-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide font-sans">Role / Hak Akses Otoritas</label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value as Role })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-805 font-sans"
                >
                  <option value="petugas_kandang">Petugas Kandang (Input populasi, kandang, produksi)</option>
                  <option value="petugas_gudang">Petugas Gudang (Update pakan, obat, mutasi gudang)</option>
                  <option value="dokter_hewan">Dokter Hewan (Catat riwayat diagnosa, resep, vaksin)</option>
                  <option value="owner">Owner / Pemilik (Tinjau laporan visual eksekutif, non-modifikasi)</option>
                </select>
              </div>

              {/* Actions footer */}
              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-650 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-650 text-slate-950 px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Tambahkan Anggota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
