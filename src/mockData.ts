import {
  User,
  Ternak,
  Kandang,
  Pakan,
  JadwalPakan,
  BarangGudang,
  LogGudang,
  RiwayatKesehatan,
  JadwalVaksin,
  ProduksiTernak,
  Notifikasi,
  DistributedNode,
  SyncLog
} from "./types";

export const INITIAL_USERS: User[] = [
  { id: "U-001", username: "admin", fullName: "Budi Santoso (Admin)", role: "admin", nodeId: "node-java-01" },
  { id: "U-002", username: "kandang", fullName: "Andi Wijaya (Petugas Kandang)", role: "petugas_kandang", nodeId: "node-java-01" },
  { id: "U-003", username: "gudang", fullName: "Siti Rahma (Petugas Gudang)", role: "petugas_gudang", nodeId: "node-sumatra-02" },
  { id: "U-004", username: "dokter", fullName: "Drh. Faisal Rizal (Dokter Hewan)", role: "dokter_hewan", nodeId: "node-sulawesi-03" },
  { id: "U-005", username: "owner", fullName: "H. Pratama Putra (Owner)", role: "owner", nodeId: "node-java-01" }
];

export const INITIAL_KANDANG: Kandang[] = [
  { id: "K-01", nama: "Kandang Sapi Perah A", kapasitasMax: 50, jumlahTerisi: 42, kondisi: "Bersih", lokasi: "Sektor Barat - Malang", lastUpdated: "2026-05-27T02:30:00Z" },
  { id: "K-02", nama: "Kandang Sapi Potong B", kapasitasMax: 40, jumlahTerisi: 35, kondisi: "Bersih", lokasi: "Sektor Timur - Malang", lastUpdated: "2026-05-27T03:15:00Z" },
  { id: "K-03", nama: "Kandang Ayam Petelur C", kapasitasMax: 1000, jumlahTerisi: 850, kondisi: "Perlu Pembersihan", lokasi: "Sektor Utara - Malang", lastUpdated: "2026-05-26T18:00:00Z" },
  { id: "K-04", nama: "Kandang Kambing D", kapasitasMax: 80, jumlahTerisi: 65, kondisi: "Perawatan", lokasi: "Sektor Selatan - Malang", lastUpdated: "2026-05-27T01:00:00Z" },
  { id: "K-05", nama: "Kandang Karantina Medik", kapasitasMax: 15, jumlahTerisi: 6, kondisi: "Bersih", lokasi: "Klinik Utama - Malang", lastUpdated: "2026-05-27T04:00:00Z" }
];

export const INITIAL_TERNAK: Ternak[] = [
  { id: "T-01", jenis: "Sapi Perah", umur: 24, berat: 480, jumlah: 12, kondisi: "Sehat", kandangId: "K-01", lastUpdated: "2026-05-27T02:30:00Z" },
  { id: "T-02", jenis: "Sapi Perah", umur: 18, berat: 410, jumlah: 20, kondisi: "Sehat", kandangId: "K-01", lastUpdated: "2026-05-27T02:30:00Z" },
  { id: "T-03", jenis: "Sapi Perah", umur: 30, berat: 520, jumlah: 10, kondisi: "Sehat", kandangId: "K-01", lastUpdated: "2026-05-27T02:30:00Z" },
  { id: "T-04", jenis: "Sapi Potong", umur: 14, berat: 390, jumlah: 15, kondisi: "Sehat", kandangId: "K-02", lastUpdated: "2026-05-27T03:15:00Z" },
  { id: "T-05", jenis: "Sapi Potong", umur: 20, berat: 550, jumlah: 18, kondisi: "Pemulihan", kandangId: "K-02", lastUpdated: "2026-05-27T03:15:00Z" },
  { id: "T-06", jenis: "Sapi Potong", umur: 15, berat: 420, jumlah: 2, kondisi: "Sakit", kandangId: "K-05", lastUpdated: "2026-05-27T04:00:00Z" }, // Sakit di kandang karantina
  { id: "T-07", jenis: "Ayam Petelur", umur: 8, berat: 2.1, jumlah: 850, kondisi: "Sehat", kandangId: "K-03", lastUpdated: "2026-05-26T18:00:00Z" },
  { id: "T-08", jenis: "Kambing Etawa", umur: 12, berat: 45, jumlah: 61, kondisi: "Sehat", kandangId: "K-04", lastUpdated: "2026-05-27T01:00:00Z" },
  { id: "T-09", jenis: "Kambing Etawa", umur: 9, berat: 38, jumlah: 4, kondisi: "Karantina", kandangId: "K-05", lastUpdated: "2026-05-27T04:00:00Z" } // Karantina di kandang karantina
];

