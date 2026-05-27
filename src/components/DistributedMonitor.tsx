import React, { useState, useEffect, useRef } from "react";
import { Server, Zap, RefreshCw, AlertTriangle, CheckCircle, Database, ShieldCheck, Cpu, WifiOff } from "lucide-react";
import { DistributedNode, SyncLog } from "../types";

interface DistributedMonitorProps {
  nodes: DistributedNode[];
  onToggleNode: (id: string, newStatus: "ONLINE" | "OFFLINE" | "PARTITIONED") => void;
  syncLogs: SyncLog[];
  onTriggerGossip: () => void;
  totalRecordsCount: number;
}

export default function DistributedMonitor({
  nodes,
  onToggleNode,
  syncLogs,
  onTriggerGossip,
  totalRecordsCount
}: DistributedMonitorProps) {
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "[SYSTEM] FarmConnect Distributed Ledger initialized.",
    "[CONSENSUS] Raft consensus group established with 4 active replicas.",
    "[RAFT] Node-Java-01 elected as Leader for Term 14.",
    "[STATE-SYNC] All replicas report consistency version v1.2.4."
  ]);
  const [isSyncing, setIsSyncing] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll console logs
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [consoleLogs]);

  // Periodic random console events to simulate live distributed sync activity
  useEffect(() => {
    const events = [
      () => {
        const activeNode = nodes[Math.floor(Math.random() * nodes.length)];
        return `[HEARTBEAT] ping response from ${activeNode.nama} in ${activeNode.latencyMs + Math.floor(Math.random() * 5 - 2)}ms.`;
      },
      () => {
        const sender = nodes[Math.floor(Math.random() * nodes.length)];
        let receiver = nodes[Math.floor(Math.random() * nodes.length)];
        while (receiver.id === sender.id) {
          receiver = nodes[Math.floor(Math.random() * nodes.length)];
        }
        if (sender.status === "OFFLINE" || receiver.status === "OFFLINE") {
          return `[GOSSIP] Sync failed: ${sender.nama} cannot reach ${receiver.nama} (Host Unreachable).`;
        }
        return `[GOSSIP] Anti-entropy exchange initiated: ${sender.nama} <=> ${receiver.nama}.`;
      },
      () => "[CONSENSUS] State-machine replication check: 100% matching hash signatures.",
      () => "[LEDGER] Purging old compaction logs. Saved 2.4 MB on disk."
    ];

    const timer = setInterval(() => {
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      setConsoleLogs((prev) => [...prev.slice(-40), randomEvent()]);
    }, 12000);

    return () => clearInterval(timer);
  }, [nodes]);

  const handleManualSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setConsoleLogs((prev) => [
      ...prev,
      "[GOSSIP] Manual gossip replication triggered by user operator...",
      `[CONSENSUS] Preparing payload with ${totalRecordsCount} data state frames.`
    ]);

    setTimeout(() => {
      onTriggerGossip();
      setIsSyncing(false);
      const onlineNodes = nodes.filter(n => n.status === "ONLINE").length;
      setConsoleLogs((prev) => [
        ...prev,
        `[GOSSIP] State broadcast complete. Successfully replicated across ${onlineNodes}/${nodes.length} nodes.`,
        "[CONSENSUS] Epoch committed and verified globally."
      ]);
    }, 1500);
  };

  const handleStatusChange = (id: string, currentStatus: "ONLINE" | "OFFLINE" | "PARTITIONED") => {
    let nextStatus: "ONLINE" | "OFFLINE" | "PARTITIONED" = "OFFLINE";
    if (currentStatus === "ONLINE") {
      nextStatus = "PARTITIONED";
    } else if (currentStatus === "PARTITIONED") {
      nextStatus = "OFFLINE";
    } else {
      nextStatus = "ONLINE";
    }

    onToggleNode(id, nextStatus);

    const affectedNode = nodes.find(n => n.id === id);
    if (affectedNode) {
      setConsoleLogs((prev) => [
        ...prev,
        `[WARNING] Operator manually set ${affectedNode.nama} status to ${nextStatus}.`,
        nextStatus === "ONLINE"
          ? `[RAFT] Reconnecting ${affectedNode.nama}. Initiating full ledger replay log...`
          : `[RAFT] Node ${affectedNode.nama} missed term timeout. Re-evaluating consensus quorum.`
      ]);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 px-2.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full uppercase tracking-wider">
              Arsitektur Sistem
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold font-sans text-gray-950 flex items-center gap-2">
            <Server className="h-5 w-5 text-emerald-600" />
            Node Monitor Terdistribusi (Multi-Edge)
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Data disinkronkan secara realtime ke {nodes.length} wilayah node menggunakan Protokol Gossip & Raft Consensus untuk menjamin konsistensi data peternakan.
          </p>
        </div>

        <button
          onClick={handleManualSync}
          disabled={isSyncing}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold transition-all shadow-sm ${
            isSyncing
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-98"
          }`}
        >
          <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
          {isSyncing ? "Gossip Syncing..." : "Gossip Sync Sekaligus"}
        </button>
      </div>

      {/* Grid Status Node */}
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Status Replikasi & Latency Node</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {nodes.map((node) => (
          <div
            key={node.id}
            className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
              node.status === "ONLINE"
                ? "bg-slate-50/70 border-gray-100 hover:border-emerald-200"
                : node.status === "PARTITIONED"
                ? "bg-amber-50/50 border-amber-100 hover:border-amber-300"
                : "bg-red-50/50 border-red-100 hover:border-red-350"
            }`}
          >
            {/* Top Indicator */}
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 rounded-xl bg-white shadow-xs">
                <Database className={`h-5 w-5 ${
                  node.status === "ONLINE"
                    ? "text-emerald-600"
                    : node.status === "PARTITIONED"
                    ? "text-amber-600"
                    : "text-red-600"
                }`} />
              </div>
              <button
                onClick={() => handleStatusChange(node.id, node.status)}
                title="Klik untuk ubah status simulasi"
                className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all cursor-pointer ${
                  node.status === "ONLINE"
                    ? "bg-white text-emerald-700 hover:bg-emerald-50 border-emerald-100"
                    : node.status === "PARTITIONED"
                    ? "bg-white text-amber-700 hover:bg-amber-50 border-amber-100"
                    : "bg-white text-red-700 hover:bg-red-50 border-red-100"
                }`}
              >
                {node.status} ⇄
              </button>
            </div>

            {/* Node Info */}
            <h4 className="font-semibold text-gray-950 font-sans tracking-tight leading-snug">{node.nama}</h4>
            <p className="text-xs text-gray-500 mt-0.5">{node.lokasi}</p>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-100">
              <div>
                <span className="text-[10px] text-gray-400 uppercase block font-medium">Latency</span>
                <span className="text-xs font-mono font-bold text-gray-800 flex items-center gap-1 mt-0.5">
                  <Zap className="h-3 w-3 text-amber-500" />
                  {node.status === "OFFLINE" ? "∞" : `${node.latencyMs}ms`}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 uppercase block font-medium">Total Sync</span>
                <span className="text-xs font-bold text-gray-800 block mt-0.5">
                  {node.status === "OFFLINE" ? "Inactive" : `${node.replicatedRecords} data`}
                </span>
              </div>
            </div>

            {/* Bottom Status Stripe */}
            <div className={`h-1.5 absolute bottom-0 left-0 right-0 ${
              node.status === "ONLINE"
                ? "bg-emerald-500"
                : node.status === "PARTITIONED"
                ? "bg-amber-500 animate-pulse"
                : "bg-red-500"
            }`} />
          </div>
        ))}
      </div>

      {/* Console Logs and Sync Action Logs side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Terminal Console log */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-gray-400" />
              Realtime Distributed Console Output
            </h3>
            <span className="text-[10px] px-2 py-0.5 bg-gray-100 rounded text-gray-500 font-mono">
              Port: 3000 Active
            </span>
          </div>
          <div className="flex-1 bg-gray-950 rounded-2xl p-4 font-mono text-[11px] leading-relaxed text-emerald-400 overflow-y-auto h-[230px] border border-gray-900 shadow-inner">
            {consoleLogs.map((log, idx) => {
              let color = "text-emerald-400";
              if (log.includes("[WARNING]") || log.includes("failed") || log.includes("missed")) color = "text-amber-400";
              if (log.includes("[HEARTBEAT]")) color = "text-gray-400";
              if (log.includes("complete") || log.includes("SUCCESS")) color = "text-emerald-300 font-semibold";
              return (
                <div key={idx} className={`${color} mb-1.5 break-all`}>
                  <span className="text-gray-600 mr-2 select-none">&gt;</span>
                  {log}
                </div>
              );
            })}
            <div ref={logEndRef} />
          </div>
        </div>

        {/* Sync Logs Table */}
        <div className="lg:col-span-5 flex flex-col">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Log Sinkronisasi Konsensus Terkini
          </h3>
          <div className="flex-1 border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-xs max-h-[230px] overflow-y-auto">
            <div className="p-3 bg-gray-50 border-b border-gray-100 text-left grid grid-cols-12 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
              <div className="col-span-4">Waktu</div>
              <div className="col-span-5">Aksi / Node</div>
              <div className="col-span-3 text-right">Status</div>
            </div>
            {syncLogs.slice().reverse().map((log) => (
              <div key={log.id} className="p-3 border-b border-gray-50 grid grid-cols-12 items-center text-xs text-gray-600">
                <div className="col-span-4 font-mono font-medium text-[10px] text-gray-400">
                  {new Date(log.timestamp).toLocaleTimeString("id-ID")}
                </div>
                <div className="col-span-5">
                  <span className="font-semibold text-gray-800 text-[11px] block truncate">{log.action}</span>
                  <span className="text-[10px] text-gray-400 block truncate">{log.sourceNode.split(" ")[0]} ➔ {log.targetNode.split(" ")[0]}</span>
                </div>
                <div className="col-span-3 text-right flex justify-end">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    log.status === "SUCCESS"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}>
                    {log.status === "SUCCESS" ? (
                      <>
                        <CheckCircle className="h-2.5 w-2.5" /> OK ({log.recordsCount})
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-2.5 w-2.5" /> ERR
                      </>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
