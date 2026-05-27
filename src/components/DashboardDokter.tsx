import React, { useState } from "react";
import { Plus, Check, Heart, ShieldAlert, BadgeAlert, Calendar, ClipboardList, Thermometer, Pill } from "lucide-react";
import { RiwayatKesehatan, JadwalVaksin, Ternak, JenisTernak } from "../types";

interface DashboardDokterProps {
  riwayatKesehatanList: RiwayatKesehatan[];
  onAddRiwayatKesehatan: (record: RiwayatKesehatan) => void;
  onUpdateTernakKondisi: (ternakId: string, kondisi: "Sehat" | "Sakit" | "Karantina" | "Pemulihan") => void;
  
  jadwalVaksinList: JadwalVaksin[];
  onAddJadwalVaksin: (vaksin: JadwalVaksin) => void;
  onCompleteVaksin: (id: string) => void;
  
  ternakList: Ternak[];
  dokterNama: string;
}

export default function DashboardDokter({
  riwayatKesehatanList,
  onAddRiwayatKesehatan,
  onUpdateTernakKondisi,
  jadwalVaksinList,
  onAddJadwalVaksin,
  onCompleteVaksin,
  ternakList,
  dokterNama
}: DashboardDokterProps) {
  const [activeTab, setActiveTab] = useState<"riwayat" | "vaksin" | "karantina">("riwayat");

  // Form state for diagnosing animals
  const [showDiagnosaForm, setShowDiagnosaForm] = useState(false);
  const [formDataDiagnosa, setFormDataDiagnosa] = useState({
    ternakId: "",
    diagnosa: "",
    pengobatan: "",
    status: "Karantina" as "Karantina" | "Pemulihan" | "Selesai"
  });
  const [diagnosaFeedback, setDiagnosaFeedback] = useState("");

  // Form state for vaccination
  const [showVaksinForm, setShowVaksinForm] = useState(false);
  const [formDataVaksin, setFormDataVaksin] = useState({
    namaVaksin: "",
    jenisTarget: "Sapi Perah" as JenisTernak | "Semua",
    kandangId: "K-01",
    tanggalVaksin: ""
  });
  const [vaksinFeedback, setVaksinFeedback] = useState("");

  const handleDiagnosaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDiagnosaFeedback("");

    const targetTernakId = formDataDiagnosa.ternakId || (ternakList[0]?.id);
    if (!targetTernakId) {
      alert("Pilih ID kelompok hewan terlebih dahulu.");
      return;
    }

    const tGroup = ternakList.find((t) => t.id === targetTernakId);
    if (!tGroup) return;

    if (!formDataDiagnosa.diagnosa.trim() || !formDataDiagnosa.pengobatan.trim()) {
      alert("Silakan lengkapi diagnosa & pengobatan ternak.");
      return;
    }

    // Create Medical Report
    const newRecord: RiwayatKesehatan = {
      id: `RK-${Math.floor(Math.random() * 900) + 100}`,
      ternakId: tGroup.id,
      jenisTernak: tGroup.jenis,
      diagnosa: formDataDiagnosa.diagnosa.trim(),
      pengobatan: formDataDiagnosa.pengobatan.trim(),
      tanggalPemeriksaan: new Date().toISOString(),
      dokterNama: dokterNama,
      status: formDataDiagnosa.status
    };

    onAddRiwayatKesehatan(newRecord);

    // Automatically update the main livestock group conditional state (e.g. from Sehat to Sakit/Karantina)
    let nextKondisi: "Sehat" | "Sakit" | "Karantina" | "Pemulihan" = "Karantina";
    if (formDataDiagnosa.status === "Selesai") nextKondisi = "Sehat";
    else if (formDataDiagnosa.status === "Pemulihan") nextKondisi = "Pemulihan";

    onUpdateTernakKondisi(tGroup.id, nextKondisi);

    setDiagnosaFeedback("Pemeriksaan medis berhasil dicatat. Status ternak diperbarui globally!");
    setShowDiagnosaForm(false);
    setFormDataDiagnosa({
      ternakId: "",
      diagnosa: "",
      pengobatan: "",
      status: "Karantina"
    });

    setTimeout(() => setDiagnosaFeedback(""), 4000);
  };

  const handleVaksinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVaksinFeedback("");

    if (!formDataVaksin.namaVaksin.trim() || !formDataVaksin.tanggalVaksin) {
      alert("Nama vaksin dan tanggal penjadwalan wajib diisi.");
      return;
    }

    const newV: JadwalVaksin = {
      id: `JV-${Math.floor(Math.random() * 900) + 100}`,
      namaVaksin: formDataVaksin.namaVaksin.trim(),
      jenisTarget: formDataVaksin.jenisTarget,
      kandangId: formDataVaksin.kandangId,
      tanggalVaksin: formDataVaksin.tanggalVaksin,
      status: "Scheduled"
    };

    onAddJadwalVaksin(newV);
    setShowVaksinForm(false);
    setVaksinFeedback("Jadwal vaksin hewan berhasil disinkronkan ke kalender.");
    setFormDataVaksin({
      namaVaksin: "",
      jenisTarget: "Sapi Perah",
      kandangId: "K-01",
      tanggalVaksin: ""
    });

    setTimeout(() => setVaksinFeedback(""), 4000);
  };

  // Determine current active animal distress metrics
  const sickTernakCount = ternakList.filter(t => t.kondisi === "Sakit" || t.kondisi === "Karantina").reduce((acc, cr) => acc + cr.jumlah, 0);
  const totalTernakCount = ternakList.reduce((acc, cr) => acc + cr.jumlah, 0);

  return (
    <div className="space-y-6">
      
      {/* Vet Role Title Block */}
      <div className="p-6 bg-purple-50 rounded-3xl border border-purple-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-purple-100 text-purple-800 rounded-full tracking-wider uppercase">
            Departemen Kesehatan Hewan
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-gray-950 font-sans tracking-tight mt-1">
            Menu Operasional Dokter Hewan (MediCenter)
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Dokter Utama: <strong className="text-purple-800">{dokterNama}</strong> — Memantau diagnosa infeksi, mengontrol obat cacing, dan mengkoordinasi vaksin massal.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-xs self-start md:self-center">
          <button
            onClick={() => setActiveTab("riwayat")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "riwayat" ? "bg-purple-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Pemeriksaan Medis (Diagnosa)
          </button>
          <button
            onClick={() => setActiveTab("vaksin")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "vaksin" ? "bg-purple-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Jadwal Vaksinasi
          </button>
          <button
            onClick={() => setActiveTab("karantina")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "karantina" ? "bg-purple-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-950"
            }`}
          >
            Karantina Isolasi ({ternakList.filter(t => t.kondisi === "Karantina" || t.kondisi === "Sakit").length} kelompok)
          </button>
        </div>
      </div>

      {/* Veterinarian Quick Stat Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className="p-3 rounded-xl bg-red-50 text-red-700">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">Ternak Sakit/Isolasi</span>
            <span className="text-md font-extrabold text-red-600">{sickTernakCount} Ekor <span className="text-xs font-normal text-gray-500">({((sickTernakCount / totalTernakCount) * 100).toFixed(1)}% dari total)</span></span>
          </div>
        </div>

        <div className="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-700">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">Jadwal Vaksin Aktif</span>
            <span className="text-md font-extrabold text-purple-700">{jadwalVaksinList.filter(j => j.status === "Scheduled").length} Agenda</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">Rata Kesehatan Global</span>
            <span className="text-md font-extrabold text-emerald-600">
              {(((totalTernakCount - sickTernakCount) / totalTernakCount) * 100).toFixed(1)}% Prima
            </span>
          </div>
        </div>
      </div>

      {/* Feedback status */}
      {diagnosaFeedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold">
          {diagnosaFeedback}
        </div>
      )}
      {vaksinFeedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold">
          {vaksinFeedback}
        </div>
      )}

      {/* TAB 1: PEMERIKSAAN MEDIS DIAGNOSA */}
      {activeTab === "riwayat" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-1.5">
                <ClipboardList className="h-5 w-5 text-purple-600" />
                Catatan Medik (Rekam Medis)
              </h3>
              <p className="text-xs text-gray-400 mt-1">Laporan harian kondisi kesehatan, indikasi demam mulut dan kuku, obat cacing massal.</p>
            </div>

            <button
              onClick={() => setShowDiagnosaForm(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="h-4 w-4" /> Input Hasil Periksa
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 text-gray-450 text-[10px] font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4">Tanggal Periksa</th>
                  <th className="p-4">ID Kelompok</th>
                  <th className="p-4">Jenis Ternak</th>
                  <th className="p-4">Diagnosa Dokter</th>
                  <th className="p-4">Terapi / Pengobatan</th>
                  <th className="p-4">Dokter</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {riwayatKesehatanList.slice().reverse().map((rk) => (
                  <tr key={rk.id} className="hover:bg-gray-100/30 transition-colors">
                    <td className="p-4 font-mono text-xs text-gray-450">
                      {new Date(rk.tanggalPemeriksaan).toLocaleDateString("id-ID")}
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-gray-800">{rk.ternakId}</td>
                    <td className="p-4 text-xs font-medium text-gray-600">{rk.jenisTernak}</td>
                    <td className="p-4">
                      <span className="font-bold text-gray-950 text-xs flex items-center gap-1 text-red-800">
                        <Thermometer className="h-3.5 w-3.5 text-red-500" />
                        {rk.diagnosa}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-500 leading-relaxed font-sans max-w-[280px] truncate" title={rk.pengobatan}>
                      {rk.pengobatan}
                    </td>
                    <td className="p-4 text-xs font-medium text-gray-750">{rk.dokterNama}</td>
                    <td className="p-4">
                      <div className="flex justify-center">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          rk.status === "Selesai"
                            ? "bg-emerald-50 text-emerald-700"
                            : rk.status === "Pemulihan"
                            ? "bg-amber-50 text-amber-705 text-amber-900"
                            : "bg-purple-50 text-purple-750 text-purple-900"
                        }`}>
                          {rk.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: JADWAL VAKSINASI */}
      {activeTab === "vaksin" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-1.5">
                <Pill className="h-5 w-5 text-purple-600" />
                Kalender Penjadwalan Vaksinasi
              </h3>
              <p className="text-xs text-gray-400 mt-1">Manajemen imunisasi pencegahan virus menular flu burung dan penyakit kuku mulut.</p>
            </div>

            <button
              onClick={() => setShowVaksinForm(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="h-4 w-4" /> Susun Jadwal Baru
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {jadwalVaksinList.map((v) => {
              const isDone = v.status === "Completed";
              return (
                <div key={v.id} className={`p-5 rounded-2xl border transition-all ${
                  isDone ? "bg-emerald-50/10 border-emerald-100" : "bg-slate-50 border-gray-150"
                }`}>
                  <div className="flex justify-between items-start mb-4">
                    <span className="p-1 px-2.5 bg-white shadow-xs border border-gray-100 rounded-lg text-xs font-bold text-gray-400">
                      📅 {v.tanggalVaksin}
                    </span>

                    {!isDone && (
                      <button
                        onClick={() => onCompleteVaksin(v.id)}
                        className="p-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-xs transition-all cursor-pointer"
                        title="Tandai Vaksinasi Selesai"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h4 className="font-extrabold text-gray-950 text-xs font-sans tracking-tight">{v.namaVaksin}</h4>
                  
                  <div className="mt-3 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-50 rounded-md px-2 py-0.5">
                      Target: {v.jenisTarget}
                    </span>
                    <span className="text-[10px] block text-gray-400 font-medium">Kandang: {v.kandangId}</span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 text-right">
                    <span className={`text-[10px] font-bold ${isDone ? "text-emerald-700" : "text-amber-600"}`}>
                      ● {isDone ? "Selesai Divaksin" : "Belum / Scheduled"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MONITOR KARANTINA */}
      {activeTab === "karantina" && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-gray-950 mb-1">Daftar Pengawasan Isolasi (Karantina)</h3>
            <p className="text-xs text-gray-400 mb-6">Kelompok ternak yang sakit diisolasi agar penularan tidak menyebar ke kandang utama.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ternakList.filter((item) => item.kondisi === "Karantina" || item.kondisi === "Sakit").map((isolated) => (
              <div key={isolated.id} className="p-5 border border-red-100 rounded-2xl bg-red-50/10 hover:shadow-xs transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-mono font-bold text-gray-400">ID: {isolated.id}</span>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    isolated.kondisi === "Sakit" ? "bg-red-100 text-red-800" : "bg-purple-100 text-purple-800"
                  }`}>
                    <BadgeAlert className="h-3 w-3" /> {isolated.kondisi}
                  </span>
                </div>

                <h4 className="font-bold text-gray-950 text-sm font-sans">{isolated.jenis}</h4>
                <p className="text-xs text-gray-500 mt-1">Isolasi di Kandang: <strong>K-05 (Karantina Medik)</strong></p>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-red-100/30 text-xs">
                  <div>
                    <span className="text-gray-400 block font-medium">Populasi:</span>
                    <strong className="text-gray-900">{isolated.jumlah} Ekor</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-medium">Bobot Sapi:</span>
                    <strong className="text-gray-900">{isolated.berat} Kg</strong>
                  </div>
                </div>

                {/* Operations */}
                <div className="mt-6 pt-4 border-t border-gray-100 flex gap-2">
                  <button
                    onClick={() => {
                      if (confirm("Pindahkan status ternak ini ke Pemulihan?")) {
                        onUpdateTernakKondisi(isolated.id, "Pemulihan");
                        onAddRiwayatKesehatan({
                          id: `RK-${Math.floor(Math.random() * 900) + 100}`,
                          ternakId: isolated.id,
                          jenisTernak: isolated.jenis,
                          diagnosa: "Kondisi sangat membaik, dipindahkan ke tahap pemulihan",
                          pengobatan: "Vitamin pasca-gejala sakit, pemberian konsentrat penuh",
                          tanggalPemeriksaan: new Date().toISOString(),
                          dokterNama: dokterNama,
                          status: "Pemulihan"
                        });
                      }
                    }}
                    className="flex-1 bg-white hover:bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800 py-2 rounded-xl text-center cursor-pointer transition-all"
                  >
                    Set Pemulihan
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Nyatakan ternak ini Sembuh Total dan kembalikan ke kandang utama?")) {
                        onUpdateTernakKondisi(isolated.id, "Sehat");
                        onAddRiwayatKesehatan({
                          id: `RK-${Math.floor(Math.random() * 900) + 100}`,
                          ternakId: isolated.id,
                          jenisTernak: isolated.jenis,
                          diagnosa: "Hewan sembuh total tanpa sisa sekresi PMK/Virus",
                          pengobatan: "Dinyatakan Sehat oleh Dokter. Selesai Isolasi.",
                          tanggalPemeriksaan: new Date().toISOString(),
                          dokterNama: dokterNama,
                          status: "Selesai"
                        });
                      }
                    }}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-2 rounded-xl text-center cursor-pointer transition-all"
                  >
                    Nyatakan Sembuh
                  </button>
                </div>
              </div>
            ))}

            {ternakList.filter((item) => item.kondisi === "Karantina" || item.kondisi === "Sakit").length === 0 && (
              <div className="col-span-1 md:col-span-3 text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <Heart className="h-8 w-8 text-emerald-500 mx-auto mb-2 animate-pulse" />
                <h4 className="font-bold text-gray-800 text-xs">Semua Hewan Sehat Prima</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Tidak ada hewan terdaftar di bangsal karantina saat ini.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL / POPUP: INPUT DIAGNOSA MEDIS */}
      {showDiagnosaForm && (
        <div className="fixed inset-0 bg-gray-500/20 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl max-w-lg w-full">
            <h3 className="text-lg font-bold text-gray-950 mb-1 font-sans">Input Rekam Periksaan Medis</h3>
            <p className="text-xs text-gray-400 mb-6 font-sans">Tambahkan diagnosa penyakit dan tindakan medis pada ternak yang diobservasi.</p>

            <form onSubmit={handleDiagnosaSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Pilih Kelompok Ternak Target</label>
                <select
                  value={formDataDiagnosa.ternakId}
                  onChange={(e) => setFormDataDiagnosa({ ...formDataDiagnosa, ternakId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 hover:bg-gray-55 border border-gray-150 rounded-xl text-xs font-medium text-gray-800 font-sans"
                >
                  <option value="">-- Pilih Id Ternak --</option>
                  {ternakList.map((t) => (
                    <option key={t.id} value={t.id}>[{t.id}] {t.jenis} - Sisa: {t.jumlah} (Kondisi: {t.kondisi})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Hasil Diagnosa Penyakit / Keluhan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gejala PMK, Scabies Kaki, perut kembung"
                  value={formDataDiagnosa.diagnosa}
                  onChange={(e) => setFormDataDiagnosa({ ...formDataDiagnosa, diagnosa: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 focus:bg-white border border-gray-150 rounded-2xl text-xs font-sans outline-hidden text-gray-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Tindakan Medis / Resep Obat</label>
                <textarea
                  required
                  placeholder="Sebutkan salep, obat minum, drench, atau antibiotik..."
                  rows={2}
                  value={formDataDiagnosa.pengobatan}
                  onChange={(e) => setFormDataDiagnosa({ ...formDataDiagnosa, pengobatan: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 focus:bg-white border border-gray-150 rounded-2xl text-xs font-sans outline-hidden text-gray-800 resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Status Ruang Observasi</label>
                <select
                  value={formDataDiagnosa.status}
                  onChange={(e) => setFormDataDiagnosa({ ...formDataDiagnosa, status: e.target.value as any })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 font-sans"
                >
                  <option value="Karantina">Karantina Isolasi Medik (Pindah K-05)</option>
                  <option value="Pemulihan">Pemulihan (Pantau Berkala)</option>
                  <option value="Selesai">Sehat Walafiat (Normal)</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowDiagnosaForm(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-650 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Simpan Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL / POPUP: JADWAL VAKSIN BARU */}
      {showVaksinForm && (
        <div className="fixed inset-0 bg-gray-500/20 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-950 mb-1 font-sans">Susun Jadwal Imunisasi Baru</h3>
            <p className="text-xs text-gray-400 mb-6 font-sans">Jadwalkan program pemberantasan virus PMK dsb.</p>

            <form onSubmit={handleVaksinSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Nama Vaksinasi / Agenda</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Booster Vaksin Flu Burung Tahap 2"
                  value={formDataVaksin.namaVaksin}
                  onChange={(e) => setFormDataVaksin({ ...formDataVaksin, namaVaksin: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl text-xs text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Jenis Target Hewan</label>
                  <select
                    value={formDataVaksin.jenisTarget}
                    onChange={(e) => setFormDataVaksin({ ...formDataVaksin, jenisTarget: e.target.value as any })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 font-sans"
                  >
                    <option value="Semua">Semua Jenis</option>
                    <option value="Sapi Perah">Sapi Perah</option>
                    <option value="Sapi Potong">Sapi Potong</option>
                    <option value="Kambing Etawa">Kambing Etawa</option>
                    <option value="Ayam Petelur">Ayam Petelur</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide font-sans">Target Kandang</label>
                  <select
                    value={formDataVaksin.kandangId}
                    onChange={(e) => setFormDataVaksin({ ...formDataVaksin, kandangId: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 font-sans"
                  >
                    <option value="K-01">Kandang Sapi Perah A</option>
                    <option value="K-02">Kandang Sapi Potong B</option>
                    <option value="K-03">Kandang Ayam Petelur C</option>
                    <option value="K-04">Kandang Kambing D</option>
                    <option value="K-05">Kandang Karantina Medik</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 uppercase tracking-wide">Tanggal Pelaksanaan</label>
                <input
                  type="date"
                  required
                  value={formDataVaksin.tanggalVaksin}
                  onChange={(e) => setFormDataVaksin({ ...formDataVaksin, tanggalVaksin: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl text-xs text-gray-800 font-mono"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowVaksinForm(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-600 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Simpan Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
