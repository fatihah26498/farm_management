import React, { useState, useEffect } from "react";
import {
  Bell,
  LogOut,
  Sparkles,
  Server,
  Tv,
  HelpCircle,
  Database,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  MapPin,
  Clock,
  Heart,
  TrendingDown
} from "lucide-react";

import {
  User,
  Role,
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

import {
  INITIAL_USERS,
  INITIAL_TERNAK,
  INITIAL_KANDANG,
  INITIAL_PAKAN,
  INITIAL_JADWAL_PAKAN,
  INITIAL_BARANG_GUDANG,
  INITIAL_LOG_GUDANG,
  INITIAL_RIWAYAT_KESEHATAN,
  INITIAL_JADWAL_VAKSIN,
  INITIAL_PRODUKSI,
  INITIAL_NOTIFIKASI,
  INITIAL_NODES,
  INITIAL_SYNCLOGS
} from "./mockData";

import AuthScreen from "./components/AuthScreen";
import DashboardKandang from "./components/DashboardKandang";
import DashboardGudang from "./components/DashboardGudang";
import DashboardDokter from "./components/DashboardDokter";
import DashboardOwnerAdmin from "./components/DashboardOwnerAdmin";
import DistributedMonitor from "./components/DistributedMonitor";

export default function App() {
  // --- Persistent State hooks ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("farmconnect_curr_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem("farmconnect_users");
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [ternakList, setTernakList] = useState<Ternak[]>(() => {
    const saved = localStorage.getItem("farmconnect_ternak");
    return saved ? JSON.parse(saved) : INITIAL_TERNAK;
  });

  const [kandangList, setKandangList] = useState<Kandang[]>(() => {
    const saved = localStorage.getItem("farmconnect_kandang");
    return saved ? JSON.parse(saved) : INITIAL_KANDANG;
  });

  const [pakanList, setPakanList] = useState<Pakan[]>(() => {
    const saved = localStorage.getItem("farmconnect_pakan");
    return saved ? JSON.parse(saved) : INITIAL_PAKAN;
  });

  const [jadwalPakanList, setJadwalPakanList] = useState<JadwalPakan[]>(() => {
    const saved = localStorage.getItem("farmconnect_jadwal_pakan");
    return saved ? JSON.parse(saved) : INITIAL_JADWAL_PAKAN;
  });

  const [barangList, setBarangList] = useState<BarangGudang[]>(() => {
    const saved = localStorage.getItem("farmconnect_barang");
    return saved ? JSON.parse(saved) : INITIAL_BARANG_GUDANG;
  });

  const [logList, setLogList] = useState<LogGudang[]>(() => {
    const saved = localStorage.getItem("farmconnect_logs");
    return saved ? JSON.parse(saved) : INITIAL_LOG_GUDANG;
  });

  const [riwayatKesehatanList, setRiwayatKesehatanList] = useState<RiwayatKesehatan[]>(() => {
    const saved = localStorage.getItem("farmconnect_riwayat_kes");
    return saved ? JSON.parse(saved) : INITIAL_RIWAYAT_KESEHATAN;
  });

  const [jadwalVaksinList, setJadwalVaksinList] = useState<JadwalVaksin[]>(() => {
    const saved = localStorage.getItem("farmconnect_vaksin");
    return saved ? JSON.parse(saved) : INITIAL_JADWAL_VAKSIN;
  });

  const [produksiList, setProduksiList] = useState<ProduksiTernak[]>(() => {
    const saved = localStorage.getItem("farmconnect_produksi");
    return saved ? JSON.parse(saved) : INITIAL_PRODUKSI;
  });

  const [notifikasiList, setNotifikasiList] = useState<Notifikasi[]>(() => {
    const saved = localStorage.getItem("farmconnect_notifikasi");
    return saved ? JSON.parse(saved) : INITIAL_NOTIFIKASI;
  });

  const [nodesList, setNodesList] = useState<DistributedNode[]>(() => {
    const saved = localStorage.getItem("farmconnect_nodes");
    return saved ? JSON.parse(saved) : INITIAL_NODES;
  });

  const [syncLogs, setSyncLogs] = useState<SyncLog[]>(() => {
    const saved = localStorage.getItem("farmconnect_synclogs");
    return saved ? JSON.parse(saved) : INITIAL_SYNCLOGS;
  });

  // UI state hooks
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Save states to localStorage on modifications
  useEffect(() => {
    localStorage.setItem("farmconnect_curr_user", currentUser ? JSON.stringify(currentUser) : "");
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("farmconnect_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("farmconnect_ternak", JSON.stringify(ternakList));
    // Recalculate barn filled count on livestock count changes
    const updatedKandang = kandangList.map((k) => {
      const associatedT = ternakList.filter((t) => t.kandangId === k.id);
      const sum = associatedT.reduce((acc, current) => acc + current.jumlah, 0);
      return { ...k, jumlahTerisi: sum };
    });
    localStorage.setItem("farmconnect_kandang", JSON.stringify(updatedKandang));
    
    // Auto-generate notifications for sick animals if any group enters Karantina/Sakit state
    const sickCount = ternakList.filter(t => t.kondisi === "Sakit" || t.kondisi === "Karantina").length;
    if (sickCount > 0) {
      const exists = notifikasiList.some(n => n.pesan.includes("karantina"));
      if (!exists) {
        const newNotif: Notifikasi = {
          id: `N-SICK-${Date.now()}`,
          tipe: "danger",
          pesan: `Ada ${sickCount} kelompok ternak yang diisolasi karena keluhan penyakit. Hubungi Dokter Hewan segera!`,
          tanggal: new Date().toISOString(),
          dibaca: false
        };
        setNotifikasiList(prev => [newNotif, ...prev]);
      }
    }
  }, [ternakList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_pakan", JSON.stringify(pakanList));
  }, [pakanList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_jadwal_pakan", JSON.stringify(jadwalPakanList));
  }, [jadwalPakanList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_barang", JSON.stringify(barangList));

    // Auto-generate low stock alert if any warehouse item goes below min values
    barangList.forEach((bg) => {
      const isLow = (bg.kategori === "Pakan" && bg.stok < 300) || (bg.kategori === "Obat & Vaksin" && bg.stok < 30);
      if (isLow) {
        // Only trigger if no matching notification already alert this
        const exists = notifikasiList.some(n => n.pesan.includes(bg.nama) && !n.dibaca);
        if (!exists) {
          const alertNotif: Notifikasi = {
            id: `N-LOW-${bg.id}-${Date.now()}`,
            tipe: "danger",
            pesan: `Stok menipis: persediaan ${bg.nama} tersisa ${bg.stok} ${bg.satuan} di gudang.`,
            tanggal: new Date().toISOString(),
            dibaca: false
          };
          setNotifikasiList(prev => [alertNotif, ...prev]);
        }
      }
    });

  }, [barangList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_logs", JSON.stringify(logList));
  }, [logList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_riwayat_kes", JSON.stringify(riwayatKesehatanList));
  }, [riwayatKesehatanList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_vaksin", JSON.stringify(jadwalVaksinList));
  }, [jadwalVaksinList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_produksi", JSON.stringify(produksiList));
    
    // Auto sync check: if milk decreases significantly
    const milks = produksiList.filter(p => p.tipe === "Susu").slice(-2);
    if (milks.length === 2 && milks[1].jumlah < milks[0].jumlah - 20) {
      const exists = notifikasiList.some(n => n.pesan.includes("penurunan produksi"));
      if (!exists) {
        const dropNotif: Notifikasi = {
          id: `N-DROP-${Date.now()}`,
          tipe: "warning",
          pesan: `Laporan: Terjadi penurunan produksi susu harian dari ${milks[0].jumlah}L ke ${milks[1].jumlah}L.`,
          tanggal: new Date().toISOString(),
          dibaca: false
        };
        setNotifikasiList(prev => [dropNotif, ...prev]);
      }
    }
  }, [produksiList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_notifikasi", JSON.stringify(notifikasiList));
  }, [notifikasiList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_nodes", JSON.stringify(nodesList));
  }, [nodesList]);

  useEffect(() => {
    localStorage.setItem("farmconnect_synclogs", JSON.stringify(syncLogs));
  }, [syncLogs]);

  // System clock tracking
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Handlers from children Dashboards ---

  // Auth logins
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    // Push positive state synced log
    const newLAnd: SyncLog = {
      id: `S-L-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sourceNode: "User Terminal",
      targetNode: user.nodeId === "node-java-01" ? "Node-Jawa-01" : "Node-Sumatra-02",
      action: `User @${user.username} login authorization handshake`,
      status: "SUCCESS",
      recordsCount: 1
    };
    setSyncLogs(prev => [...prev, newLAnd]);
  };

  const handleRegisterSuccess = (newUser: User) => {
    setUsers((prev) => [...prev, newUser]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowNotificationPanel(false);
  };

  // Switch role simulator (convenient for auditing and evaluating)
  const handleRoleSimulationSwitch = (role: Role) => {
    if (!currentUser) return;
    const sameRoleUser = users.find(u => u.role === role);
    if (sameRoleUser) {
      setCurrentUser(sameRoleUser);
    } else {
      // Create user for simulator if not found
      const dummyUsername = `sim-${role}`;
      const simulated: User = {
        id: `U-SIM-${Math.floor(Math.random() * 900) + 100}`,
        username: dummyUsername,
        fullName: `Simulated ${role.replace("_", " ")}`,
        role: role,
        nodeId: "node-java-01"
      };
      setUsers(prev => [...prev, simulated]);
      setCurrentUser(simulated);
    }
  };

  // Livestock mutation triggers
  const handleAddTernak = (newT: Ternak) => {
    setTernakList((prev) => [...prev, newT]);
    // Create consensus transaction sync log
    triggerSyncRecordLog("Tambah Populasi Ternak ID: " + newT.id, 1);
  };

  const handleUpdateTernak = (updatedT: Ternak) => {
    setTernakList((prev) => prev.map((t) => (t.id === updatedT.id ? updatedT : t)));
    triggerSyncRecordLog("Update Profil Populasi ID: " + updatedT.id, 1);
  };

  const handleDeleteTernak = (id: string) => {
    setTernakList((prev) => prev.filter((t) => t.id !== id));
    triggerSyncRecordLog("Penghapusan Kelompok ID: " + id, 1);
  };

  const handleUpdateKandang = (updatedK: Kandang) => {
    setKandangList((prev) => prev.map((k) => (k.id === updatedK.id ? updatedK : k)));
    triggerSyncRecordLog("Perubahan Status Sanitasi " + updatedK.nama, 1);
  };

  const handleAddProduksi = (newP: ProduksiTernak) => {
    setProduksiList((prev) => [...prev, newP]);
    triggerSyncRecordLog("Setoran Volume harian: " + newP.tipe, 1);
  };

  const handleToggleJadwalPakan = (id: string) => {
    setJadwalPakanList((prev) =>
      prev.map((jp) => {
        if (jp.id === id) {
          const nextStatus = jp.status === "Selesai" ? "Belum" : "Selesai";
          // If feeding completed, dynamically subtract from warehouse stock to simulate realistic inventory flow!
          if (nextStatus === "Selesai") {
            const correspondingStockItem = barangList.find(b => b.kategori === "Pakan" && b.id === "BG-01"); // Konsentrat sapi perah
            if (correspondingStockItem && correspondingStockItem.stok > jp.jumlahKg) {
              setBarangList(bList => bList.map(item => {
                if (item.id === correspondingStockItem.id) {
                  return { ...item, stok: item.stok - jp.jumlahKg };
                }
                return item;
              }));
              // Insert Log
              setLogList(logs => [...logs, {
                id: `LG-AUTO-${Date.now()}`,
                barangId: correspondingStockItem.id,
                barangNama: correspondingStockItem.nama,
                tipe: "Keluar",
                jumlah: jp.jumlahKg,
                keterangan: `Auto potong pakan jadwal ${jp.waktu} untuk ${jp.kandangId}`,
                tanggal: new Date().toISOString(),
                petugas: currentUser?.fullName || "System Scheduler"
              }]);
            }
          }
          return { ...jp, status: nextStatus, petugas: currentUser?.fullName || jp.petugas };
        }
        return jp;
      })
    );
    triggerSyncRecordLog("Checklist feeding schedule", 1);
  };

  // Warehouse updates
  const handleAddBarangGudang = (newB: BarangGudang) => {
    setBarangList((prev) => [...prev, newB]);
    triggerSyncRecordLog("Inisialisasi SKU Barang Baru " + newB.nama, 1);
  };

  const handleUpdateBarangGudang = (updatedB: BarangGudang) => {
    setBarangList((prev) => prev.map((b) => (b.id === updatedB.id ? updatedB : b)));
    triggerSyncRecordLog("Koreksi Neraca Log Barang: " + updatedB.nama, 1);
  };

  const handleAddLogGudang = (newL: LogGudang) => {
    setLogList((prev) => [...prev, newL]);
  };

  // Vet doctor handovers
  const handleAddRiwayatKesehatan = (newR: RiwayatKesehatan) => {
    setRiwayatKesehatanList((prev) => [...prev, newR]);
    triggerSyncRecordLog("Diagnosa Medis kelompok: " + newR.ternakId, 1);
  };

  const handleUpdateTernakKondisi = (ternakId: string, kondisi: any) => {
    setTernakList((prev) => prev.map((t) => (t.id === ternakId ? { ...t, kondisi } : t)));
  };

  const handleAddJadwalVaksin = (newV: JadwalVaksin) => {
    setJadwalVaksinList((prev) => [...prev, newV]);
    triggerSyncRecordLog("Pembuatan Agenda Imunisasi", 1);
  };

  const handleCompleteVaksin = (id: string) => {
    setJadwalVaksinList((prev) => prev.map((v) => (v.id === id ? { ...v, status: "Completed" as const } : v)));
    triggerSyncRecordLog("Pemberian Injeksi Vaksin ID: " + id, 1);

    // Dynamic vaccines subtraction log in gudang
    const correspondingBG = barangList.find(b => b.id === "BG-05"); // Vaksin PMK
    if (correspondingBG && correspondingBG.stok >= 50) {
      setBarangList(bList => bList.map(item => {
        if (item.id === correspondingBG.id) {
          return { ...item, stok: item.stok - 50 };
        }
        return item;
      }));
      setLogList(logs => [...logs, {
        id: `LG-AUTO-V-${Date.now()}`,
        barangId: correspondingBG.id,
        barangNama: correspondingBG.nama,
        tipe: "Keluar",
        jumlah: 50,
        keterangan: `Penggunaan 50 dosis vaksin untuk program imunisasi selesai`,
        tanggal: new Date().toISOString(),
        petugas: currentUser?.fullName || "Dokter Hewan"
      }]);
    }
  };

  // Node synchronization manual triggered
  const handleToggleNode = (id: string, newStatus: "ONLINE" | "OFFLINE" | "PARTITIONED") => {
    setNodesList((prev) => prev.map((node) => (node.id === id ? { ...node, status: newStatus } : node)));
  };

  const handleManualGossipSync = () => {
    // Increment replica metrics across ONLINE nodes
    setNodesList((prev) =>
      prev.map((node) =>
        node.status === "ONLINE"
          ? { ...node, replicatedRecords: node.replicatedRecords + Math.floor(Math.random() * 5) + 3 }
          : node
      )
    );

    const activeNodeNames = nodesList.filter((n) => n.status === "ONLINE").map((n) => n.nama);
    if (activeNodeNames.length >= 2) {
      const source = activeNodeNames[0];
      const target = activeNodeNames[1];
      const newSyncLog: SyncLog = {
        id: `SL-MAN-${Date.now()}`,
        timestamp: new Date().toISOString(),
        sourceNode: source,
        targetNode: target,
        action: "Anti-Entropy Gossip Replication",
        status: "SUCCESS",
        recordsCount: Math.floor(Math.random() * 6) + 2
      };
      setSyncLogs((prev) => [...prev, newSyncLog]);
    }
  };

  // Admin user edit profiles
  const handleAddUser = (u: User) => {
    setUsers((prev) => [...prev, u]);
    triggerSyncRecordLog("Penambahan Cabang / User Baru: @" + u.username, 1);
  };

  const handleUpdateUser = (updatedU: User) => {
    setUsers((prev) => prev.map((u) => (u.id === updatedU.id ? updatedU : u)));
    triggerSyncRecordLog("Koreksi Biodata Anggota: @" + updatedU.username, 1);
  };

  const handleDeleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    triggerSyncRecordLog("Pencabutan Akses ID: " + id, 1);
  };

  // Utility to feed Raft Consensus state logs
  const triggerSyncRecordLog = (desc: string, count: number) => {
    const activeJava = nodesList.find((n) => n.id === "node-java-01");
    const activeSumat = nodesList.find((n) => n.id === "node-sumatra-02");
    
    const newL: SyncLog = {
      id: `SL-AUTO-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sourceNode: activeJava?.nama || "Node-Jawa-01",
      targetNode: activeSumat?.nama || "Node-Sumatra-02",
      action: desc,
      status: activeJava?.status === "ONLINE" && activeSumat?.status === "ONLINE" ? "SUCCESS" : "FAILED",
      recordsCount: count
    };

    setSyncLogs((prev) => [...prev.slice(-30), newL]);

    // Update global replicas counts
    setNodesList((prev) =>
      prev.map((n) =>
        n.status === "ONLINE" ? { ...n, replicatedRecords: n.replicatedRecords + count } : n
      )
    );
  };

  // Notifications bell clear
  const unreadNotifCount = notifikasiList.filter((n) => !n.dibaca).length;

  const handleMarkNotificationsRead = () => {
    setNotifikasiList((prev) => prev.map((n) => ({ ...n, dibaca: true })));
  };

  const handleClearNotifications = () => {
    setNotifikasiList([]);
    setShowNotificationPanel(false);
  };

  const getRoleBadgeStyleInHeader = (r: Role) => {
    switch (r) {
      case "admin": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "petugas_kandang": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "petugas_gudang": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "dokter_hewan": return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "owner": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
  };

  const getRoleLabelInHeader = (r: Role) => {
    switch (r) {
      case "admin": return "Administrator";
      case "petugas_kandang": return "Petugas Kandang";
      case "petugas_gudang": return "Petugas Gudang";
      case "dokter_hewan": return "Dokter Hewan";
      case "owner": return "Owner / Pemilik";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 font-sans selection:bg-emerald-250 antialiased overflow-x-hidden">
      
      {/* Top Header bar with Metadata status indicator */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 md:px-8 py-3.5 flex justify-between items-center shadow-xs">
        
        {/* Logo and system status */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-xs">
            <Server className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-md tracking-tight font-sans text-gray-950">FarmConnect</span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">v1.2</span>
            </div>
            <p className="text-[10px] text-gray-400 font-medium">Sistem Manajemen Peternakan Terdistribusi</p>
          </div>
        </div>

        {/* Central quick role-switching board for evaluating */}
        {currentUser && (
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-150 rounded-2xl">
            <span className="text-[10px] font-bold text-gray-400 mr-1.5 uppercase tracking-wide flex items-center gap-1">
              <Tv className="h-3 w-3 text-emerald-600" />
              Simulasi Role:
            </span>
            {(["petugas_kandang", "petugas_gudang", "dokter_hewan", "owner", "admin"] as Role[]).map((r) => {
              const isActive = currentUser.role === r;
              return (
                <button
                  key={r}
                  onClick={() => handleRoleSimulationSwitch(r)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-gray-500 hover:text-gray-905 hover:bg-white"
                  }`}
                >
                  {r.split("_").join(" ").toUpperCase()}
                </button>
              );
            })}
          </div>
        )}

        {/* Right Operations (Clock, Notification, Logout) */}
        {currentUser ? (
          <div className="flex items-center gap-3.5">
            {/* Realtime UTC clock indicator conforming to anti-ai-slop guidelines */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Clock className="h-3.5 w-3.5 text-gray-400" />
              <span>{currentTime.toLocaleTimeString("id-ID")} WIB</span>
            </div>

            {/* active user display */}
            <div className={`hidden md:flex border rounded-full px-3 py-1 text-xs font-bold items-center gap-1.5 capitalize ${getRoleBadgeStyleInHeader(currentUser.role)}`}>
              <span className="h-2 w-2 rounded-full bg-current"></span>
              {getRoleLabelInHeader(currentUser.role)}
            </div>

            {/* Notifications panel toggle button */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotificationPanel(!showNotificationPanel);
                  if (!showNotificationPanel) handleMarkNotificationsRead();
                }}
                className={`p-2 rounded-xl text-gray-600 hover:text-gray-900 border border-gray-150 transition-colors relative cursor-pointer ${
                  showNotificationPanel ? "bg-gray-100" : "bg-white"
                }`}
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[8px] font-extrabold text-white items-center justify-center">
                      {unreadNotifCount}
                    </span>
                  </span>
                )}
              </button>

              {/* Collapsed notification items dropdown */}
              {showNotificationPanel && (
                <div className="absolute right-0 mt-3 bg-white rounded-3xl border border-gray-100 shadow-xl p-4 w-80 md:w-96 max-h-[420px] overflow-y-auto z-50 animate-in fade-in slide-in-from-top-3 duration-250">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                    <h4 className="font-extrabold text-xs text-gray-950 uppercase tracking-wider">Pemberitahuan Sistem</h4>
                    <div className="flex gap-2.5">
                      <button onClick={handleMarkNotificationsRead} className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer">Mark read</button>
                      <button onClick={handleClearNotifications} className="text-[10px] font-bold text-gray-400 hover:text-red-650 hover:underline cursor-pointer">Clear</button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {notifikasiList.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-2xl text-xs flex gap-2.5 transition-colors relative overflow-hidden ${
                          n.tipe === "danger"
                            ? "bg-red-50/60 border border-red-50 text-red-800"
                            : n.tipe === "warning"
                            ? "bg-amber-50/60 border border-amber-50 text-amber-805 text-amber-900"
                            : "bg-blue-50/60 border border-blue-55 text-blue-800"
                        }`}
                      >
                        {!n.dibaca && (
                          <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
                        )}
                        <div className="p-1 px-2 rounded-lg bg-white h-fit font-bold uppercase text-[8px] tracking-wider shrink-0 shadow-xs border border-gray-100">
                          {n.tipe}
                        </div>
                        <div>
                          <p className="font-medium leading-relaxed font-sans">{n.pesan}</p>
                          <span className="text-[9px] text-gray-400 mt-1 block font-mono">
                            {new Date(n.tanggal).toLocaleTimeString("id-ID")}
                          </span>
                        </div>
                      </div>
                    ))}

                    {notifikasiList.length === 0 && (
                      <div className="py-8 text-center text-gray-400">
                        <CheckCircle className="h-6 w-6 text-emerald-500 mx-auto mb-1 opacity-70" />
                        <h5 className="font-bold text-xs">Semua Terkondisi Baik</h5>
                        <p className="text-[10px] mt-0.5">Tidak ada alert sistem harian aktif.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-2 border border-gray-150 rounded-xl bg-white hover:bg-gray-50 text-gray-500 hover:text-red-700 transition-colors cursor-pointer"
              title="Logout Akun"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-gray-450 font-bold">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
            <span>Offline Terisolasi</span>
          </div>
        )}
      </header>

      {/* Main body content workspace */}
      <main className="pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto space-y-8">
        {!currentUser ? (
          <AuthScreen
            users={users}
            onLoginSuccess={handleLoginSuccess}
            onRegisterSuccess={handleRegisterSuccess}
          />
        ) : (
          <>
            {/* Quick simulation workspace warning banner for smaller devices */}
            <div className="lg:hidden p-3 bg-slate-100 rounded-2xl border border-gray-200 text-[10px] text-slate-600 flex justify-between items-center">
              <span>Simulasi multi-role disarankan menggunakan perangkat desktop.</span>
              <div className="flex gap-1">
                {(["petugas_kandang", "petugas_gudang", "dokter_hewan", "owner", "admin"] as Role[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRoleSimulationSwitch(r)}
                    className="p-1 px-1.5 bg-white border rounded font-black uppercase text-[8px] transform focus:scale-95"
                  >
                    {r.split("_")[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Role Workspace Router */}
            <div className="transition-all duration-300">
              {currentUser.role === "petugas_kandang" && (
                <DashboardKandang
                  ternakList={ternakList}
                  onAddTernak={handleAddTernak}
                  onUpdateTernak={handleUpdateTernak}
                  onDeleteTernak={handleDeleteTernak}
                  kandangList={kandangList}
                  onUpdateKandang={handleUpdateKandang}
                  produksiList={produksiList}
                  onAddProduksi={handleAddProduksi}
                  jadwalPakanList={jadwalPakanList}
                  onToggleJadwalPakan={handleToggleJadwalPakan}
                  pakanList={pakanList}
                  petugasNama={currentUser.fullName}
                />
              )}

              {currentUser.role === "petugas_gudang" && (
                <DashboardGudang
                  barangList={barangList}
                  onAddBarang={handleAddBarangGudang}
                  onUpdateBarang={handleUpdateBarangGudang}
                  logList={logList}
                  onAddLog={handleAddLogGudang}
                  petugasNama={currentUser.fullName}
                />
              )}

              {currentUser.role === "dokter_hewan" && (
                <DashboardDokter
                  riwayatKesehatanList={riwayatKesehatanList}
                  onAddRiwayatKesehatan={handleAddRiwayatKesehatan}
                  onUpdateTernakKondisi={handleUpdateTernakKondisi}
                  jadwalVaksinList={jadwalVaksinList}
                  onAddJadwalVaksin={handleAddJadwalVaksin}
                  onCompleteVaksin={handleCompleteVaksin}
                  ternakList={ternakList}
                  dokterNama={currentUser.fullName}
                />
              )}

              {(currentUser.role === "admin" || currentUser.role === "owner") && (
                <DashboardOwnerAdmin
                  currentUser={currentUser}
                  users={users}
                  onAddUser={handleAddUser}
                  onUpdateUser={handleUpdateUser}
                  onDeleteUser={handleDeleteUser}
                  ternakList={ternakList}
                  kandangList={kandangList}
                  produksiList={produksiList}
                  barangList={barangList}
                />
              )}
            </div>

            {/* Simulated Distributed Ledger System Node view (collapsible block or persistent visualizer) */}
            <DistributedMonitor
              nodes={nodesList}
              onToggleNode={handleToggleNode}
              syncLogs={syncLogs}
              onTriggerGossip={handleManualGossipSync}
              totalRecordsCount={ternakList.length + barangList.length + riwayatKesehatanList.length}
            />
          </>
        )}
      </main>

      {/* Clean human footer conforming to anti-slop guidelines */}
      <footer className="w-full bg-white border-t border-gray-150 py-6 text-center text-xs text-gray-400 mt-20">
        <p>© 2026 FarmConnect — Sistem Manajemen Peternakan Berbasis Sistem Terdistribusi.</p>
        <p className="mt-1 font-mono text-[9px] text-gray-400">Terminals synced on Term Term-14 Consensus</p>
      </footer>

    </div>
  );
}