export const INITIAL_PAKAN: Pakan[] = [
  { id: "P-01", nama: "Konsentrat Sapi Perah Premium", stokKg: 1250, minStokKg: 200, tipe: "Pakan Konsentrat", lastSupplied: "2026-05-25T10:00:00Z" },
  { id: "P-02", nama: "Silase Jagung Fermentasi", stokKg: 3400, minStokKg: 500, tipe: "Silase", lastSupplied: "2026-05-24T08:30:00Z" },
  { id: "P-03", nama: "Hijauan Rumput Gajah Segar", stokKg: 150, minStokKg: 300, tipe: "Hijauan", lastSupplied: "2026-05-26T16:00:00Z" }, // WARNING: Low stock!
  { id: "P-04", nama: "Pelet Ayam Petelur Gold", stokKg: 85, minStokKg: 150, tipe: "Pakan Butiran", lastSupplied: "2026-05-20T11:00:00Z" } // WARNING: Low stock!
];

export const INITIAL_JADWAL_PAKAN: JadwalPakan[] = [
  { id: "JP-01", kandangId: "K-01", pakanId: "P-01", waktu: "Pagi", jumlahKg: 120, status: "Selesai", petugas: "Andi Wijaya" },
  { id: "JP-02", kandangId: "K-01", pakanId: "P-02", waktu: "Siang", jumlahKg: 200, status: "Selesai", petugas: "Andi Wijaya" },
  { id: "JP-03", kandangId: "K-01", pakanId: "P-03", waktu: "Sore", jumlahKg: 150, status: "Belum", petugas: "Andi Wijaya" },
  { id: "JP-04", kandangId: "K-02", pakanId: "P-02", waktu: "Pagi", jumlahKg: 150, status: "Selesai", petugas: "Andi Wijaya" },
  { id: "JP-05", kandangId: "K-02", pakanId: "P-03", waktu: "Sore", jumlahKg: 120, status: "Belum", petugas: "Andi Wijaya" },
  { id: "JP-06", kandangId: "K-03", pakanId: "P-04", waktu: "Pagi", jumlahKg: 80, status: "Selesai", petugas: "Andi Wijaya" },
  { id: "JP-07", kandangId: "K-03", pakanId: "P-04", waktu: "Sore", jumlahKg: 80, status: "Belum", petugas: "Andi Wijaya" }
];

export const INITIAL_BARANG_GUDANG: BarangGudang[] = [
  { id: "BG-01", nama: "Konsentrat Sapi Perah Premium", kategori: "Pakan", stok: 1250, satuan: "Kg", supplier: "PT Sinergi Pakan Nusantara" },
  { id: "BG-02", nama: "Silase Jagung Fermentasi", kategori: "Pakan", stok: 3400, satuan: "Kg", supplier: "CV Tani Subur Makmur" },
  { id: "BG-03", nama: "Hijauan Rumput Gajah Segar", kategori: "Pakan", stok: 150, satuan: "Kg", supplier: "Kelompok Tani Rejo" },
  { id: "BG-04", nama: "Pelet Ayam Petelur Gold", kategori: "Pakan", stok: 85, satuan: "Kg", supplier: "PT Charoen Feed" },
  { id: "BG-05", nama: "Vaksin PMK (Aftosa)", kategori: "Obat & Vaksin", stok: 150, satuan: "Dosis", supplier: "Dinas Peternakan & Biowet" },
  { id: "BG-06", nama: "Antibiotik Tetrasiklin 10%", kategori: "Obat & Vaksin", stok: 45, satuan: "Botol", supplier: "PT Medion Farma" },
  { id: "BG-07", nama: "Earmark Plastik + Aplikator", kategori: "Peralatan", stok: 250, satuan: "Pcs", supplier: "UD Alat Ternak Jaya" },
  { id: "BG-08", nama: "Disinfektan Kandang Citrosant", kategori: "Obat & Vaksin", stok: 18, satuan: "Liter", supplier: "PT Medion Farma" }
];

