import express from "express";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createServer as createViteServer } from "vite";
import {
  getDB,
  writeDB,
  queryField,
  updateField,
  logUserActivity,
  DBStructure
} from "./server/db";

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const JWT_SECRET = process.env.JWT_SECRET || "farmconnect_secure_token_secret_2026";

// Standard CORS configuration for cross-origin client requests
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Standard body parser
app.use(express.json());

// Express Auth Verification Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Akses ditolak, token otentikasi tidak ditemukan" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: "Token tidak valid atau telah kadaluwarsa" });
    }
    req.user = user;
    next();
  });
};

/* ==========================================================================
   1. AUTHENTICATION API
   ========================================================================== */

// POST /api/auth/register
app.post("/api/auth/register", (req, res) => {
  try {
    const { username, fullName, role, password, nodeId } = req.body;
    if (!username || !fullName || !role || !password) {
      return res.status(400).json({ error: "Seluruh kolom registrasi wajib diisi!" });
    }

    const db = getDB();
    const existing = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: "Username sudah terdaftar di kluster sistem!" });
    }

    const newUser = {
      id: `U-${Date.now().toString().slice(-4)}`,
      username: username.toLowerCase(),
      fullName,
      role,
      nodeId: nodeId || "node-java-01",
      passwordHash: bcrypt.hashSync(password, 10)
    };

    db.users.push(newUser);
    writeDB(db);

    logUserActivity(newUser.username, `Registrasi akun baru dengan role ${role}`, 1);

    // Exclude password hash from response
    const { passwordHash, ...userResponse } = newUser;
    return res.status(201).json(userResponse);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
