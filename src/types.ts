export type Role = "admin" | "petugas_kandang" | "petugas_gudang" | "dokter_hewan" | "owner";

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  nodeId: string; // The distributed database node this user is connected to
}

export type KondisiTernak = "Sehat" | "Sakit" | "Karantina" | "Pemulihan";
export type JenisTernak = "Sapi Perah" | "Sapi Potong" | "Kambing Etawa" | "Ayam Petelur" | "Ayam Pedaging" | "Bebek";

export interface Ternak {
  id: string;
  jenis: JenisTernak;
  umur: number; // in months
  berat: number; // in kg
  jumlah: number; // in tails (ekor)
  kondisi: KondisiTernak;
  kandangId: string;
  lastUpdated: string;
}

export type KondisiKandang = "Bersih" | "Perlu Pembersihan" | "Perawatan" | "Sangat Kotor";

export interface Kandang {
  id: string;
  nama: string;
  kapasitasMax: number;
  jumlahTerisi: number;
  kondisi: KondisiKandang;
  lokasi: string;
  lastUpdated: string;
}

export interface Pakan {
  id: string;
  nama: string;
  stokKg: number;
  minStokKg: number; // threshold for alerts
  tipe: "Pakan Konsentrat" | "Silase" | "Hijauan" | "Pakan Butiran";
  lastSupplied: string;
}

export interface JadwalPakan {
  id: string;
  kandangId: string;
  pakanId: string;
  waktu: "Pagi" | "Siang" | "Sore";
  jumlahKg: number;
  status: "Selesai" | "Belum";
  petugas: string;
}

export interface BarangGudang {
  id: string;
  nama: string;
  kategori: "Pakan" | "Obat & Vaksin" | "Peralatan" | "Lain-lain";
  stok: number;
  satuan: string;
  supplier: string;
}

export interface LogGudang {
  id: string;
  barangId: string;
  barangNama: string;
  tipe: "Masuk" | "Keluar";
  jumlah: number;
  keterangan: string;
  tanggal: string;
  petugas: string;
}

export interface RiwayatKesehatan {
  id: string;
  ternakId: string;
  jenisTernak: JenisTernak;
  diagnosa: string;
  pengobatan: string;
  tanggalPemeriksaan: string;
  dokterNama: string;
  status: "Pemulihan" | "Selesai" | "Karantina";
}

export interface JadwalVaksin {
  id: string;
  namaVaksin: string;
  jenisTarget: JenisTernak | "Semua";
  kandangId: string;
  tanggalVaksin: string;
  status: "Scheduled" | "Completed" | "Overdue";
}

export type TipeProduksi = "Susu" | "Telur" | "Daging" | "Anak Ternak";

export interface ProduksiTernak {
  id: string;
  tipe: TipeProduksi;
  jumlah: number; // liters, pieces, kg, tails
  satuan: "Liter" | "Butir" | "Kg" | "Ekor";
  kandangId: string;
  tanggal: string;
  petugas: string;
}

export interface Notifikasi {
  id: string;
  tipe: "warning" | "info" | "success" | "danger";
  pesan: string;
  tanggal: string;
  dibaca: boolean;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  sourceNode: string;
  targetNode: string;
  action: string;
  status: "SUCCESS" | "SYNCING" | "FAILED";
  recordsCount: number;
}

export interface DistributedNode {
  id: string;
  nama: string;
  lokasi: string;
  latencyMs: number;
  status: "ONLINE" | "OFFLINE" | "PARTITIONED";
  lastHeartbeat: string;
  replicatedRecords: number;
}