export const INITIAL_LOG_GUDANG: LogGudang[] = [
  { id: "LG-01", barangId: "BG-01", barangNama: "Konsentrat Sapi Perah Premium", tipe: "Masuk", jumlah: 2000, keterangan: "Penerimaan PO #9910 dari PT Sinergi", tanggal: "2026-05-25T10:00:00Z", petugas: "Siti Rahma" },
  { id: "LG-02", barangId: "BG-01", barangNama: "Konsentrat Sapi Perah Premium", tipe: "Keluar", jumlah: 120, keterangan: "Distribusi Pakan Pagi Kandang K-01", tanggal: "2026-05-27T01:30:00Z", petugas: "Siti Rahma" },
  { id: "LG-03", barangId: "BG-04", barangNama: "Pelet Ayam Petelur Gold", tipe: "Keluar", jumlah: 80, keterangan: "Distribusi Pakan Pagi Kandang K-03", tanggal: "2026-05-27T01:45:00Z", petugas: "Siti Rahma" },
  { id: "LG-04", barangId: "BG-05", barangNama: "Vaksin PMK (Aftosa)", tipe: "Masuk", jumlah: 150, keterangan: "Bantuan Hibah Pemerintah Malangs", tanggal: "2026-05-26T09:00:00Z", petugas: "Siti Rahma" },
  { id: "LG-05", barangId: "BG-08", barangNama: "Disinfektan Kandang Citrosant", tipe: "Keluar", jumlah: 5, keterangan: "Penyemprotan mingguan Kandang K-03", tanggal: "2026-05-26T14:00:00Z", petugas: "Siti Rahma" }
];

export const INITIAL_RIWAYAT_KESEHATAN: RiwayatKesehatan[] = [
  { id: "RK-01", ternakId: "T-06", jenisTernak: "Sapi Potong", diagnosa: "Gejala PMK Ringan (Demam & Lesu)", pengobatan: "Pemberian antipiretik, vitamin B12, semprot disinfektan kuku, dan karantina mandiri", tanggalPemeriksaan: "2026-05-25T08:00:00Z", dokterNama: "Drh. Faisal Rizal", status: "Karantina" },
  { id: "RK-02", ternakId: "T-09", jenisTernak: "Kambing Etawa", diagnosa: "Scabies / Kurap Kaki Depan", pengobatan: "Suntikan Ivermectin 0.5cc & salep belerang topikal", tanggalPemeriksaan: "2026-05-26T10:30:00Z", dokterNama: "Drh. Faisal Rizal", status: "Karantina" },
  { id: "RK-03", ternakId: "T-05", jenisTernak: "Sapi Potong", diagnosa: "Kembung Ringan (Timpani)", pengobatan: "Pemberian minyak angin, pemberian drench anti-bloat 100ml, jalan perlahan", tanggalPemeriksaan: "2026-05-23T11:00:00Z", dokterNama: "Drh. Faisal Rizal", status: "Pemulihan" }
];

export const INITIAL_JADWAL_VAKSIN: JadwalVaksin[] = [
  { id: "JV-01", namaVaksin: "Booster Vaksin PMK (Sapi)", jenisTarget: "Sapi Perah", kandangId: "K-01", tanggalVaksin: "2026-05-29", status: "Scheduled" },
  { id: "JV-02", namaVaksin: "Vaksin AI G7 (Flu Burung)", jenisTarget: "Ayam Petelur", kandangId: "K-03", tanggalVaksin: "2026-05-28", status: "Scheduled" },
  { id: "JV-03", namaVaksin: "Vaksin Antraks Tahunan", jenisTarget: "Semua", kandangId: "K-02", tanggalVaksin: "2026-05-24", status: "Completed" },
  { id: "JV-04", namaVaksin: "Obat Cacing Massal Kambing", jenisTarget: "Kambing Etawa", kandangId: "K-04", tanggalVaksin: "2026-05-26", status: "Completed" }
];

