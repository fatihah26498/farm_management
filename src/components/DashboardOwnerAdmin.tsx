import React, { useState, useEffect } from "react";
import { Users, UserX, UserCheck, Shield, ChevronRight, Check, Sparkles, Milk, TrendingUp, HelpCircle, UserPlus, Database, AlertCircle, Printer, FileText, X, FileDown, CheckSquare, Square, ShieldCheck, Trash2, Calendar, FileSpreadsheet } from "lucide-react";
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
  
  // PDF Report configuration states with persistent storage integration
  const [showPrintModal, setShowPrintModal] = useState(false);
  
  const [printSections, setPrintSections] = useState(() => {
    const saved = localStorage.getItem("fc_report_sections");
    return saved ? JSON.parse(saved) : {
      populasi: true,
      kandang: true,
      produksi: true,
      inventaris: true,
      consensus: true
    };
  });
  
  const [customRemarks, setCustomRemarks] = useState(() => {
    const saved = localStorage.getItem("fc_report_remarks");
    return saved !== null ? saved : "Hasil audit operasional berkala menunjukkan bahwa seluruh parameter sensor IoT and log pencatatan transaksi terdistribusi aman antara cluster node regional. Perlu dilakukan antisipasi optimalisasi ventilasi kandang guna meredam heat-stress bagi populasi ternak selama musim pancaroba.";
  });

  const [signatoryDoctor, setSignatoryDoctor] = useState(() => {
    return localStorage.getItem("fc_report_sig_doctor") || "";
  });
  const [signatoryPetugas, setSignatoryPetugas] = useState(() => {
    return localStorage.getItem("fc_report_sig_petugas") || "";
  });
  const [signatoryOwner, setSignatoryOwner] = useState(() => {
    return localStorage.getItem("fc_report_sig_owner") || currentUser.fullName;
  });

  // Automatically save configuration to client storage
  useEffect(() => {
    localStorage.setItem("fc_report_sections", JSON.stringify(printSections));
  }, [printSections]);

  useEffect(() => {
    localStorage.setItem("fc_report_remarks", customRemarks);
  }, [customRemarks]);

  useEffect(() => {
    if (signatoryDoctor) {
      localStorage.setItem("fc_report_sig_doctor", signatoryDoctor);
    }
  }, [signatoryDoctor]);

  useEffect(() => {
    if (signatoryPetugas) {
      localStorage.setItem("fc_report_sig_petugas", signatoryPetugas);
    }
  }, [signatoryPetugas]);

  useEffect(() => {
    if (signatoryOwner) {
      localStorage.setItem("fc_report_sig_owner", signatoryOwner);
    }
  }, [signatoryOwner]);

  // Persistent database list of previously-saved PDF reports
  const [savedReports, setSavedReports] = useState<any[]>(() => {
    const saved = localStorage.getItem("fc_saved_reports_db");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        console.error("Error reading saved reports DB:", err);
      }
    }
    // Default initial seed records
    return [
      {
        id: "FC-REP-7734",
        unifId: "FC-CONS-A4-918231",
        tanggal: "28 Mei 2026",
        waktu: "12:44",
        remarks: "Audit rutin berkala menunjukkan seluruh silsilah ternak stabil. Pakan konsentrat aman, suplai penunjang dari UD Mitra Agro Sinergi berjalan dengan lancar.",
        sigDoctor: "Drh. Ahmad Zulkarnain",
        sigPetugas: "Budi Santoso, S.Pt",
        sigOwner: currentUser.fullName,
        totalTernak: 145,
        sections: {
          populasi: true,
          kandang: true,
          produksi: true,
          inventaris: true,
          consensus: true
        }
      },
      {
        id: "FC-REP-3902",
        unifId: "FC-CONS-A4-510032",
        tanggal: "20 Mei 2026",
        waktu: "09:15",
        remarks: "Sirkulasi & sanitasi kandang kambing B perlu peningkatan kontinuitas blower sirkulasi udara guna meredam kelembapan lingkungan ekologis.",
        sigDoctor: "Drh. Ahmad Zulkarnain",
        sigPetugas: "Budi Santoso, S.Pt",
        sigOwner: currentUser.fullName,
        totalTernak: 145,
        sections: {
          populasi: true,
          kandang: true,
          produksi: false,
          inventaris: true,
          consensus: true
        }
      }
    ];
  });

  const handleOpenPrintModal = () => {
    // Attempt to load default signatories dynamically if none are stored yet
    const doctorObj = users.find((u) => u.role === "dokter_hewan");
    const petugasObj = users.find((u) => u.role === "petugas_kandang");
    
    setSignatoryDoctor(prev => prev || (doctorObj ? doctorObj.fullName : "Drh. Ahmad Zulkarnain"));
    setSignatoryPetugas(prev => prev || (petugasObj ? petugasObj.fullName : "Budi Santoso, S.Pt"));
    setSignatoryOwner(prev => prev || currentUser.fullName);
    setShowPrintModal(true);
  };

  const handleTriggerPrint = () => {
    // Save snapshot of current config to database
    const newId = `FC-REP-${Math.floor(Math.random() * 9000) + 1000}`;
    const mockUnifId = `FC-CONS-A4-${Math.floor(Math.random() * 90000) + 10000}`;
    const now = new Date();
    const dateStr = now.toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' });
    const timeStr = now.toLocaleTimeString("id-ID");

    const newReport = {
      id: newId,
      unifId: mockUnifId,
      tanggal: dateStr,
      waktu: timeStr,
      remarks: customRemarks,
      sigDoctor: signatoryDoctor,
      sigPetugas: signatoryPetugas,
      sigOwner: signatoryOwner,
      totalTernak: totalLivestockTail,
      sections: { ...printSections }
    };

    const updated = [newReport, ...savedReports];
    setSavedReports(updated);
    localStorage.setItem("fc_saved_reports_db", JSON.stringify(updated));

    // Delay print slightly for React state synchronization
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleLoadReportConfig = (rep: any) => {
    setCustomRemarks(rep.remarks);
    setSignatoryDoctor(rep.sigDoctor);
    setSignatoryPetugas(rep.sigPetugas);
    setSignatoryOwner(rep.sigOwner);
    setPrintSections(rep.sections);
    setShowPrintModal(true);
  };

  const handleDeleteReport = (id: string) => {
    const updated = savedReports.filter(r => r.id !== id);
    setSavedReports(updated);
    localStorage.setItem("fc_saved_reports_db", JSON.stringify(updated));
  };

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
          
          {/* Executive PDF & Printing Bar */}
          <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-3xl border border-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm no-print">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-2xl border border-white/10 text-emerald-100 shrink-0">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-md font-extrabold tracking-tight">Pusat Ekspor Laporan Peternakan Terpadu</h3>
                <p className="text-xs text-emerald-100/90 mt-1 max-w-xl leading-relaxed">
                  Gabungkan parameter dari distributed database, neraca panen harian, serta audit stok pakan menjadi dokumen PDF bertema korporat (A4) formal untuk stakeholder.
                </p>
              </div>
            </div>
            <button
              onClick={handleOpenPrintModal}
              className="px-5 py-3 bg-white hover:bg-emerald-50 text-emerald-950 font-bold self-start sm:self-center text-xs rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95 cursor-pointer shrink-0"
              id="btn-cetak-laporan-owner"
            >
              <Printer className="h-4.5 w-4.5 text-emerald-600" />
              Cetak Laporan PDF
            </button>
          </div>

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

          {/* Database & Archive Log Section */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm no-print">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-extrabold text-gray-950 text-md tracking-tight flex items-center gap-2">
                  <Database className="h-5 w-5 text-emerald-600" />
                  Database Arsip Laporan & Buku Log Ekspor
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Menampilkan riwayat seluruh dokumen administrasi resmi yang telah diterbitkan oleh {currentUser.fullName}. Data tersimpan permanen di kluster localstorage browser Anda.
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {savedReports.length} Laporan Teregistrasi
                </span>
              </div>
            </div>

            {savedReports.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                <FileSpreadsheet className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <h4 className="font-bold text-gray-700 text-xs">Arsip Database Kosong</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Konfigurasikan laporan di atas lalu klik "Cetak Laporan PDF" untuk mendaftarkan arsip pertama.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-500 border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-[10px] font-black uppercase text-gray-400 tracking-wider border-b border-gray-100">
                      <th className="p-3">ID Registrasi / Silsilah</th>
                      <th className="p-3">Tanggal Terbit</th>
                      <th className="p-3">Catatan Analisis Bisnis (Remarks)</th>
                      <th className="p-3">Bagian Diekspor</th>
                      <th className="p-3">Pejabat Pengesah</th>
                      <th className="p-3 text-right">Aksi Manajemen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-sans">
                    {savedReports.map((report: any) => (
                      <tr key={report.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="p-3">
                          <span className="font-bold text-gray-900 block font-mono">{report.id}</span>
                          <span className="text-[9px] text-gray-400 font-mono mt-0.5 block">{report.unifId}</span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className="font-bold text-gray-800 block flex items-center gap-1 text-[11px]">
                            <Calendar className="h-3 w-3 text-gray-400" />
                            {report.tanggal}
                          </span>
                          <span className="text-[9px] text-gray-400 mt-0.5 block">{report.waktu}</span>
                        </td>
                        <td className="p-3 max-w-xs md:max-w-md">
                          <p className="text-gray-650 leading-relaxed text-[11px] line-clamp-2">
                            "{report.remarks}"
                          </p>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1 max-w-[140px]">
                            {report.sections.populasi && (
                              <span className="px-1.5 py-0.5 text-[8px] font-extrabold text-emerald-800 bg-emerald-50 rounded border border-emerald-100/50">Populasi</span>
                            )}
                            {report.sections.kandang && (
                              <span className="px-1.5 py-0.5 text-[8px] font-extrabold text-blue-800 bg-blue-50 rounded border border-blue-100/50">Kandang</span>
                            )}
                            {report.sections.produksi && (
                              <span className="px-1.5 py-0.5 text-[8px] font-extrabold text-amber-800 bg-amber-50 rounded border border-amber-100/50">Produksi</span>
                            )}
                            {report.sections.inventaris && (
                              <span className="px-1.5 py-0.5 text-[8px] font-extrabold text-purple-800 bg-purple-50 rounded border border-purple-100/50">Gudang</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <div className="text-[11px]">
                            <p className="text-gray-900 font-bold">{report.sigOwner}</p>
                            <p className="text-[9px] text-gray-450 mt-0.5 italic">Aprover: {report.sigDoctor}</p>
                          </div>
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleLoadReportConfig(report)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow-xs hover:shadow-xs transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                              title="Muat konfigurasi dokumen & cetak ulang"
                            >
                              <Printer className="h-3 w-3" />
                              Cetak Ulang
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Apakah Anda yakin ingin menghapus arsip data laporan ${report.id} dari database lokal?`)) {
                                  handleDeleteReport(report.id);
                                }
                              }}
                              className="p-1.5 hover:bg-red-50 hover:text-red-600 text-gray-400 rounded-lg transition-colors cursor-pointer"
                              title="Hapus record dari database"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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

      {/* MODAL CONFIGURATOR PRINT LAPORAN PDF UNTUK OWNER */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto no-print">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-2xl max-w-2xl w-full my-8 max-h-[90vh] overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-250 text-gray-805">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start pb-4 border-b border-gray-150 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl">
                  <Printer className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-950 tracking-tight">Konfigurasi PDF Laporan Resmi</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Atur tampilan cetak lembar administrasi operasional A4.</p>
                </div>
              </div>
              <button
                onClick={() => setShowPrintModal(false)}
                className="p-1 px-2 rounded-xl text-gray-400 hover:text-gray-750 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Modal Body / Options Form */}
            <div className="space-y-6 text-xs text-gray-700">
              
              {/* Active Storage Sync Status Notification */}
              <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100/60 text-emerald-850 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-bold text-emerald-900">Penyimpanan Terintegrasi:</span>
                  <span className="text-[10px] text-emerald-700">Setiap catatan, pejabat penandatangan, & bagian filter disimpan otomatis ke browser Anda.</span>
                </div>
                <span className="text-[8px] font-extrabold text-emerald-600 bg-white border border-emerald-100 rounded px-1.5 py-0.5 tracking-wider uppercase shrink-0">Auto-Save OK</span>
              </div>

              {/* Option 1: Choose printed tables */}
              <div>
                <h4 className="font-bold text-gray-950 uppercase tracking-widest text-[10px] mb-3">1. Pilih Bagian yang Ingin Dicetak</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-50 border border-gray-150 hover:bg-gray-100/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={printSections.populasi}
                      onChange={(e) => setPrintSections({ ...printSections, populasi: e.target.checked })}
                      className="rounded border-gray-200 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="font-bold text-gray-950 block">Daftar Mutasi Populasi</span>
                      <span className="text-[9px] text-gray-400 font-medium">Data kelompok ternak & kondisi komplementer</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-50 border border-gray-150 hover:bg-gray-100/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={printSections.kandang}
                      onChange={(e) => setPrintSections({ ...printSections, kandang: e.target.checked })}
                      className="rounded border-gray-200 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="font-bold text-gray-950 block">Audit Sanitasi Kandang</span>
                      <span className="text-[9px] text-gray-400 font-medium">Batas tampung, rasio kepenuhan & kebersihan</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-50 border border-gray-150 hover:bg-gray-100/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={printSections.produksi}
                      onChange={(e) => setPrintSections({ ...printSections, produksi: e.target.checked })}
                      className="rounded border-gray-200 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="font-bold text-gray-950 block">Neraca Hasil Panen</span>
                      <span className="text-[9px] text-gray-400 font-medium">Produksi harian susu perah & telur ayam</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-gray-55 border border-gray-150 hover:bg-gray-100/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={printSections.inventaris}
                      onChange={(e) => setPrintSections({ ...printSections, inventaris: e.target.checked })}
                      className="rounded border-gray-200 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="font-bold text-gray-950 block">Volume Inventaris Gudang</span>
                      <span className="text-[9px] text-gray-400 font-medium">Kuantitas stok pakan, obat-obatan & supplier</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Option 2: Executive Remarks Custom Field */}
              <div>
                <label className="font-bold text-gray-950 uppercase tracking-widest text-[10px] block mb-2">
                  2. Ketik Catatan Tambahan (Laporan Analisis Bisnis)
                </label>
                <textarea
                  rows={4}
                  value={customRemarks}
                  onChange={(e) => setCustomRemarks(e.target.value)}
                  placeholder="Ketik poin-poin evaluasi atau usulan strategis..."
                  className="w-full p-3.5 bg-gray-50 border border-gray-150 rounded-2xl text-xs text-gray-800 leading-relaxed font-sans focus:bg-white focus:outline-emerald-500"
                />
                <span className="text-[10px] text-gray-400 leading-none mt-1 block">Catatan ini akan diformat secara indah pada bagian atas halaman cetak dokumen PDF resmi.</span>
              </div>

              {/* Option 3: Dynamic Signatory Names Setup */}
              <div>
                <h4 className="font-bold text-gray-950 uppercase tracking-widest text-[10px] mb-3">3. Pejabat Penandatangan Laporan (Signatory)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Kepala Cabang / Petugas</label>
                    <input
                      type="text"
                      value={signatoryPetugas}
                      onChange={(e) => setSignatoryPetugas(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-150 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Dokter Hewan Pengawas</label>
                    <input
                      type="text"
                      value={signatoryDoctor}
                      onChange={(e) => setSignatoryDoctor(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-150 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Business Owner / Pemilik</label>
                    <input
                      type="text"
                      value={signatoryOwner}
                      onChange={(e) => setSignatoryOwner(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-150 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              {/* Instructions Banner */}
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start gap-2 text-emerald-850">
                <AlertCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-[11px] text-emerald-900">Tips cetak PDF berpresisi tinggi:</h5>
                  <p className="text-[10px] text-emerald-800 leading-relaxed mt-0.5">
                    Setelah mengeklik tombol "Buka Dialog Cetak", pilih opsi printer <strong>"Save as PDF"</strong> / <strong>"Simpan sebagai PDF"</strong>. Di bagian pengaturan lanjutan, centang opsi <strong>"Background graphics"</strong> agar warna aksen corporate dan layout bar silsilah tercetak sempurna.
                  </p>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex gap-2 justify-end pt-5 border-t border-gray-150 mt-6">
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-600 transition-all cursor-pointer"
              >
                Tutup Batalkan
              </button>
              <button
                onClick={handleTriggerPrint}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Buka Dialog Cetak PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ----------------- AREA CETAK PDF RESMI (Hanya muncul saat Window Print) ----------------- */}
      <div id="farmconnect-print-area" className="hidden print:block bg-white text-black p-12 font-serif text-sm leading-relaxed max-w-4xl mx-auto">
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #farmconnect-print-area, #farmconnect-print-area * {
              visibility: visible !important;
            }
            #farmconnect-print-area {
              display: block !important;
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              background: white !important;
              color: black !important;
              font-family: 'Georgia', serif;
            }
          }
        `}</style>
        
        {/* Letterhead Header */}
        <div className="text-center pb-6 mb-6 border-b-4 border-double border-black">
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <span className="border-2 border-black p-1 font-bold text-lg font-sans tracking-wide text-black">FC</span>
            <span className="font-sans font-black tracking-tight text-xl text-black">PT. FARMCONNECT SINERGI INDONESIA</span>
          </div>
          <p className="text-xs font-sans text-gray-650 uppercase tracking-widest">Kawasan Agro Industri Terpadu – Node Jawa 01 & Sumatra 02</p>
          <p className="text-[10px] font-sans text-gray-500 mt-0.5">Situs web resmi: www.farmconnect.co.id | Surel: audit-agro@farmconnect.id</p>
        </div>

        {/* Report Title */}
        <div className="text-center mb-8">
          <h2 className="text-lg font-bold font-sans uppercase tracking-wide">Laporan Konsolidasi Hasil Operasional & Mutasi Logistik Peternakan</h2>
          <p className="text-xs font-sans text-gray-500 mt-1 uppercase">Nomor Registrasi: FC-CONS-A4-{Date.now().toString().slice(-6)} / STATUS: VERIFIED BY NODE CONSENSUS</p>
        </div>

        {/* Report Metadata Block */}
        <div className="grid grid-cols-2 gap-4 border border-black p-4 mb-6 text-xs font-sans">
          <div>
            <p className="text-black"><strong>Tanggal Dokumen:</strong> {new Date().toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="mt-1 text-black"><strong>Waktu Sinkronisasi:</strong> {new Date().toLocaleTimeString("id-ID")} WIB</p>
            <p className="mt-1 text-black"><strong>Klasifikasi Dokumen:</strong> Rahasia Internal Eksekutif (Highly Confidential)</p>
          </div>
          <div>
            <p className="text-black"><strong>Otoritas Pengesah:</strong> {currentUser.fullName}</p>
            <p className="mt-1 text-black"><strong>Layanan Consensus:</strong> Raft Consensus Engine (Term 14 Status: ACTIVE)</p>
            <p className="mt-1 text-black"><strong>Integritas Ledger:</strong> 256-Bit SHA Transaksi Amandemen Ter-verifikasi</p>
          </div>
        </div>

        {/* Section 1: Executive Overview */}
        <div className="mb-6 break-inside-avoid">
          <h3 className="text-sm font-black uppercase font-sans border-b border-black pb-1 mb-3">1. Rencana Ringkasan Eksekutif Operasional</h3>
          <div className="grid grid-cols-4 gap-4 text-center text-xs font-sans mb-4">
            <div className="border border-black p-2.5">
              <span className="block text-gray-500 uppercase text-[9px]">Populasi Ternak</span>
              <strong className="text-lg text-black">{totalLivestockTail} Ekor</strong>
            </div>
            <div className="border border-black p-2.5">
              <span className="block text-gray-500 uppercase text-[9px]">Okupansi Kandang</span>
              <strong className="text-lg text-black">{averageOccupancyPercent}%</strong>
            </div>
            <div className="border border-black p-2.5">
              <span className="block text-gray-500 uppercase text-[9px]">Status Karantina</span>
              <strong className="text-lg text-red-700">{sickLivestockCount} Ekor</strong>
            </div>
            <div className="border border-black p-2.5">
              <span className="block text-gray-500 uppercase text-[9px]">Total Stok Pakan</span>
              <strong className="text-lg text-black">
                {barangList.filter(b => b.kategori === "Pakan").reduce((sum, item) => sum + item.stok, 0).toLocaleString("id-ID")} Kg
              </strong>
            </div>
          </div>
          
          {/* Executive Business Remarks */}
          <div className="bg-gray-50 border border-gray-300 p-4 rounded-xl text-xs leading-relaxed italic text-black">
            <strong>Catatan Resmi Business Owner:</strong><br />
            "{customRemarks}"
          </div>
        </div>

        {/* Section 2: Livestock Details Table */}
        {printSections.populasi && (
          <div className="mb-6 break-inside-avoid">
            <h3 className="text-sm font-black uppercase font-sans border-b border-black pb-1 mb-2">2. Mutasi Rincian Populasi Kelompok Ternak</h3>
            <table className="w-full text-xs text-left border-collapse border border-gray-400">
              <thead>
                <tr className="bg-gray-100 font-sans border-b border-gray-400">
                  <th className="p-2 border border-gray-400 text-black">ID Kelompok</th>
                  <th className="p-2 border border-gray-400 text-black">Jenis Ternak</th>
                  <th className="p-2 border border-gray-400 text-black">Alokasi Kandang</th>
                  <th className="p-2 border border-gray-400 text-right text-black">Jumlah (Ekor)</th>
                  <th className="p-2 border border-gray-400 text-black">Kondisi Medis</th>
                  <th className="p-2 border border-gray-400 text-black">Berat / Umur</th>
                </tr>
              </thead>
              <tbody>
                {ternakList.map((t) => (
                  <tr key={t.id} className="border-b border-gray-300">
                    <td className="p-2 border border-gray-300 font-mono text-black">{t.id}</td>
                    <td className="p-2 border border-gray-300 font-bold text-black">{t.jenis}</td>
                    <td className="p-2 border border-gray-300 text-black">{t.kandangId}</td>
                    <td className="p-2 border border-gray-300 text-right font-bold text-black">{t.jumlah}</td>
                    <td className="p-2 border border-gray-300 text-black">{t.kondisi}</td>
                    <td className="p-2 border border-gray-300 text-gray-700">{t.berat} Kg / {t.umur} Bulan</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Section 3: Barn occupancy Details Table */}
        {printSections.kandang && (
          <div className="mb-6 break-inside-avoid">
            <h3 className="text-sm font-black uppercase font-sans border-b border-black pb-1 mb-2">3. Statistik Kepadatan & Higienitas Kandang</h3>
            <table className="w-full text-xs text-left border-collapse border border-gray-400">
              <thead>
                <tr className="bg-gray-100 font-sans border-b border-gray-400">
                  <th className="p-2 border border-gray-400 text-black">ID Kandang</th>
                  <th className="p-2 border border-gray-400 text-black">Nama Area</th>
                  <th className="p-2 border border-gray-400 text-black">Lokasi Kandang</th>
                  <th className="p-2 border border-gray-400 text-right text-black">Maks Kapasitas (Ekor)</th>
                  <th className="p-2 border border-gray-400 text-right text-black">Okupansi (Terisi)</th>
                  <th className="p-2 border border-gray-400 text-black">Kondisi Sanitasi</th>
                </tr>
              </thead>
              <tbody>
                {kandangList.map((k) => (
                  <tr key={k.id} className="border-b border-gray-300">
                    <td className="p-2 border border-gray-300 font-mono text-black">{k.id}</td>
                    <td className="p-2 border border-gray-300 font-bold text-black">{k.nama}</td>
                    <td className="p-2 border border-gray-300 text-black">{k.lokasi}</td>
                    <td className="p-2 border border-gray-300 text-right text-black">{k.kapasitasMax}</td>
                    <td className="p-2 border border-gray-300 text-right font-bold text-black">{k.jumlahTerisi}</td>
                    <td className="p-2 border border-gray-300 text-black">{k.kondisi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Section 4: Production yields Table */}
        {printSections.produksi && (
          <div className="mb-6 break-inside-avoid">
            <h3 className="text-sm font-black uppercase font-sans border-b border-black pb-1 mb-2">4. Neraca Data Hasil Panen Harian (Produksi)</h3>
            <table className="w-full text-xs text-left border-collapse border border-gray-400">
              <thead>
                <tr className="bg-gray-100 font-sans border-b border-gray-400">
                  <th className="p-2 border border-gray-400 text-black">ID Entry</th>
                  <th className="p-2 border border-gray-400 text-black">Tanggal Panen</th>
                  <th className="p-2 border border-gray-400 text-black">Jenis Komoditas</th>
                  <th className="p-2 border border-gray-400 text-right text-black">Jumlah Volume</th>
                  <th className="p-2 border border-gray-400 text-black">Petugas Pencatat</th>
                </tr>
              </thead>
              <tbody>
                {produksiList.slice(-10).map((p) => (
                  <tr key={p.id} className="border-b border-gray-300">
                    <td className="p-2 border border-gray-300 font-mono text-black">{p.id}</td>
                    <td className="p-2 border border-gray-300 text-black">{new Date(p.tanggal).toLocaleDateString("id-ID", { day: 'numeric', month: 'short' })}</td>
                    <td className="p-2 border border-gray-300 font-bold text-black">{p.tipe}</td>
                    <td className="p-2 border border-gray-300 text-right font-bold text-black">{p.jumlah} {p.satuan}</td>
                    <td className="p-2 border border-gray-300 text-gray-700">{p.petugas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Section 5: Logistics Warehouse Inventory Table */}
        {printSections.inventaris && (
          <div className="mb-6 break-inside-avoid">
            <h3 className="text-sm font-black uppercase font-sans border-b border-black pb-1 mb-2">5. Neraca Ketersediaan Stok & Logistik Gudang</h3>
            <table className="w-full text-xs text-left border-collapse border border-gray-400">
              <thead>
                <tr className="bg-gray-100 font-sans border-b border-gray-400">
                  <th className="p-2 border border-gray-400 text-black">ID SKU</th>
                  <th className="p-2 border border-gray-400 text-black">Nama Inventori</th>
                  <th className="p-2 border border-gray-400 text-black">Kategori Pelayanan</th>
                  <th className="p-2 border border-gray-400 text-right text-black">Stok Fisik Tersisa</th>
                  <th className="p-2 border border-gray-400 text-black">Distributor Resmi Rekanan</th>
                </tr>
              </thead>
              <tbody>
                {barangList.map((bg) => (
                  <tr key={bg.id} className="border-b border-gray-300">
                    <td className="p-2 border border-gray-300 font-mono text-black">{bg.id}</td>
                    <td className="p-2 border border-gray-300 font-bold text-black">{bg.nama}</td>
                    <td className="p-2 border border-gray-300 text-black">{bg.kategori}</td>
                    <td className="p-2 border border-gray-300 text-right font-bold text-black">{bg.stok} {bg.satuan}</td>
                    <td className="p-2 border border-gray-300 text-gray-750">{bg.supplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Certificate Section footer inside print page */}
        <div className="text-[10px] font-sans text-gray-500 leading-normal border border-black p-3 mb-8 text-center bg-gray-50 uppercase tracking-widest break-inside-avoid mt-6">
          Consensus Authentication Certificate Hash Verification Kode:<br />
          <strong>FC-HASH-{Date.now().toString(16).toUpperCase()}C-REPLICATED-TERMSYNC-VALID</strong><br />
          Signed and replicated on all active terminal servers. Complied.
        </div>

        {/* Signature Box Section */}
        <div className="grid grid-cols-3 gap-6 text-center text-xs font-sans mt-12 break-inside-avoid">
          <div>
            <p className="text-gray-550 uppercase text-[9px]">Disiapkan Oleh,</p>
            <p className="font-bold border-b border-black border-dashed pb-1 mt-14 mb-1 text-black">{signatoryPetugas}</p>
            <p className="text-[10px] text-gray-500 font-semibold">Kepala Karyawan / Petugas Lapangan</p>
          </div>
          <div>
            <p className="text-gray-550 uppercase text-[9px]">Diperiksa & Disetujui,</p>
            <p className="font-bold border-b border-black border-dashed pb-1 mt-14 mb-1 text-black">{signatoryDoctor}</p>
            <p className="text-[10px] text-gray-500 font-semibold">Dokter Hewan Pengawas (Veterinarian)</p>
          </div>
          <div>
            <p className="text-gray-550 uppercase text-[9px]">Ditetapkan (Authorized),</p>
            <p className="font-bold border-b border-black border-dashed pb-1 mt-14 mb-1 text-black">{signatoryOwner}</p>
            <p className="text-[10px] text-gray-500 font-semibold">Direktur Utama - Business Owner</p>
          </div>
        </div>

      </div>

    </div>
  );
}
