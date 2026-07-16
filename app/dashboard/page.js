"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

function StatusBadge({ apiKey }) {
  const expired = apiKey.expiresAt && new Date(apiKey.expiresAt).getTime() < Date.now();
  if (!apiKey.enabled) return <span className="status-dot dead" title="Nonaktif" />;
  if (expired) return <span className="status-dot warn" title="Expired" />;
  return <span className="status-dot live" title="Aktif" />;
}

export default function DashboardPage() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    customKey: "",
    note: "",
    maxDevices: "",
    expiresAtLocal: "",
    unlimited: true,
    noExpiry: true,
  });
  const [saving, setSaving] = useState(false);

  const loadKeys = useCallback(async () => {
    const res = await fetch("/api/keys");
    if (res.ok) {
      const data = await res.json();
      setKeys(data.keys);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadKeys();
    // "otomatis sinkron": poll every 15s so device counts / status stay fresh
    const t = setInterval(loadKeys, 15000);
    return () => clearInterval(t);
  }, [loadKeys]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);

    const { wibInputToUtcIso } = await import("../../lib/time");

    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customKey: form.customKey,
        note: form.note,
        maxDevices: form.unlimited ? null : form.maxDevices,
        expiresAt: form.noExpiry ? null : wibInputToUtcIso(form.expiresAtLocal),
      }),
    });

    setSaving(false);
    if (res.ok) {
      setForm({
        customKey: "",
        note: "",
        maxDevices: "",
        expiresAtLocal: "",
        unlimited: true,
        noExpiry: true,
      });
      setShowForm(false);
      loadKeys();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Semua Key</h1>
          <p className="text-muted text-sm mt-0.5">{keys.length} key terdaftar · sinkron tiap 15 detik</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="bg-mint text-ink text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
        >
          {showForm ? "Batal" : "+ Buat Key"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="keycard p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-muted mb-1.5 uppercase tracking-wide">
                Key (kosongkan untuk generate otomatis)
              </label>
              <input
                value={form.customKey}
                onChange={(e) => setForm({ ...form, customKey: e.target.value })}
                placeholder="REXNH-KEY-XXXXXXXX"
                className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-mint"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1.5 uppercase tracking-wide">
                Catatan (opsional)
              </label>
              <input
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Diberikan ke user123"
                className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-mint"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs text-muted uppercase tracking-wide mb-1.5">
                <input
                  type="checkbox"
                  checked={form.unlimited}
                  onChange={(e) => setForm({ ...form, unlimited: e.target.checked })}
                />
                Batas device: tanpa batas
              </label>
              {!form.unlimited && (
                <input
                  type="number"
                  min="1"
                  value={form.maxDevices}
                  onChange={(e) => setForm({ ...form, maxDevices: e.target.value })}
                  placeholder="cth. 2"
                  className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-mint"
                />
              )}
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs text-muted uppercase tracking-wide mb-1.5">
                <input
                  type="checkbox"
                  checked={form.noExpiry}
                  onChange={(e) => setForm({ ...form, noExpiry: e.target.checked })}
                />
                Masa aktif: tanpa batas waktu
              </label>
              {!form.noExpiry && (
                <input
                  type="datetime-local"
                  value={form.expiresAtLocal}
                  onChange={(e) => setForm({ ...form, expiresAtLocal: e.target.value })}
                  className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-mint"
                />
              )}
              <p className="text-[11px] text-muted mt-1">Waktu di atas dalam zona WIB (UTC+7)</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-mint text-ink text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Key"}
          </button>
        </form>
      )}

      <div className="keycard divide-y divide-line">
        {loading && <p className="p-5 text-muted text-sm">Memuat...</p>}
        {!loading && keys.length === 0 && (
          <p className="p-5 text-muted text-sm">Belum ada key. Buat key pertama kamu.</p>
        )}
        {keys.map((k) => (
          <Link
            key={k.id}
            href={`/dashboard/keys/${k.id}`}
            className="flex items-center justify-between px-5 py-4 hover:bg-panel2 transition-colors"
          >
            <div className="flex items-center gap-3">
              <StatusBadge apiKey={k} />
              <div>
                <div className="font-mono text-sm text-white">{k.value}</div>
                <div className="text-xs text-muted mt-0.5">{k.note || "Tanpa catatan"}</div>
              </div>
            </div>
            <div className="text-right text-xs text-muted">
              <div>{k._count.devices} device{k.maxDevices ? ` / ${k.maxDevices}` : ""}</div>
              <div className="mt-0.5">{k.expiresAt ? "Ada batas waktu" : "Tanpa batas waktu"}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