export const INITIAL_PRODUKSI: ProduksiTernak[] = [
  // 3 Hari terakhir produksi Susu Sapi (Arahkan tren naik turun)
  { id: "PR-01", tipe: "Susu", jumlah: 380, satuan: "Liter", kandangId: "K-01", tanggal: "2026-05-25T11:00:00Z", petugas: "Andi Wijaya" },
  { id: "PR-02", tipe: "Susu", jumlah: 395, satuan: "Liter", kandangId: "K-01", tanggal: "2026-05-26T11:00:00Z", petugas: "Andi Wijaya" },
  { id: "PR-03", tipe: "Susu", jumlah: 350, satuan: "Liter", kandangId: "K-01", tanggal: "2026-05-27T10:30:00Z", petugas: "Andi Wijaya" }, // Terjadi penurunan!

  // Produksi Telur Ayam harian
  { id: "PR-04", tipe: "Telur", jumlah: 780, satuan: "Butir", kandangId: "K-03", tanggal: "2026-05-25T15:00:00Z", petugas: "Andi Wijaya" },
  { id: "PR-05", tipe: "Telur", jumlah: 790, satuan: "Butir", kandangId: "K-03", tanggal: "2026-05-26T15:00:00Z", petugas: "Andi Wijaya" },
  { id: "PR-06", tipe: "Telur", jumlah: 810, satuan: "Butir", kandangId: "K-03", tanggal: "2026-05-27T14:45:00Z", petugas: "Andi Wijaya" },

  // Daging & Anak Ternak
  { id: "PR-07", tipe: "Daging", jumlah: 450, satuan: "Kg", kandangId: "K-02", tanggal: "2026-05-20T17:00:00Z", petugas: "Andi Wijaya" },
  { id: "PR-08", tipe: "Anak Ternak", jumlah: 3, satuan: "Ekor", kandangId: "K-01", tanggal: "2026-05-24T09:00:00Z", petugas: "Andi Wijaya" }
];

export const INITIAL_NOTIFIKASI: Notifikasi[] = [
  { id: "N-01", tipe: "danger", pesan: "Stok Pelet Ayam Petelur Gold di Gudang menipis (Sisa 85 Kg). Segera lakukan pemesanan ulang!", tanggal: "2026-05-27T03:00:00Z", dibaca: false },
  { id: "N-02", tipe: "warning", pesan: "Ada 2 ekor ternak yang sedang diisolasi di Klinik Utama karena terjangkit gejala sakit.", tanggal: "2026-05-27T04:10:00Z", dibaca: false },
  { id: "N-03", tipe: "info", pesan: "Jadwal Booster Vaksin PMK untuk Kandang Sapi Perah A dijadwalkan lusa (29 Mei 2026).", tanggal: "2026-05-27T04:20:00Z", dibaca: true },
  { id: "N-04", tipe: "danger", pesan: "Laporan harian: Hasil produksi susu segar menurun signifikan dari 395 L menjadi 350 L hari ini.", tanggal: "2026-05-27T04:30:00Z", dibaca: false }
];

export const INITIAL_NODES: DistributedNode[] = [
  { id: "node-java-01", nama: "Node-Jawa-01 (Merbabu Hub)", lokasi: "Malang, Jawa Timur", latencyMs: 12, status: "ONLINE", lastHeartbeat: "2026-05-27T04:40:00Z", replicatedRecords: 2470 },
  { id: "node-sumatra-02", nama: "Node-Sumatra-02 (Bukit Barisan)", lokasi: "Lampung, Sumatera", latencyMs: 45, status: "ONLINE", lastHeartbeat: "2026-05-27T04:39:50Z", replicatedRecords: 2470 },
  { id: "node-sulawesi-03", nama: "Node-Sulawesi-03 (Celebes Edge)", lokasi: "Makassar, Sulawesi Selatan", latencyMs: 60, status: "ONLINE", lastHeartbeat: "2026-05-27T04:39:45Z", replicatedRecords: 2470 },
  { id: "node-backup-04", nama: "Node-Backup-04 (DRS Cloud)", lokasi: "Jakarta Data Center", latencyMs: 8, status: "ONLINE", lastHeartbeat: "2026-05-27T04:40:02Z", replicatedRecords: 2470 }
];

export const INITIAL_SYNCLOGS: SyncLog[] = [
  { id: "SL-01", timestamp: "2026-05-27T04:38:00Z", sourceNode: "Node-Jawa-01 (Merbabu Hub)", targetNode: "Node-Sumatra-02 (Bukit Barisan)", action: "Gossip Protocol (Mutasi Gudang & Ternak)", status: "SUCCESS", recordsCount: 4 },
  { id: "SL-02", timestamp: "2026-05-27T04:39:00Z", sourceNode: "Node-Sulawesi-03 (Celebes Edge)", targetNode: "Node-Jawa-01 (Merbabu Hub)", action: "Replication (Kesehatan Ternak)", status: "SUCCESS", recordsCount: 1 },
  { id: "SL-03", timestamp: "2026-05-27T04:40:05Z", sourceNode: "Node-Jawa-01 (Merbabu Hub)", targetNode: "Node-Backup-04 (DRS Cloud)", action: "State Machine Replication (Produksi & Log)", status: "SUCCESS", recordsCount: 3 }
];