app.post("/api/auth/login", (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username & password wajib diisi!" });
    }

    const db = getDB();
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());

    if (!user) {
      return res.status(401).json({ error: "ID Pengguna tidak dapat ditemukan di kluster" });
    }

    const passMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!passMatch) {
      return res.status(401).json({ error: "Kombinasi password yang dimasukkan salah" });
    }

    // Generate JWT token containing payload info
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, fullName: user.fullName, nodeId: user.nodeId },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    logUserActivity(user.username, `Berhasil melakukan login & inisiasi otorisasi token JWT`, 1);

    const { passwordHash, ...userProfile } = user;
    return res.json({
      token,
      user: userProfile
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
app.get("/api/auth/me", authenticateToken, (req: any, res) => {
  try {
    const db = getDB();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }
    const { passwordHash, ...userResponse } = user;
    return res.json(userResponse);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   2. USERS API
   ========================================================================== */
app.get("/api/users", authenticateToken, (req, res) => {
  const users = queryField("users").map((u: any) => {
    const { passwordHash, ...rest } = u;
    return rest;
  });
  return res.json(users);
});

app.post("/api/users", authenticateToken, (req: any, res) => {
  try {
    const { username, fullName, role, nodeId, password } = req.body;
    if (!username || !fullName || !role) {
      return res.status(400).json({ error: "Nama lengkap, username, dan role wajib diisi" });
    }
    const db = getDB();
    const exist = db.users.find(u => u.username === username);
    if (exist) {
      return res.status(400).json({ error: "Username sudah terdaftar" });
    }

    const defaultPass = password || `${username}123`;
    const newUser = {
      id: `U-${Math.floor(Math.random()*900)+100}`,
      username: username.toLowerCase(),
      fullName,
      role,
      nodeId: nodeId || "node-java-01",
      passwordHash: bcrypt.hashSync(defaultPass, 10)
    };
    db.users.push(newUser);
    writeDB(db);

    logUserActivity(req.user.username, `Menambah user baru @${username} (Role: ${role})`, 1);
    
    const { passwordHash, ...rest } = newUser;
    return res.status(201).json(rest);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put("/api/users/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const { fullName, role, nodeId, password } = req.body;
    const db = getDB();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }

    db.users[idx].fullName = fullName || db.users[idx].fullName;
    db.users[idx].role = role || db.users[idx].role;
    db.users[idx].nodeId = nodeId || db.users[idx].nodeId;

    if (password) {
      db.users[idx].passwordHash = bcrypt.hashSync(password, 10);
    }

    writeDB(db);
    logUserActivity(req.user.username, `Memperbarui biodata pengguna @${db.users[idx].username}`, 1);

    const { passwordHash, ...rest } = db.users[idx];
    return res.json(rest);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete("/api/users/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const user = db.users.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }
    if (user.id === req.user.id) {
      return res.status(400).json({ error: "Anda tidak dapat menghapus akun Anda sendiri!" });
    }

    db.users = db.users.filter(u => u.id !== id);
    writeDB(db);
    logUserActivity(req.user.username, `Menghapus akses user @${user.username}`, 1);

    return res.json({ id, message: "User berhasil dihapus" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   3. TERNAK (LIVESTOCK) API
   ========================================================================== */
app.get("/api/ternak", authenticateToken, (req, res) => {
  return res.json(queryField("ternak"));
});

app.post("/api/ternak", authenticateToken, (req: any, res) => {
  try {
    const db = getDB();
    const { jenis, umur, berat, jumlah, kondisi, kandangId } = req.body;
    if (!jenis || !umur || !berat || !jumlah || !kondisi || !kandangId) {
      return res.status(400).json({ error: "Mohon isi semua data kelompok ternak!" });
    }

    const newTernak = {
      id: `T-${Math.floor(Math.random()*90)+10}`,
      jenis,
      umur: Number(umur),
      berat: Number(berat),
      jumlah: Number(jumlah),
      kondisi,
      kandangId,
      lastUpdated: new Date().toISOString()
    };

    db.ternak.push(newTernak);

    // Increment barn current filled count
    const kIdx = db.kandang.findIndex(k => k.id === kandangId);
    if (kIdx !== -1) {
      db.kandang[kIdx].jumlahTerisi += Number(jumlah);
    }

    writeDB(db);
    logUserActivity(req.user.username, `Menambah kelompok ternak ${jenis} baru (ID: ${newTernak.id})`, 1);

    return res.status(201).json(newTernak);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put("/api/ternak/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const { jenis, umur, berat, jumlah, kondisi, kandangId } = req.body;
    const db = getDB();
    const idx = db.ternak.findIndex(t => t.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Kelompok ternak tidak ditemukan" });
    }

    const prevJumlah = db.ternak[idx].jumlah;
    const prevKandangId = db.ternak[idx].kandangId;

    db.ternak[idx].jenis = jenis || db.ternak[idx].jenis;
    db.ternak[idx].umur = umur !== undefined ? Number(umur) : db.ternak[idx].umur;
    db.ternak[idx].berat = berat !== undefined ? Number(berat) : db.ternak[idx].berat;
    db.ternak[idx].jumlah = jumlah !== undefined ? Number(jumlah) : db.ternak[idx].jumlah;
    db.ternak[idx].kondisi = kondisi || db.ternak[idx].kondisi;
    db.ternak[idx].kandangId = kandangId || db.ternak[idx].kandangId;
    db.ternak[idx].lastUpdated = new Date().toISOString();

    // Re-adjust barn fill metrics
    if (prevKandangId !== db.ternak[idx].kandangId || prevJumlah !== db.ternak[idx].jumlah) {
      // Re-calculate quantities
      db.kandang = db.kandang.map(k => {
        const matchingTernaks = db.ternak.filter(t => t.kandangId === k.id);
        const total = matchingTernaks.reduce((acc, curr) => acc + curr.jumlah, 0);
        return { ...k, jumlahTerisi: total };
      });
    }

    writeDB(db);
    logUserActivity(req.user.username, `Memperbarui status/kondisi kelompok ternak ID: ${id}`, 1);

    return res.json(db.ternak[idx]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete("/api/ternak/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const ternakItem = db.ternak.find(t => t.id === id);
    if (!ternakItem) {
      return res.status(404).json({ error: "Ternak tidak ditemukan" });
    }

    db.ternak = db.ternak.filter(t => t.id !== id);
    
    // Re-calculate candidate barns capacities
    db.kandang = db.kandang.map(k => {
      const matchingTernaks = db.ternak.filter(t => t.kandangId === k.id);
      const total = matchingTernaks.reduce((acc, curr) => acc + curr.jumlah, 0);
      return { ...k, jumlahTerisi: total };
    });

    writeDB(db);
    logUserActivity(req.user.username, `Menghapus kelompok ternak ID: ${id}`, 1);

    return res.json({ id, message: "Ternak berhasil dihapus" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   4. KANDANG API
   ========================================================================== */
app.get("/api/kandang", authenticateToken, (req, res) => {
  const db = getDB();
  // Ensure actual barn occupancy calculation
  const updatedKandang = db.kandang.map((k: any) => {
    const associated = db.ternak.filter((t: any) => t.kandangId === k.id);
    const sum = associated.reduce((acc: number, current: any) => acc + current.jumlah, 0);
    return { ...k, jumlahTerisi: sum };
  });
  return res.json(updatedKandang);
});

app.post("/api/kandang", authenticateToken, (req: any, res) => {
  try {
    const db = getDB();
    const { nama, kapasitasMax, kondisi, lokasi } = req.body;
    if (!nama || !kapasitasMax || !kondisi || !lokasi) {
      return res.status(400).json({ error: "Mohon isi semua data kandang!" });
    }

    const newKandang = {
      id: `K-${Math.floor(Math.random()*90)+10}`,
      nama,
      kapasitasMax: Number(kapasitasMax),
      jumlahTerisi: 0,
      kondisi,
      lokasi,
      lastUpdated: new Date().toISOString()
    };

    db.kandang.push(newKandang);
    writeDB(db);
    logUserActivity(req.user.username, `Membuat Kandang Baru: ${nama}`, 1);

    return res.status(201).json(newKandang);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put("/api/kandang/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const { nama, kapasitasMax, kondisi, lokasiMain } = req.body;
    const db = getDB();
    const idx = db.kandang.findIndex(k => k.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Kandang tidak ditemukan" });
    }

    db.kandang[idx].nama = nama || db.kandang[idx].nama;
    db.kandang[idx].kapasitasMax = kapasitasMax !== undefined ? Number(kapasitasMax) : db.kandang[idx].kapasitasMax;
    db.kandang[idx].kondisi = kondisi || db.kandang[idx].kondisi;
    db.kandang[idx].lokasi = lokasiMain || db.kandang[idx].lokasi;
    db.kandang[idx].lastUpdated = new Date().toISOString();

    writeDB(db);
    logUserActivity(req.user.username, `Memperbarui sanitasi/kondisi kandang ${db.kandang[idx].nama}`, 1);

    return res.json(db.kandang[idx]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete("/api/kandang/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const hasTernak = db.ternak.some((t: any) => t.kandangId === id);
    if (hasTernak) {
      return res.status(400).json({ error: "Kandang tidak bisa dihapus karena masih menampung kelompok hewan aktif!" });
    }

    db.kandang = db.kandang.filter(k => k.id !== id);
    writeDB(db);
    logUserActivity(req.user.username, `Menghapus kandang kosong ID: ${id}`, 1);

    return res.json({ id, message: "Kandang berhasil dihapus" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   5. PRODUKSI API
   ========================================================================== */
app.get("/api/produksi", authenticateToken, (req, res) => {
  return res.json(queryField("produksi"));
});

app.post("/api/produksi", authenticateToken, (req: any, res) => {
  try {
    const { tipe, jumlah, satuan, kandangId, petugas } = req.body;
    if (!tipe || !jumlah || !satuan || !kandangId) {
      return res.status(400).json({ error: "Semua form input produksi wajib diisi!" });
    }

    const db = getDB();
    const newProd = {
      id: `PR-${Math.floor(Math.random()*90)+10}`,
      tipe,
      jumlah: Number(jumlah),
      satuan,
      kandangId,
      tanggal: new Date().toISOString(),
      petugas: petugas || req.user.fullName
    };

    db.produksi.push(newProd);
    writeDB(db);

    logUserActivity(req.user.username, `Menginput setoran produksi harian (${tipe}: ${jumlah} ${satuan})`, 1);

    return res.status(201).json(newProd);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete("/api/produksi/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    db.produksi = db.produksi.filter(p => p.id !== id);
    writeDB(db);
    logUserActivity(req.user.username, `Menghapus log rekaman produksi ${id}`, 1);
    return res.json({ id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   6. GUDANG (INVENTORY) API
   ========================================================================== */
app.get("/api/gudang", authenticateToken, (req, res) => {
  return res.json(queryField("barangGudang"));
});

app.get("/api/gudang/logs", authenticateToken, (req, res) => {
  return res.json(queryField("logGudang"));
});

// SKU Item creation
app.post("/api/gudang", authenticateToken, (req: any, res) => {
  try {
    const { nama, kategori, stok, satuan, supplier } = req.body;
    if (!nama || !kategori || !satuan || !supplier) {
      return res.status(400).json({ error: "Form inventaris pakan/alat wajib diisi" });
    }

    const db = getDB();
    const newBarang = {
      id: `BG-${Math.floor(Math.random()*90)+10}`,
      nama,
      kategori,
      stok: Number(stok || 0),
      satuan,
      supplier
    };

    db.barangGudang.push(newBarang);
    writeDB(db);

    logUserActivity(req.user.username, `Menambahkan inventaris baru SKU: ${nama}`, 1);
    return res.status(201).json(newBarang);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update SKU
app.put("/api/gudang/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const { nama, kategori, stok, satuan, supplier } = req.body;
    const db = getDB();
    const idx = db.barangGudang.findIndex(b => b.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "SKU tidak ditemukan" });
    }

    db.barangGudang[idx].nama = nama || db.barangGudang[idx].nama;
    db.barangGudang[idx].kategori = kategori || db.barangGudang[idx].kategori;
    db.barangGudang[idx].stok = stok !== undefined ? Number(stok) : db.barangGudang[idx].stok;
    db.barangGudang[idx].satuan = satuan || db.barangGudang[idx].satuan;
    db.barangGudang[idx].supplier = supplier || db.barangGudang[idx].supplier;

    writeDB(db);
    logUserActivity(req.user.username, `Memperbarui neraca SKU: ${db.barangGudang[idx].nama}`, 1);

    return res.json(db.barangGudang[idx]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Stock Transactions (Masuk / Keluar) and Logistics log register
app.post("/api/gudang/logs", authenticateToken, (req: any, res) => {
  try {
    const { barangId, tipe, jumlah, keterangan, petugas } = req.body;
    if (!barangId || !tipe || !jumlah) {
      return res.status(400).json({ error: "Barang, tipe (Masuk/Keluar), dan kuantitas wajib dimasukkan!" });
    }

    const db = getDB();
    const bIdx = db.barangGudang.findIndex(b => b.id === barangId);
    if (bIdx === -1) {
      return res.status(404).json({ error: "Barang tidak ditemukan di katalog SKU gudang" });
    }

    const item = db.barangGudang[bIdx];
    const jmlNum = Number(jumlah);

    if (tipe === "Keluar" && item.stok < jmlNum) {
      return res.status(400).json({ error: `Stok tidak mencukupi! Persediaan ${item.nama} saat ini tinggal ${item.stok} ${item.satuan}` });
    }

    // Adjust balances
    if (tipe === "Masuk") {
      item.stok += jmlNum;
    } else {
      item.stok -= jmlNum;
    }

    const newLog = {
      id: `LG-${Date.now().toString().slice(-4)}`,
      barangId,
      barangNama: item.nama,
      tipe,
      jumlah: jmlNum,
      keterangan: keterangan || "Mutasi log operasional",
      tanggal: new Date().toISOString(),
      petugas: petugas || req.user.fullName
    };

    db.logGudang.push(newLog);
    writeDB(db);

    logUserActivity(req.user.username, `Transaksi gudang mendaftarkan mutasi ${tipe} (${item.nama} x ${jumlah})`, 1);

    return res.status(201).json({ log: newLog, barang: item });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   7. KESEHATAN (VET DIAGNOSIS) API
   ========================================================================== */
app.get("/api/kesehatan", authenticateToken, (req, res) => {
  return res.json(queryField("riwayatKesehatan"));
});

app.post("/api/kesehatan", authenticateToken, (req: any, res) => {
  try {
    const { ternakId, jenisTernak, diagnosa, pengobatan, dokterNama, status } = req.body;
    if (!ternakId || !diagnosa || !pengobatan || !status) {
      return res.status(400).json({ error: "Seluruh isian rekam medis wajib diisi" });
    }

    const db = getDB();
    const newRK = {
      id: `RK-${Math.floor(Math.random()*90)+10}`,
      ternakId,
      jenisTernak: jenisTernak || "Sapi Perah",
      diagnosa,
      pengobatan,
      tanggalPemeriksaan: new Date().toISOString(),
      dokterNama: dokterNama || req.user.fullName,
      status
    };

    // Automatically update the matching livestock conditions
    const tIdx = db.ternak.findIndex(t => t.id === ternakId);
    if (tIdx !== -1) {
      db.ternak[tIdx].kondisi = status === "Selesai" ? "Sehat" : status;
      db.ternak[tIdx].lastUpdated = new Date().toISOString();
    }

    db.riwayatKesehatan.push(newRK);
    writeDB(db);

    logUserActivity(req.user.username, `Mencatat diagnosa medis baru untuk populasi ID: ${ternakId}`, 1);

    return res.status(201).json(newRK);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   8. VAKSIN (VACCINATION CAMPAIGNS) API
   ========================================================================== */
app.get("/api/vaksin", authenticateToken, (req, res) => {
  return res.json(queryField("jadwalVaksin"));
});

app.post("/api/vaksin", authenticateToken, (req: any, res) => {
  try {
    const { namaVaksin, jenisTarget, kandangId, tanggalVaksin } = req.body;
    if (!namaVaksin || !jenisTarget || !kandangId || !tanggalVaksin) {
      return res.status(400).json({ error: "Isian jadwal vaksinasi massal wajib lengkap" });
    }

    const db = getDB();
    const newVaksin = {
      id: `JV-${Math.floor(Math.random()*90)+10}`,
      namaVaksin,
      jenisTarget,
      kandangId,
      tanggalVaksin,
      status: "Scheduled"
    };

    db.jadwalVaksin.push(newVaksin);
    writeDB(db);

    logUserActivity(req.user.username, `Menjadwalkan Imunisasi Massal Vaksin: ${namaVaksin}`, 1);

    return res.status(201).json(newVaksin);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Complete Vaccine program
app.put("/api/vaksin/:id/complete", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const idx = db.jadwalVaksin.findIndex(v => v.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Vaksinasi tidak ditemukan" });
    }

    db.jadwalVaksin[idx].status = "Completed";

    // Deduct vaccines from Warehouse auto if possible
    const vaccinesStock = db.barangGudang.find(b => b.id === "BG-05");
    if (vaccinesStock && vaccinesStock.stok >= 50) {
      vaccinesStock.stok -= 50;
      db.logGudang.push({
        id: `LG-VAC-${Date.now().toString().slice(-4)}`,
        barangId: vaccinesStock.id,
        barangNama: vaccinesStock.nama,
        tipe: "Keluar",
        jumlah: 50,
        keterangan: `Auto-cut penggunaan program vaksinasi ${db.jadwalVaksin[idx].namaVaksin}`,
        tanggal: new Date().toISOString(),
        petugas: req.user.fullName
      });
    }

    writeDB(db);
    logUserActivity(req.user.username, `Menyelesaikan kampanye vaksinasi: ${db.jadwalVaksin[idx].namaVaksin}`, 1);

    return res.json(db.jadwalVaksin[idx]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ==========================================================================
   8b. JADWAL PAKAN API
   ========================================================================== */
app.get("/api/jadwal-pakan", authenticateToken, (req, res) => {
  return res.json(queryField("jadwalPakan"));
});

app.put("/api/jadwal-pakan/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const { status, petugas } = req.body;
    const db = getDB();
    const idx = db.jadwalPakan.findIndex(v => v.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Jadwal pakan tidak ditemukan" });
    }

    db.jadwalPakan[idx].status = status || db.jadwalPakan[idx].status;
    db.jadwalPakan[idx].petugas = petugas || db.jadwalPakan[idx].petugas;

    writeDB(db);
    logUserActivity(req.user.username, `Memperbarui status jadwal pakan: ${id} menjadi ${status}`, 1);

    return res.json(db.jadwalPakan[idx]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   9. AUDIT REPORTS ARCHIVE API
   ========================================================================== */
app.get("/api/laporan", authenticateToken, (req, res) => {
  return res.json(queryField("savedReports"));
});

app.post("/api/laporan", authenticateToken, (req: any, res) => {
  try {
    const { remarks, sigDoctor, sigPetugas, sigOwner, totalTernak, sections } = req.body;
    const db = getDB();

    const timestamp = new Date();
    const optionsDate: any = { day: "numeric", month: "long", year: "numeric" };
    const dateStr = timestamp.toLocaleDateString("id-ID", optionsDate);
    const timeStr = timestamp.toLocaleTimeString("id-ID");

    const newReport = {
      id: `FC-REP-${Math.floor(Math.random() * 9000) + 1000}`,
      unifId: `FC-CONS-A4-${Math.floor(Math.random() * 90000) + 10000}`,
      tanggal: dateStr,
      waktu: timeStr,
      remarks: remarks || "Audit operasional rutin berkala",
      sigDoctor: sigDoctor || "Drh. Ahmad Zulkarnain",
      sigPetugas: sigPetugas || "Budi Santoso, S.Pt",
      sigOwner: sigOwner || "H. Pratama Putra (Owner)",
      totalTernak: totalTernak || 145,
      sections: sections || { populasi: true, kandang: true, produksi: true, inventaris: true, consensus: true }
    };

    db.savedReports.unshift(newReport);
    writeDB(db);

    logUserActivity(req.user.username, `Telah mencetak & mengarsipkan registrasi laporan resmi No. ${newReport.id}`, 1);

    return res.status(201).json(newReport);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete("/api/laporan/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    db.savedReports = db.savedReports.filter(r => r.id !== id);
    writeDB(db);
    logUserActivity(req.user.username, `Menghapus arsip sertifikat audit resmi ID: ${id}`, 1);
    return res.json({ id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   10. SYSTEM NODES / SYNC LOGS
   ========================================================================== */
app.get("/api/nodes", authenticateToken, (req, res) => {
  return res.json(queryField("nodes"));
});

app.put("/api/nodes/:id", authenticateToken, (req: any, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const db = getDB();
    const idx = db.nodes.findIndex(n => n.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Node tidak ditemukan" });
    }

    db.nodes[idx].status = status;
    db.nodes[idx].lastHeartbeat = new Date().toISOString();
    writeDB(db);

    logUserActivity(req.user.username, `Mengubah topologi jaringan node ${db.nodes[idx].nama} ke ${status}`, 1);
    return res.json(db.nodes[idx]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get("/api/synclogs", authenticateToken, (req, res) => {
  return res.json(queryField("syncLogs"));
});

// Gossip Sync Trigger
app.post("/api/synclogs/gossip", authenticateToken, (req: any, res) => {
  try {
    const db = getDB();
    const activeNodes = db.nodes.filter(n => n.status === "ONLINE");

    if (activeNodes.length < 2) {
      return res.status(400).json({ error: "Sirkuit partisi tidak lengkap. Minimal harus ada 2 Node ONLINE untuk sinkronisasi Gossip!" });
    }

    // Gossip handshake
    const srcNode = activeNodes[0];
    const tgtNode = activeNodes[1];
    const records = Math.floor(Math.random() * 6) + 3;

    // Increment records on all online nodes
    db.nodes = db.nodes.map(n => {
      if (n.status === "ONLINE") {
        return { ...n, replicatedRecords: n.replicatedRecords + records, lastHeartbeat: new Date().toISOString() };
      }
      return n;
    });

    const manualSync = {
      id: `SL-MAN-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sourceNode: srcNode.nama,
      targetNode: tgtNode.nama,
      action: "Anti-Entropy Gossip Replication (Manual Override Sync)",
      status: "SUCCESS" as const,
      recordsCount: records
    };

    db.syncLogs.unshift(manualSync);
    writeDB(db);

    logUserActivity(req.user.username, `Memicu sinkronisasi manual Gossip replikasi paralel antar cluster regional`, records);

    return res.json({ log: manualSync, nodes: db.nodes });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   11. VITE INTEGRATION & PRODUCTION MODES
   ========================================================================== */

async function start() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode Server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode serving compiled React SPA build assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`================================================`);
    console.log(`🚀 FarmConnect Fullstack Server successfully running!`);
    console.log(`   Local Address: http://localhost:${PORT}`);
    console.log(`   Binding Host:  0.0.0.0 (Cloud Run Ready)`);
    console.log(`   Environment:   ${process.env.NODE_ENV || "development"}`);
    console.log(`================================================`);
  });
}

start();
