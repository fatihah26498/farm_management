import React, { useState } from "react";
import { Plus, Edit, Trash2, Check, Sparkles, Clipboard, Milk, Activity, ShieldCheck, HeartPulse } from "lucide-react";
import { Ternak, Kandang, ProduksiTernak, JadwalPakan, JenisTernak, KondisiTernak, KondisiKandang, TipeProduksi } from "../types";

interface DashboardKandangProps {
  ternakList: Ternak[];
  onAddTernak: (ternak: Ternak) => void;
  onUpdateTernak: (ternak: Ternak) => void;
  onDeleteTernak: (id: string) => void;
  
  kandangList: Kandang[];
  onUpdateKandang: (kandang: Kandang) => void;
  
  produksiList: ProduksiTernak[];
  onAddProduksi: (prod: ProduksiTernak) => void;
  
  jadwalPakanList: JadwalPakan[];
  onToggleJadwalPakan: (id: string) => void;
  
  pakanList: { id: string; nama: string }[];
  petugasNama: string;
}

export default function DashboardKandang({
  ternakList,
  onAddTernak,
  onUpdateTernak,
  onDeleteTernak,
  kandangList,
  onUpdateKandang,
  produksiList,
  onAddProduksi,
  jadwalPakanList,
  onToggleJadwalPakan,
  pakanList,
  petugasNama
}: DashboardKandangProps) {
  const [activeTab, setActiveTab] = useState<"ternak" | "kandang" | "produksi" | "pakan">("ternak");

  // State for Add/Edit Ternak Form
  const [showTernakModal, setShowTernakModal] = useState(false);
  const [isEditingTernak, setIsEditingTernak] = useState<string | null>(null);
  const [formDataTernak, setFormDataTernak] = useState({
    jenis: "Sapi Perah" as JenisTernak,
    umur: 12,
    berat: 350,
    jumlah: 10,
    kondisi: "Sehat" as KondisiTernak,
    kandangId: "K-01"
  });

  // State for Input Produksi Form
  const [formDataProduksi, setFormDataProduksi] = useState({
    tipe: "Susu" as TipeProduksi,
    jumlah: 50,
    kandangId: "K-01"
  });
  const [produksiFeedback, setProduksiFeedback] = useState("");

  // Submit Ternak Addition/Modification
  const handleTernakSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditingTernak) {
      const existing = ternakList.find((t) => t.id === isEditingTernak);
      if (existing) {
        onUpdateTernak({
          ...existing,
          jenis: formDataTernak.jenis,
          umur: Number(formDataTernak.umur),
          berat: Number(formDataTernak.berat),
          jumlah: Number(formDataTernak.jumlah),
          kondisi: formDataTernak.kondisi,
          kandangId: formDataTernak.kandangId,
          lastUpdated: new Date().toISOString()
        });
      }
    } else {
      const newT: Ternak = {
        id: `T-${Math.floor(Math.random() * 900) + 100}`,
        jenis: formDataTernak.jenis,
        umur: Number(formDataTernak.umur),
        berat: Number(formDataTernak.berat),
        jumlah: Number(formDataTernak.jumlah),
        kondisi: formDataTernak.kondisi,
        kandangId: formDataTernak.kandangId,
        lastUpdated: new Date().toISOString()
      };
      onAddTernak(newT);
    }

    setShowTernakModal(false);
    setIsEditingTernak(null);
  };

  // Trigger edit setup
  const handleEditTernakClick = (t: Ternak) => {
    setIsEditingTernak(t.id);
    setFormDataTernak({
      jenis: t.jenis,
      umur: t.umur,
      berat: t.berat,
      jumlah: t.jumlah,
      kondisi: t.kondisi,
      kandangId: t.kandangId
    });
    setShowTernakModal(true);
  };

  // Submit Produksi harian
  const handleProduksiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProduksiFeedback("");

    if (formDataProduksi.jumlah <= 0) {
      alert("Jumlah produksi harus lebih dari 0.");
      return;
    }

    let satuan: "Liter" | "Butir" | "Kg" | "Ekor" = "Liter";
    if (formDataProduksi.tipe === "Susu") satuan = "Liter";
    else if (formDataProduksi.tipe === "Telur") satuan = "Butir";
    else if (formDataProduksi.tipe === "Daging") satuan = "Kg";
    else satuan = "Ekor";

    const newPr: ProduksiTernak = {
      id: `PR-${Math.floor(Math.random() * 9000) + 1000}`,
      tipe: formDataProduksi.tipe,
      jumlah: Number(formDataProduksi.jumlah),
      satuan: satuan,
      kandangId: formDataProduksi.kandangId,
      tanggal: new Date().toISOString(),
      petugas: petugasNama
    };

    onAddProduksi(newPr);
    setProduksiFeedback("Hasil produksi berhasil diinput dan disinkronkan!");
    setFormDataProduksi((prev) => ({ ...prev, jumlah: 0 }));

    setTimeout(() => setProduksiFeedback(""), 3500);
  };

  // Change Kandang Condition
  const handleKandangKondisiChange = (kandangId: string, kondisi: KondisiKandang) => {
    const cd = kandangList.find((k) => k.id === kandangId);
    if (cd) {
      onUpdateKandang({
        ...cd,
        kondisi: kondisi,
        lastUpdated: new Date().toISOString()
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Role Title block */}
      <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full tracking-wider uppercase">
            Sistem Kandang Aktif
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-gray-950 font-sans tracking-tight mt-1">
            Menu Operasional Petugas Kandang
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Petugas: <strong className="text-emerald-800">{petugasNama}</strong> — Menginput rekam jejak populasi hewan, pakan harian, dan mutasi hasil ternak.
          </p>
        </div>

        {/* Quick Tabs Controller */}
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-xs self-start md:self-center">
          <button
            onClick={() => setActiveTab("ternak")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "ternak" ? "bg-emerald-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Data Ternak
          </button>
          <button
            onClick={() => setActiveTab("kandang")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "kandang" ? "bg-emerald-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Kondisi Kandang
          </button>
          <button
            onClick={() => setActiveTab("produksi")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "produksi" ? "bg-emerald-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Hasil Produksi
          </button>
          <button
            onClick={() => setActiveTab("pakan")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "pakan" ? "bg-emerald-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Jadwal Pakan
          </button>
        </div>
      </div>

      {/* Tab content conditional screens */}

      {/* TAB 1: DATA TERNAK */}
      {activeTab === "ternak" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-950">Kelola Populasi Ternak</h3>
              <p className="text-xs text-gray-400 mt-1">Pencatatan jenis ternak, usia kualifikasi, berat rata-rata kelompok, dan kondisi kesehatan.</p>
            </div>
            <button
              onClick={() => {
                setIsEditingTernak(null);
                setFormDataTernak({
                  jenis: "Sapi Perah",
                  umur: 12,
                  berat: 350,
                  jumlah: 10,
                  kondisi: "Sehat",
                  kandangId: kandangList[0]?.id || "K-01"
                });
                setShowTernakModal(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Tambah Kelompok
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">ID Kelompok</th>
                  <th className="p-4">Jenis Ternak</th>
                  <th className="p-4">Kandang</th>
                  <th className="p-4">Umur (Bulan)</th>
                  <th className="p-4">Rataan Berat</th>
                  <th className="p-4">Jumlah (Ekor)</th>
                  <th className="p-4">Kondisi</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ternakList.map((t) => {
                  const targetK = kandangList.find((k) => k.id === t.kandangId);
                  return (
                    <tr key={t.id} className="hover:bg-gray-100/50 transition-colors">
                      <td className="p-4 font-mono text-xs font-semibold text-gray-900">{t.id}</td>
                      <td className="p-4">
                        <span className="font-semibold text-gray-900 text-xs flex items-center gap-1.5">
                          <Activity className="h-3.5 w-3.5 text-emerald-600" />
                          {t.jenis}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-medium text-gray-600">{targetK ? targetK.nama : t.kandangId}</td>
                      <td className="p-4 text-xs text-gray-700">{t.umur} bln</td>
                      <td className="p-4 text-xs font-mono font-bold text-gray-800">{t.berat} kg</td>
                      <td className="p-4 text-xs font-bold text-gray-950">{t.jumlah} Ekor</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          t.kondisi === "Sehat"
                            ? "bg-emerald-50 text-emerald-700"
                            : t.kondisi === "Pemulihan"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-700"
                        }`}>
                          {t.kondisi}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-1.5">
                          <button
                            onClick={() => handleEditTernakClick(t)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-emerald-700 transition-all cursor-pointer"
                            title="Edit Data Ternak"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("Hapus kelompok ternak ini?")) {
                                onDeleteTernak(t.id);
                              }
                            }}
                            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-red-700 transition-all cursor-pointer"
                            title="Hapus Data Ternak"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: KONDISI KANDANG */}
      {activeTab === "kandang" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-gray-950 mb-1">Status dan Kapasitas Kandang</h3>
            <p className="text-xs text-gray-400 mb-6">Ubah kondisi kebersihan atau perawatan kandang secara berkala setelah pembersihan dilakukan.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kandangList.map((k) => (
              <div key={k.id} className="p-5 border border-gray-100 rounded-2xl bg-slate-50/70 hover:shadow-xs transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-xs text-gray-400 font-semibold">{k.id}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      k.kondisi === "Bersih"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : k.kondisi === "Perawatan"
                        ? "bg-amber-50 text-amber-700 border border-amber-100"
                        : "bg-red-50 text-red-700 border border-red-100"
                    }`}>
                      {k.kondisi}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-950 font-sans tracking-tight leading-snug">{k.nama}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{k.lokasi}</p>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Okupansi Hewan:</span>
                      <span className="font-bold text-gray-900">{k.jumlahTerisi} / {k.kapasitasMax} Ekor</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${Math.min((k.jumlahTerisi / k.kapasitasMax) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* State Updater Actions */}
                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Ubah Status Kondisi:</span>
                  <div className="grid grid-cols-3 gap-1">
                    {(["Bersih", "Perlu Pembersihan", "Perawatan"] as KondisiKandang[]).map((state) => (
                      <button
                        key={state}
                        type="button"
                        onClick={() => handleKandangKondisiChange(k.id, state)}
                        className={`py-1.5 px-1 text-[9px] rounded-lg font-bold border transition-all ${
                          k.kondisi === state
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                            : "bg-white border-gray-150 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {state}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INPUT PRODUKSI */}
      {activeTab === "produksi" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Side */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-950 flex items-center gap-1.5 mb-1">
              <Milk className="h-5 w-5 text-emerald-600" />
              Catat Hasil Produksi
            </h3>
            <p className="text-xs text-gray-400 mb-6">Masukkan hasil panen harian dari komoditas peternakan.</p>

            {produksiFeedback && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-xs font-semibold">
                {produksiFeedback}
              </div>
            )}

            <form onSubmit={handleProduksiSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Jenis Hasil Produksi</label>
                <select
                  value={formDataProduksi.tipe}
                  onChange={(e) => setFormDataProduksi({ ...formDataProduksi, tipe: e.target.value as TipeProduksi })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 transition-all font-sans"
                >
                  <option value="Susu">Susu Sapi (Liter)</option>
                  <option value="Telur">Telur Ayam (Butir)</option>
                  <option value="Daging">Daging (Kg)</option>
                  <option value="Anak Ternak">Anak Ternak Baru (Ekor)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Jumlah Volume Produksi</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formDataProduksi.jumlah}
                  onChange={(e) => setFormDataProduksi({ ...formDataProduksi, jumlah: Number(e.target.value) })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Kandang Sumber</label>
                <select
                  value={formDataProduksi.kandangId}
                  onChange={(e) => setFormDataProduksi({ ...formDataProduksi, kandangId: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans transition-all"
                >
                  {kandangList.map((k) => (
                    <option key={k.id} value={k.id}>{k.nama}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-xs transition-all active:scale-98 cursor-pointer text-xs"
              >
                Kirim Laporan Produksi
              </button>
            </form>
          </div>

          {/* Recent History Table Side */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-950 mb-1">Log Setoran Hasil Produksi</h3>
            <p className="text-xs text-gray-400 mb-6 font-sans">Daftar rekahan produksi yang dimasukkan oleh petugas dan telah disinkronkan ke database server.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/70 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                    <th className="p-4">Tanggal / Waktu</th>
                    <th className="p-4">Kandang</th>
                    <th className="p-4">Komoditas</th>
                    <th className="p-4 text-right">Volume</th>
                    <th className="p-4">Petugas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-55">
                  {produksiList.slice().reverse().map((p) => {
                    const kd = kandangList.find((k) => k.id === p.kandangId);
                    return (
                      <tr key={p.id} className="hover:bg-gray-100/30 transition-colors">
                        <td className="p-4 font-mono text-xs text-gray-450">
                          {new Date(p.tanggal).toLocaleString("id-ID")}
                        </td>
                        <td className="p-4 text-xs font-semibold text-gray-800">{kd ? kd.nama : p.kandangId}</td>
                        <td className="p-4">
                          <span className="text-xs font-bold text-gray-950 flex items-center gap-1">
                            <Milk className="h-3 w-3 text-emerald-800" />
                            {p.tipe}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <span className="font-mono text-xs font-extrabold text-emerald-700 bg-emerald-50 rounded-lg px-2 py-1">
                            {p.jumlah} {p.satuan}
                          </span>
                        </td>
                        <td className="p-4 text-xs text-gray-700 font-medium">{p.petugas}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: JADWAL PEMBERIAN PAKAN */}
      {activeTab === "pakan" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-gray-950 mb-1">Jadwal Pemberian Pakan Kandang</h3>
            <p className="text-xs text-gray-400 mb-6">Tandai jadwal pemberian pakan yang selesai dilakukan untuk melacak asupan gizi pakan harian ternak.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jadwalPakanList.map((jp) => {
              const targetK = kandangList.find((k) => k.id === jp.kandangId);
              const isDone = jp.status === "Selesai";
              return (
                <div key={jp.id} className={`p-5 rounded-2xl border transition-all ${
                  isDone ? "bg-emerald-50/20 border-emerald-100" : "bg-slate-50 border-gray-150"
                }`}>
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-2.5 py-1 bg-white border border-gray-100 rounded-xl text-xs font-extrabold text-gray-700">
                      ⏱ Porsi {jp.waktu}
                    </span>
                    <button
                      onClick={() => onToggleJadwalPakan(jp.id)}
                      className={`p-2 rounded-xl border flex items-center justify-center cursor-pointer transition-all ${
                        isDone 
                          ? "bg-emerald-600 border-emerald-600 hover:bg-emerald-700 text-white shadow-xs" 
                          : "bg-white border-gray-200 hover:bg-gray-50 text-gray-300 hover:text-gray-500"
                      }`}
                      title={isDone ? "Tandai Belum Diberikan" : "Tandai Sudah Selesai"}
                    >
                      <Check className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <h4 className="font-bold text-gray-950 text-sm tracking-tight">{targetK ? targetK.nama : jp.kandangId}</h4>
                  <p className="text-xs font-semibold text-emerald-700 mt-1">Takaran: {jp.jumlahKg} Kg</p>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                    <span>Petugas: <strong className="text-gray-600">{jp.petugas}</strong></span>
                    <span className={`font-bold uppercase ${isDone ? "text-emerald-700" : "text-amber-600"}`}>
                      ● {jp.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL EDIT / ADD TERNAK */}
      {showTernakModal && (
        <div className="fixed inset-0 bg-gray-500/20 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl max-w-lg w-full">
            <h3 className="text-xl font-bold text-gray-950 mb-1 font-sans">
              {isEditingTernak ? "Edit Kelompok Ternak" : "Tambah Kelompok Ternak"}
            </h3>
            <p className="text-xs text-gray-400 mb-6">Pastikan data populasi hewan ditulis secara jelas dan teliti.</p>

            <form onSubmit={handleTernakSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Kandungan Kategori</label>
                  <select
                    value={formDataTernak.jenis}
                    onChange={(e) => setFormDataTernak({ ...formDataTernak, jenis: e.target.value as JenisTernak })}
                    className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans"
                  >
                    <option value="Sapi Perah">Sapi Perah</option>
                    <option value="Sapi Potong">Sapi Potong</option>
                    <option value="Kambing Etawa">Kambing Etawa</option>
                    <option value="Ayam Petelur">Ayam Petelur</option>
                    <option value="Ayam Pedaging">Ayam Pedaging</option>
                    <option value="Bebek">Bebek</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Pilih Kandang</label>
                  <select
                    value={formDataTernak.kandangId}
                    onChange={(e) => setFormDataTernak({ ...formDataTernak, kandangId: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans"
                  >
                    {kandangList.map((k) => (
                      <option key={k.id} value={k.id}>{k.nama}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Umur (Bln)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formDataTernak.umur}
                    onChange={(e) => setFormDataTernak({ ...formDataTernak, umur: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-xl outline-hidden text-xs text-gray-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Rata Berat (Kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    min="1"
                    value={formDataTernak.berat}
                    onChange={(e) => setFormDataTernak({ ...formDataTernak, berat: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-xl outline-hidden text-xs text-gray-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Banyak (Ekor)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formDataTernak.jumlah}
                    onChange={(e) => setFormDataTernak({ ...formDataTernak, jumlah: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-xl outline-hidden text-xs text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Kondisi Kesehatan</label>
                <select
                  value={formDataTernak.kondisi}
                  onChange={(e) => setFormDataTernak({ ...formDataTernak, kondisi: e.target.value as KondisiTernak })}
                  className="w-full px-4 py-3 bg-gray-50/70 hover:bg-gray-50 focus:bg-white border border-gray-100 focus:border-emerald-500 rounded-2xl outline-hidden text-sm text-gray-800 font-sans"
                >
                  <option value="Sehat">Sehat</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Karantina">Karantina</option>
                  <option value="Pemulihan">Pemulihan</option>
                </select>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowTernakModal(false);
                    setIsEditingTernak(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-600 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  {isEditingTernak ? "Simpan Perubahan" : "Tambah Populasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
