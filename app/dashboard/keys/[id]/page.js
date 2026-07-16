"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatWIB, wibInputToUtcIso, utcToWibInputValue } from "../../../../lib/time";

export default function KeyDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [key, setKey] = useState(null);
  const [tab, setTab] = useState("detail");
  const [saving, setSaving] = useState(false);

  const [note, setNote] = useState("");
  const [unlimited, setUnlimited] = useState(true);
  const [maxDevices, setMaxDevices] = useState("");
  const [noExpiry, setNoExpiry] = useState(true);
  const [expiresAtLocal, setExpiresAtLocal] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/keys/${id}`);
    if (res.ok) {
      const data = await res.json();
      setKey(data.key);
      setNote(data.key.note || "");
      setUnlimited(data.key.maxDevices == null);
      setMaxDevices(data.key.maxDevices ?? "");
      setNoExpiry(data.key.expiresAt == null);
      setExpiresAtLocal(utcToWibInputValue(data.key.expiresAt));
    }
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000); // sinkron otomatis daftar device
    return () => clearInterval(t);
  }, [load]);

  async function saveDetail(e) {
    e.preventDefault();
    setSaving(true);
    await fetch(`/api/keys/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        note,
        maxDevices: unlimited ? null : maxDevices,
        expiresAt: noExpiry ? null : wibInputToUtcIso(expiresAtLocal),
      }),
    });
    setSaving(false);
    load();
  }

  async function toggleEnabled() {
    await fetch(`/api/keys/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !key.enabled }),
    });
    load();
  }

  async function deleteKey() {
    if (!confirm("Hapus key ini? Semua data device terkait juga akan dihapus.")) return;
    await fetch(`/api/keys/${id}`, { method: "DELETE" });
    router.push("/dashboard");
  }

  async function toggleBlockDevice(deviceId, blocked) {
    await fetch(`/api/keys/${id}/devices/${deviceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocked: !blocked }),
    });
    load();
  }

  async function removeDevice(deviceId) {
    if (!confirm("Hapus device ini dari key?")) return;
    await fetch(`/api/keys/${id}/devices/${deviceId}`, { method: "DELETE" });
    load();
  }

  if (!key) return <p className="text-muted text-sm">Memuat...</p>;

  const expired = key.expiresAt && new Date(key.expiresAt).getTime() < Date.now();

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => router.push("/dashboard")} className="text-xs text-muted hover:text-mint mb-3">
          ← Semua key
        </button>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`status-dot ${!key.enabled ? "dead" : expired ? "warn" : "live"}`} />
            <h1 className="font-mono text-lg text-white">{key.value}</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleEnabled}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                key.enabled
                  ? "border-rose text-rose hover:bg-rose/10"
                  : "border-mint text-mint hover:bg-mint/10"
              }`}
            >
              {key.enabled ? "Matikan Key" : "Aktifkan Key"}
            </button>
            <button
              onClick={deleteKey}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-line text-muted hover:text-rose hover:border-rose transition-colors"
            >
              Hapus Key
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-1 border-b border-line">
        {["detail", "devices"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize border-b-2 transition-colors ${
              tab === t ? "border-mint text-white" : "border-transparent text-muted hover:text-white"
            }`}
          >
            {t === "detail" ? "Detail" : `Device (${key.devices.length})`}
          </button>
        ))}
      </div>

      {tab === "detail" && (
        <form onSubmit={saveDetail} className="keycard p-5 space-y-4 max-w-lg">
          <div>
            <label className="block text-xs text-muted mb-1.5 uppercase tracking-wide">Catatan</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-mint"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs text-muted uppercase tracking-wide mb-1.5">
              <input type="checkbox" checked={unlimited} onChange={(e) => setUnlimited(e.target.checked)} />
              Batas device: tanpa batas
            </label>
            {!unlimited && (
              <input
                type="number"
                min="1"
                value={maxDevices}
                onChange={(e) => setMaxDevices(e.target.value)}
                className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-mint"
              />
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs text-muted uppercase tracking-wide mb-1.5">
              <input type="checkbox" checked={noExpiry} onChange={(e) => setNoExpiry(e.target.checked)} />
              Masa aktif: tanpa batas waktu
            </label>
            {!noExpiry && (
              <input
                type="datetime-local"
                value={expiresAtLocal}
                onChange={(e) => setExpiresAtLocal(e.target.value)}
                className="w-full bg-panel2 border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-mint"
              />
            )}
            <p className="text-[11px] text-muted mt-1">
              Saat ini: {formatWIB(key.expiresAt)} · waktu input dalam zona WIB (UTC+7)
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-mint text-ink text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>

          <div className="pt-3 border-t border-line text-xs text-muted space-y-1">
            <div>Dibuat: {formatWIB(key.createdAt)}</div>
            <div>Diubah terakhir: {formatWIB(key.updatedAt)}</div>
          </div>
        </form>
      )}

      {tab === "devices" && (
        <div className="keycard divide-y divide-line">
          {key.devices.length === 0 && (
            <p className="p-5 text-muted text-sm">
              Belum ada device yang memakai key ini. Device otomatis tercatat saat script melakukan validasi.
            </p>
          )}
          {key.devices.map((d) => (
            <div key={d.id} className="flex items-center justify-between px-5 py-4">
              <div>
                <div className="font-mono text-sm text-white flex items-center gap-2">
                  {d.deviceId}
                  {d.blocked && (
                    <span className="text-[10px] uppercase tracking-wide text-rose border border-rose rounded px-1.5 py-0.5">
                      Blokir
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted mt-1">
                  Pertama: {formatWIB(d.firstSeen)} · Terakhir: {formatWIB(d.lastSeen)} · {d.checkCount} cek
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => toggleBlockDevice(d.id, d.blocked)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                    d.blocked
                      ? "border-mint text-mint hover:bg-mint/10"
                      : "border-rose text-rose hover:bg-rose/10"
                  }`}
                >
                  {d.blocked ? "Buka Blokir" : "Blokir"}
                </button>
                <button
                  onClick={() => removeDevice(d.id)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-line text-muted hover:text-rose hover:border-rose"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
