import React, { useState } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight, ShieldCheck, Search, Filter, Warehouse, FileText, ShoppingBag } from "lucide-react";
import { BarangGudang, LogGudang } from "../types";

interface DashboardGudangProps {
  barangList: BarangGudang[];
  onAddBarang: (barang: BarangGudang) => void;
  onUpdateBarang: (barang: BarangGudang) => void;
  
  logList: LogGudang[];
  onAddLog: (log: LogGudang) => void;
  petugasNama: string;
}

export default function DashboardGudang({
  barangList,
  onAddBarang,
  onUpdateBarang,
  logList,
  onAddLog,
  petugasNama
}: DashboardGudangProps) {
  const [activeTab, setActiveTab] = useState<"stok" | "mutasi">("stok");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  // Form state for Adding New Item Type
  const [showAddModal, setShowAddModal] = useState(false);
  const [formDataBarang, setFormDataBarang] = useState({
    nama: "",
    kategori: "Pakan" as "Pakan" | "Obat & Vaksin" | "Peralatan" | "Lain-lain",
    stok: 500,
    satuan: "Kg",
    supplier: ""
  });

  // Form state for Mutation (Masuk/Keluar)
  const [formDataMutation, setFormDataMutation] = useState({
    barangId: "",
    tipe: "Masuk" as "Masuk" | "Keluar",
    jumlah: 100,
    keterangan: ""
  });
  const [mutationFeedback, setMutationFeedback] = useState("");

  const handleCreateBarang = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDataBarang.nama.trim() || !formDataBarang.supplier.trim()) {
      alert("Nama barang dan supplier wajib diisi.");
      return;
    }

    const newB: BarangGudang = {
      id: `BG-${Math.floor(Math.random() * 900) + 100}`,
      nama: formDataBarang.nama.trim(),
      kategori: formDataBarang.kategori,
      stok: Number(formDataBarang.stok),
      satuan: formDataBarang.satuan,
      supplier: formDataBarang.supplier.trim()
    };

    onAddBarang(newB);
    setShowAddModal(false);
    setFormDataBarang({
      nama: "",
      kategori: "Pakan",
      stok: 500,
      satuan: "Kg",
      supplier: ""
    });

    // Automatically create a "Masuk" log for the initial stock
    const newL: LogGudang = {
      id: `LG-${Math.floor(Math.random() * 9000) + 1000}`,
      barangId: newB.id,
      barangNama: newB.nama,
      tipe: "Masuk",
      jumlah: newB.stok,
      keterangan: `Stok awal barang baru dari ${newB.supplier}`,
      tanggal: new Date().toISOString(),
      petugas: petugasNama
    };
    onAddLog(newL);
  };

  const handleMutationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMutationFeedback("");

    const targetId = formDataMutation.barangId || (barangList[0]?.id);
    if (!targetId) {
      alert("Pilih barang terlebih dahulu.");
      return;
    }

    const targetedBarang = barangList.find((b) => b.id === targetId);
    if (!targetedBarang) return;

    if (formDataMutation.jumlah <= 0) {
      alert("Jumlah mutasi pakan atau barang harus bernilai positif.");
      return;
    }

    if (formDataMutation.tipe === "Keluar" && targetedBarang.stok < formDataMutation.jumlah) {
      alert(`Stok tidak mencukupi! Sisa stok ${targetedBarang.nama} adalah ${targetedBarang.stok} ${targetedBarang.satuan}.`);
      return;
    }

    // Update target goods balance
    const nextStok = formDataMutation.tipe === "Masuk"
      ? targetedBarang.stok + Number(formDataMutation.jumlah)
      : targetedBarang.stok - Number(formDataMutation.jumlah);

    onUpdateBarang({
      ...targetedBarang,
      stok: nextStok
    });

    // Create sync mutation log
    const newLog: LogGudang = {
      id: `LG-${Math.floor(Math.random() * 9000) + 1000}`,
      barangId: targetedBarang.id,
      barangNama: targetedBarang.nama,
      tipe: formDataMutation.tipe,
      jumlah: Number(formDataMutation.jumlah),
      keterangan: formDataMutation.keterangan || (formDataMutation.tipe === "Masuk" ? `Penerimaan stok tambahan` : `Distribusi kelengkapan kandang`),
      tanggal: new Date().toISOString(),
      petugas: petugasNama
    };

    onAddLog(newLog);
    setMutationFeedback(`Berhasil mencatatkan mutasi barang ${formDataMutation.tipe}!`);
    setFormDataMutation(prev => ({ ...prev, jumlah: 100, keterangan: "" }));

    setTimeout(() => setMutationFeedback(""), 3500);
  };

  // Filtration logic
  const filteredBarang = barangList.filter((b) => {
    const matchesSearch = b.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "Semua" || b.kategori === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Calculate critical parameters
  const lowStockItems = barangList.filter((b) => {
    if (b.kategori === "Pakan" && b.stok < 300) return true;
    if (b.kategori === "Obat & Vaksin" && b.stok < 30) return true;
    return false;
  });

  return (
    <div className="space-y-6">
      
      {/* Role Title Block */}
      <div className="p-6 bg-blue-50/60 rounded-3xl border border-blue-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full tracking-wider uppercase">
            Sistem Gudang Terdistribusi
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-gray-950 font-sans tracking-tight mt-1">
            Menu Operasional Petugas Gudang
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Petugas Gudang: <strong className="text-blue-800">{petugasNama}</strong> — Memantau inventaris gandum, pakan ternak harian, obat-obatan, dan distribusi suppler.
          </p>
        </div>

        {/* Local Tab Switcher */}
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-xs self-start md:self-center">
          <button
            onClick={() => setActiveTab("stok")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "stok" ? "bg-blue-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Stok Gudang
          </button>
          <button
            onClick={() => setActiveTab("mutasi")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "mutasi" ? "bg-blue-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Mutasi Barang Masuk/Keluar
          </button>
        </div>
      </div>

      {/* Critical Stock Warners Panel */}
      {lowStockItems.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <span className="p-1 px-2.5 bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-full uppercase">Peringatan</span>
            Ada {lowStockItems.length} item inventaris dengan stok menipis di bawah ambang batas minimal!
          </div>
          <div className="flex gap-2">
            {lowStockItems.map((item) => (
              <span key={item.id} className="text-[10px] font-mono font-extrabold bg-white border border-amber-200 text-amber-800 px-2 py-1 rounded">
                {item.nama} ({item.stok} {item.satuan})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: STOK GUDANG */}
      {activeTab === "stok" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          {/* Controls bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-950">Daftar Inventaris & Gudang</h3>
              <p className="text-xs text-gray-400 mt-1">Stok pakan konsentrat, vaksin, herbisida, dan perlengkapan kandang.</p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Search bar */}
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-[50%] -translate-y-[50%] text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari nama barang / supplier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-gray-50 focus:bg-white border border-gray-150 rounded-xl outline-hidden text-xs text-gray-800 w-full sm:w-60 font-sans"
                />
              </div>

              {/* Filtering dropdown */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-gray-50 border border-gray-150 rounded-xl text-xs font-semibold text-gray-700 outline-hidden font-sans"
              >
                <option value="Semua">Semua Kategori</option>
                <option value="Pakan">Pakan</option>
                <option value="Obat & Vaksin">Obat & Vaksin</option>
                <option value="Peralatan">Peralatan</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>

              {/* Add New Button */}
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95 shadow-xs"
              >
                <Plus className="h-4 w-4" /> Tambah Ragam Barang
              </button>
            </div>
          </div>

          {/* Table of Stock */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/75 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">SKU / ID</th>
                  <th className="p-4">Nama Inventaris</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4 text-right">Volume Stok</th>
                  <th className="p-4">Instansi Supplier</th>
                  <th className="p-4 text-center">Tingkat Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredBarang.map((b) => {
                  const isLow = (b.kategori === "Pakan" && b.stok < 300) || (b.kategori === "Obat & Vaksin" && b.stok < 30);
                  return (
                    <tr key={b.id} className="hover:bg-gray-100/40 transition-colors">
                      <td className="p-4 font-mono text-xs font-bold text-gray-500">{b.id}</td>
                      <td className="p-4">
                        <span className="font-bold text-gray-950 text-xs flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5 text-blue-650" />
                          {b.nama}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] uppercase font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                          {b.kategori}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <span className={`font-mono text-xs font-bold rounded-lg px-2.5 py-1 ${
                          isLow ? "bg-red-50 text-red-700 font-extrabold" : "bg-blue-50/60 text-blue-800"
                        }`}>
                          {b.stok} {b.satuan}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-medium text-gray-500">{b.supplier}</td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center gap-1 text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-full ${
                          isLow ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800"
                        }`}>
                          ● {isLow ? "Kritis / Low" : "Aman / Ready"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MUTASI */}
      {activeTab === "mutasi" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Mutation Logger Input Side */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-950 flex items-center gap-1.5 mb-1">
              <Warehouse className="h-5 w-5 text-blue-650" />
              Input Log Mutasi Pakan & Barang
            </h3>
            <p className="text-xs text-gray-400 mb-6 font-sans">Catat masuk supply atau keluar kebutuhan harian peternak.</p>

            {mutationFeedback && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-100 text-blue-700 rounded-2xl text-xs font-medium">
                {mutationFeedback}
              </div>
            )}

            <form onSubmit={handleMutationSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Pilih Barang</label>
                <select
                  value={formDataMutation.barangId}
                  onChange={(e) => setFormDataMutation({ ...formDataMutation, barangId: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-blue-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans transition-all"
                >
                  <option value="">-- Pilih Barang --</option>
                  {barangList.map((bg) => (
                    <option key={bg.id} value={bg.id}>{bg.nama} (Sisa: {bg.stok} {bg.satuan})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Tipe Mutasi Log</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormDataMutation({ ...formDataMutation, tipe: "Masuk" })}
                    className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      formDataMutation.tipe === "Masuk"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                        : "bg-white border-gray-150 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <ArrowDownLeft className="h-4 w-4" /> Masuk Gudang
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormDataMutation({ ...formDataMutation, tipe: "Keluar" })}
                    className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      formDataMutation.tipe === "Keluar"
                        ? "bg-amber-50 border-amber-500 text-amber-805 text-amber-900"
                        : "bg-white border-gray-150 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" /> Keluar Kandang
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Jumlah Mutasi</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formDataMutation.jumlah}
                  onChange={(e) => setFormDataMutation({ ...formDataMutation, jumlah: Number(e.target.value) })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-blue-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Keterangan Tambahan</label>
                <textarea
                  placeholder="Contoh: Pengiriman pakan lumbung K-01"
                  rows={2}
                  value={formDataMutation.keterangan}
                  onChange={(e) => setFormDataMutation({ ...formDataMutation, keterangan: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-blue-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans pr-12 transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-2xl shadow-xs transition-all active:scale-98 cursor-pointer text-xs uppercase tracking-wide"
              >
                Kirim Laporan Mutasi
              </button>
            </form>
          </div>

          {/* Historical Logs List */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-950 flex items-center gap-1.5 mb-1">
              <FileText className="h-4 w-4 text-blue-650" />
              Catatan Log Aliran Keluar/Masuk
            </h3>
            <p className="text-xs text-gray-400 mb-6 font-sans">Semua aktivitas supply gudang tercatat secara real-time di database multi-node server.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/70 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                    <th className="p-4">Waktu</th>
                    <th className="p-4">Barang SKU</th>
                    <th className="p-4">Nama Barang</th>
                    <th className="p-4">Tipe</th>
                    <th className="p-4 text-right">Jumlah</th>
                    <th className="p-4">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-55">
                  {logList.slice().reverse().map((lg) => (
                    <tr key={lg.id} className="hover:bg-gray-100/30 transition-colors">
                      <td className="p-4 font-mono text-xs text-gray-400">
                        {new Date(lg.tanggal).toLocaleTimeString("id-ID")}
                      </td>
                      <td className="p-4 font-mono font-bold text-xs text-gray-500">{lg.barangId}</td>
                      <td className="p-4 text-xs font-bold text-gray-900">{lg.barangNama}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          lg.tipe === "Masuk"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-705 text-amber-955"
                        }`}>
                          {lg.tipe === "Masuk" ? <ArrowDownLeft className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                          {lg.tipe}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <span className="font-mono text-xs font-bold text-gray-900 border-b border-gray-200">
                          {lg.jumlah}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-500 font-medium leading-relaxed max-w-[200px] truncate" title={lg.keterangan}>
                        {lg.keterangan}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RAGAM MODAL UNTUK MEMECAH REGISTER BARANG BARU */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-500/20 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-105 shadow-xl max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-950 mb-1 font-sans">Daftarkan Jenis Barang Baru</h3>
            <p className="text-xs text-gray-400 mb-6 font-sans">Tambahkan jenis pakan, obat-obatan, atau alat di gudang pusat peternakan.</p>

            <form onSubmit={handleCreateBarang} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Nama Barang</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pakan Pellet Protein Tinggi"
                  value={formDataBarang.nama}
                  onChange={(e) => setFormDataBarang({ ...formDataBarang, nama: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-150 focus:border-blue-500 rounded-xl outline-hidden text-xs text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Kategori</label>
                  <select
                    value={formDataBarang.kategori}
                    onChange={(e) => setFormDataBarang({ ...formDataBarang, kategori: e.target.value as any })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 font-sans"
                  >
                    <option value="Pakan">Pakan</option>
                    <option value="Obat & Vaksin">Obat & Vaksin</option>
                    <option value="Peralatan">Peralatan</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Unit Satuan</label>
                  <input
                    type="text"
                    placeholder="Kg / Botol / Dosis / Pcs"
                    value={formDataBarang.satuan}
                    onChange={(e) => setFormDataBarang({ ...formDataBarang, satuan: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-850"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Stok Awal Masuk</label>
                  <input
                    type="number"
                    value={formDataBarang.stok}
                    onChange={(e) => setFormDataBarang({ ...formDataBarang, stok: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-850"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Nama Supplier</label>
                  <input
                    type="text"
                    placeholder="PT / Koperasi Tani"
                    value={formDataBarang.supplier}
                    onChange={(e) => setFormDataBarang({ ...formDataBarang, supplier: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-600 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Daftarkan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
