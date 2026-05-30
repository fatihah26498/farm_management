// Client-side API Service Client for FarmConnect REST API
import {
  User,
  Role,
  Ternak,
  Kandang,
  BarangGudang,
  LogGudang,
  RiwayatKesehatan,
  JadwalVaksin,
  JadwalPakan,
  ProduksiTernak,
  SyncLog,
  DistributedNode,
  Notifikasi
} from "../types";

const API_URL = (import.meta as any).env?.VITE_API_URL || "";

// JWT Token operations helper
export const getStoredToken = () => localStorage.getItem("farmconnect_jwt") || "";
export const setStoredToken = (token: string) => {
  if (token) {
    localStorage.setItem("farmconnect_jwt", token);
  } else {
    localStorage.removeItem("farmconnect_jwt");
  }
};

const getHeaders = (isJson = true) => {
  const headers: Record<string, string> = {};
  if (isJson) {
    headers["Content-Type"] = "application/json";
  }
  const token = getStoredToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// Generic HTTP fetch wrapper with error decoding
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const mergedOptions = {
    ...options,
    headers: {
      ...getHeaders(options.body !== undefined),
      ...options.headers
    }
  };

  const response = await fetch(`${API_URL}${url}`, mergedOptions);
  
  if (!response.ok) {
    let errorMsg = "Terjadi kesalahan sistem backend";
    try {
      const errBody = await response.json();
      errorMsg = errBody.error || errorMsg;
    } catch (e) {
      // JSON parse failed, keep generic
    }
    throw new Error(errorMsg);
  }

  return response.json() as Promise<T>;
}

export const apiService = {
  // --- AUTH SERVICES ---
  auth: {
    async login(username: string, password: string): Promise<{ token: string; user: User }> {
      const data = await request<{ token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });
      setStoredToken(data.token);
      return data;
    },
    async register(payload: any): Promise<User> {
      return request<User>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async getMe(): Promise<User> {
      return request<User>("/api/auth/me", { method: "GET" });
    }
  },

  // --- USER CONTROLLERS ---
  users: {
    async list(): Promise<User[]> {
      return request<User[]>("/api/users", { method: "GET" });
    },
    async create(payload: any): Promise<User> {
      return request<User>("/api/users", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async update(id: string, payload: any): Promise<User> {
      return request<User>(`/api/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    },
    async delete(id: string): Promise<{ id: string }> {
      return request<{ id: string }>(`/api/users/${id}`, { method: "DELETE" });
    }
  },

  // --- LIVESTOCK CONTROLLERS ---
  ternak: {
    async list(): Promise<Ternak[]> {
      return request<Ternak[]>("/api/ternak", { method: "GET" });
    },
    async create(payload: any): Promise<Ternak> {
      return request<Ternak>("/api/ternak", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async update(id: string, payload: any): Promise<Ternak> {
      return request<Ternak>(`/api/ternak/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    },
    async delete(id: string): Promise<{ id: string }> {
      return request<{ id: string }>(`/api/ternak/${id}`, { method: "DELETE" });
    }
  },

  // --- BARNS (KANDANG) CONTROLLERS ---
  kandang: {
    async list(): Promise<Kandang[]> {
      return request<Kandang[]>("/api/kandang", { method: "GET" });
    },
    async create(payload: any): Promise<Kandang> {
      return request<Kandang>("/api/kandang", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async update(id: string, payload: any): Promise<Kandang> {
      return request<Kandang>(`/api/kandang/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    },
    async delete(id: string): Promise<{ id: string }> {
      return request<{ id: string }>(`/api/kandang/${id}`, { method: "DELETE" });
    }
  },

  // --- DAILY PRODUCTION CONTROLLERS ---
  produksi: {
    async list(): Promise<ProduksiTernak[]> {
      return request<ProduksiTernak[]>("/api/produksi", { method: "GET" });
    },
    async create(payload: any): Promise<ProduksiTernak> {
      return request<ProduksiTernak>("/api/produksi", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async delete(id: string): Promise<{ id: string }> {
      return request<{ id: string }>(`/api/produksi/${id}`, { method: "DELETE" });
    }
  },

  // --- WAREHOUSE STOCKS/INVENTORY CONTROLLERS ---
  gudang: {
    async listItems(): Promise<BarangGudang[]> {
      return request<BarangGudang[]>("/api/gudang", { method: "GET" });
    },
    async listLogs(): Promise<LogGudang[]> {
      return request<LogGudang[]>("/api/gudang/logs", { method: "GET" });
    },
    async createItem(payload: any): Promise<BarangGudang> {
      return request<BarangGudang>("/api/gudang", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async updateItem(id: string, payload: any): Promise<BarangGudang> {
      return request<BarangGudang>(`/api/gudang/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    },
    async createLog(payload: any): Promise<{ log: LogGudang; barang: BarangGudang }> {
      return request<{ log: LogGudang; barang: BarangGudang }>("/api/gudang/logs", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    }
  },

  // --- MEDICAL DIAGNOSIS CONTROLLERS ---
  kesehatan: {
    async list(): Promise<RiwayatKesehatan[]> {
      return request<RiwayatKesehatan[]>("/api/kesehatan", { method: "GET" });
    },
    async create(payload: any): Promise<RiwayatKesehatan> {
      return request<RiwayatKesehatan>("/api/kesehatan", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    }
  },

  // --- VACCINE CAMPAIGNS CONTROLLERS ---
  vaksin: {
    async list(): Promise<JadwalVaksin[]> {
      return request<JadwalVaksin[]>("/api/vaksin", { method: "GET" });
    },
    async create(payload: any): Promise<JadwalVaksin> {
      return request<JadwalVaksin>("/api/vaksin", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async complete(id: string): Promise<JadwalVaksin> {
      return request<JadwalVaksin>(`/api/vaksin/${id}/complete`, {
        method: "PUT"
      });
    }
  },

  // --- FEEDING SCHEDULES CONTROLLERS ---
  jadwalPakan: {
    async list(): Promise<JadwalPakan[]> {
      return request<JadwalPakan[]>("/api/jadwal-pakan", { method: "GET" });
    },
    async update(id: string, payload: any): Promise<JadwalPakan> {
      return request<JadwalPakan>(`/api/jadwal-pakan/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    }
  },

  // --- printable AUDIT REPORTS ---
  laporan: {
    async list(): Promise<any[]> {
      return request<any[]>("/api/laporan", { method: "GET" });
    },
    async create(payload: any): Promise<any> {
      return request<any>("/api/laporan", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },
    async delete(id: string): Promise<{ id: string }> {
      return request<{ id: string }>(`/api/laporan/${id}`, { method: "DELETE" });
    }
  },

  // --- SYSTEM CONCURRENT NETWORK NODES CONTROLLERS ---
  nodes: {
    async list(): Promise<DistributedNode[]> {
      return request<DistributedNode[]>("/api/nodes", { method: "GET" });
    },
    async updateStatus(id: string, status: string): Promise<DistributedNode> {
      return request<DistributedNode>(`/api/nodes/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
    }
  },

  // --- SYSTEM REPLICA SYNC LOGS CONTROLLERS ---
  synclogs: {
    async list(): Promise<SyncLog[]> {
      return request<SyncLog[]>("/api/synclogs", { method: "GET" });
    },
    async gossipManual(): Promise<{ log: SyncLog; nodes: DistributedNode[] }> {
      return request<{ log: SyncLog; nodes: DistributedNode[] }>("/api/synclogs/gossip", {
        method: "POST"
      });
    }
  }
};
