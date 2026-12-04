"use client";

import { useEffect, useState } from "react";
import { getKleapDb } from "@/lib/kleap-db";
import { UserButton, AuthGate } from "@/components/auth/KleapAuth";

type RequestRow = { id: number; tracking_code: string; name: string; phone: string; service_type: string; status: string; created_at: string; admin_note?: string };
const filters = ["Semua", "Diterima", "Diproses", "Selesai", "Ditolak"];

export default function AdminDashboard() {
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [filter, setFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<RequestRow | null>(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadRows() {
    const db = getKleapDb();
    if (!db) { setLoading(false); return; }
    let request = db.from("service_requests").select("*").order("created_at", { ascending: false });
    if (filter !== "Semua") request = request.eq("status", filter);
    const { data, error } = await request;
    if (error) {
      setRows([]);
      setMessage('Data pengajuan belum dapat dimuat. Pastikan akun admin sudah masuk.');
    } else {
      setRows((data ?? []) as RequestRow[]);
    }
    setLoading(false);
  }

  useEffect(() => { loadRows(); }, [filter]);

  async function changeStatus(status: string) {
    const db = getKleapDb();
    if (!db || !selected) return;
    const { error } = await db.from("service_requests").update({ status, admin_note: note }).eq("id", selected.id);
    if (error) {
      setMessage('Status belum tersimpan. Silakan coba lagi setelah akun terverifikasi.');
      return;
    }
    setSelected(null); setNote(""); setMessage("Status pengajuan berhasil diperbarui."); loadRows();
  }

  const visible = rows.filter((row) => `${row.name} ${row.tracking_code} ${row.service_type}`.toLowerCase().includes(query.toLowerCase()));
  const count = (status: string) => rows.filter((row) => row.status === status).length;

  return <AuthGate><div className="min-h-screen bg-[#F4F7F4] text-[#173E31]">
    <header className="flex items-center justify-between border-b bg-white px-5 py-4 sm:px-8"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#C9A24D]">Ruang kerja desa</p><h1 className="text-xl font-bold">Dashboard Admin</h1></div><UserButton client:only="react" /></header>
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <div className="grid gap-4 sm:grid-cols-4">{["Diterima", "Diproses", "Selesai", "Ditolak"].map((status) => <div className="rounded-2xl bg-white p-5 shadow-sm" key={status}><p className="text-sm text-slate-500">{status}</p><p className="mt-2 text-3xl font-bold">{count(status)}</p></div>)}</div>
      <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="text-xl font-bold">Pengajuan layanan</h2><p className="mt-1 text-sm text-slate-500">Pantau dan perbarui status permohonan warga.</p></div><div className="flex flex-col gap-2 sm:flex-row"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama atau kode" className="rounded-xl border px-4 py-2 text-sm" /><select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border px-4 py-2 text-sm">{filters.map((item) => <option key={item}>{item}</option>)}</select></div></div>
      {message && <p className="mt-4 rounded-xl bg-[#E8F3EC] p-3 text-sm font-semibold text-[#1F5F4A]">{message}</p>}
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-3">Kode</th><th className="px-3 py-3">Pemohon</th><th className="px-3 py-3">Layanan</th><th className="px-3 py-3">Tanggal</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Aksi</th></tr></thead><tbody>{loading ? <tr><td colSpan={6} className="p-8 text-center">Memuat data…</td></tr> : visible.map((row) => <tr className="border-b last:border-0" key={row.id}><td className="px-3 py-4 font-semibold">{row.tracking_code}</td><td className="px-3 py-4">{row.name}<br /><span className="text-xs text-slate-500">{row.phone}</span></td><td className="px-3 py-4">{row.service_type}</td><td className="px-3 py-4">{new Date(row.created_at).toLocaleDateString("id-ID")}</td><td className="px-3 py-4"><span className="rounded-full bg-[#F7EFD9] px-3 py-1 text-xs font-semibold">{row.status}</span></td><td className="px-3 py-4"><button onClick={() => { setSelected(row); setNote(row.admin_note ?? ""); }} className="rounded-lg bg-[#1F5F4A] px-3 py-2 text-xs font-bold text-white">Kelola</button></td></tr>)}</tbody></table>{!loading && !visible.length && <p className="p-8 text-center text-sm text-slate-500">Belum ada pengajuan sesuai filter.</p>}</div></section>
    </main>
    {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-[#173E31]/40 p-5"><div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-[#C9A24D]">{selected.tracking_code}</p><h2 className="mt-2 text-xl font-bold">{selected.name}</h2><p className="text-sm text-slate-500">{selected.service_type}</p></div><button onClick={() => setSelected(null)} className="text-2xl text-slate-400">×</button></div><label className="mt-6 block text-sm font-semibold">Catatan admin<textarea value={note} onChange={(event) => setNote(event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border p-3" placeholder="Tambahkan catatan untuk pemohon" /></label><div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">{filters.slice(1).map((status) => <button key={status} onClick={() => changeStatus(status)} className="rounded-xl bg-[#1F5F4A] px-3 py-3 text-xs font-bold text-white">{status}</button>)}</div></div></div>}
  </div></AuthGate>;
}