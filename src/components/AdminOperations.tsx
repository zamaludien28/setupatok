"use client";

import { useEffect, useState } from "react";
import { getKleapDb } from "@/lib/kleap-db";

type DataSection = "complaints" | "messages" | "documents" | "galleries" | "budgets";
type DataRow = Record<string, any>;

const labels: Record<DataSection, string> = {
  complaints: "Pengaduan warga",
  messages: "Pesan kontak",
  documents: "Dokumen publik",
  galleries: "Galeri desa",
  budgets: "APBDes",
};

export default function AdminOperations() {
  const [section, setSection] = useState<DataSection>("complaints");
  const [rows, setRows] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState<Row>({});

  async function load() {
    const db = getKleapDb();
    if (!db) return;
    setLoading(true);
    const { data, error } = await db.from(section).select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as DataRow[]);
    if (error) setMessage("Data belum dapat dimuat. Pastikan akun admin sudah masuk.");
    setLoading(false);
  }

  useEffect(() => { load(); setForm({}); setMessage(""); }, [section]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const db = getKleapDb();
    if (!db) return;
    const payload = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== "" && value !== undefined));
    const { error } = await db.from(section).insert(payload);
    setMessage(error ? "Data belum tersimpan. Periksa isian Anda." : `${labels[section]} berhasil ditambahkan.`);
    if (!error) { setForm({}); load(); }
  }

  async function remove(id: number) {
    const db = getKleapDb();
    if (!db || !window.confirm("Hapus data ini?")) return;
    const { error } = await db.from(section).delete().eq("id", id);
    setMessage(error ? "Data belum dapat dihapus." : "Data berhasil dihapus.");
    if (!error) load();
  }

  const fields: Record<Section, { key: string; label: string; type?: string }[]> = {
    complaints: [{ key: "name", label: "Nama warga" }, { key: "contact", label: "Kontak" }, { key: "message", label: "Isi pengaduan" }],
    messages: [{ key: "name", label: "Nama" }, { key: "email", label: "Email", type: "email" }, { key: "message", label: "Pesan" }],
    documents: [{ key: "title", label: "Judul dokumen" }, { key: "category", label: "Kategori" }, { key: "file_url", label: "Tautan dokumen", type: "url" }],
    galleries: [{ key: "title", label: "Judul media" }, { key: "media_url", label: "Tautan foto/video", type: "url" }, { key: "media_type", label: "Jenis media" }],
    budgets: [{ key: "category", label: "Pos anggaran" }, { key: "budget_type", label: "Jenis (Pendapatan/Belanja)" }, { key: "amount", label: "Nominal", type: "number" }, { key: "fiscal_year", label: "Tahun", type: "number" }],
  };

  return <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap gap-2">{(Object.keys(labels) as DataSection[]).map((key) => <button key={key} onClick={() => setSection(key)} className={`rounded-full px-4 py-2 text-sm font-semibold ${section === key ? "bg-[#1F5F4A] text-white" : "bg-[#EEF4F0] text-[#1F5F4A]"}`}>{labels[key]}</button>)}</div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
      <form onSubmit={save} className="rounded-2xl bg-[#F4F7F4] p-4"><h2 className="font-bold">Tambah {labels[section]}</h2>{fields[section].map((field) => <label key={field.key} className="mt-3 block text-sm font-semibold">{field.label}<input required={field.key !== "contact" && field.key !== "email"} type={field.type ?? "text"} value={form[field.key] ?? ""} onChange={(event) => setForm({ ...form, [field.key]: field.type === "number" ? Number(event.target.value) : event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-normal" /></label>)}<button className="mt-4 w-full rounded-xl bg-[#1F5F4A] px-4 py-3 text-sm font-bold text-white">Simpan data</button>{message && <p className="mt-3 text-sm text-[#1F5F4A]">{message}</p>}</form>
      <div><h2 className="font-bold">Data tersimpan</h2>{loading ? <p className="mt-4 text-sm text-slate-500">Memuat data…</p> : <div className="mt-3 space-y-2">{rows.map((row) => <div key={row.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 p-4"><div><p className="font-semibold">{row.title ?? row.name ?? row.category ?? row.message?.slice(0, 70)}</p><p className="mt-1 text-xs text-slate-500">{row.status ?? row.email ?? row.amount ?? row.media_type ?? "Data desa"}</p></div>{row.id && <button onClick={() => remove(row.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600">Hapus</button>}</div>)}{!rows.length && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Belum ada data.</p>}</div>}</div>
    </div>
  </section>;
}
