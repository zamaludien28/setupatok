"use client";

import { useEffect, useState } from 'react';
import { getKleapDb } from '@/lib/kleap-db';
import { AuthGate } from '@/components/auth/KleapAuth';

type DataTab = 'news' | 'staff' | 'budgets';
const tabs: { key: DataTab; label: string }[] = [{ key: 'news', label: 'Berita' }, { key: 'staff', label: 'Perangkat Desa' }, { key: 'budgets', label: 'APBDes' }];

export default function AdminDataManager() {
  const [tab, setTab] = useState<DataTab>('news');
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState<Record<string, string>>({ title: '', excerpt: '', category: 'Pengumuman', name: '', position: '', budget_type: 'Belanja', amount: '', fiscal_year: '2025' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const db = getKleapDb();

  async function load() {
    if (!db) { setLoading(false); return; }
    setLoading(true);
    const { data } = await db.from(tab).select('*').order('created_at', { ascending: false });
    setRows(data ?? []); setLoading(false);
  }
  useEffect(() => { load(); }, [tab]);
  function update(key: string, value: string) { setForm((current) => ({ ...current, [key]: value })); }
  async function add(e: React.FormEvent) {
    e.preventDefault(); if (!db) return;
    const payload = tab === 'news' ? { title: form.title, excerpt: form.excerpt, category: form.category, published: true } : tab === 'staff' ? { name: form.name, position: form.position, active: true } : { category: form.title, budget_type: form.budget_type, amount: Number(form.amount), fiscal_year: Number(form.fiscal_year) };
    const { error } = await db.from(tab).insert(payload);
    setMessage(error ? 'Data belum tersimpan.' : 'Data berhasil ditambahkan.');
    if (!error) { setForm({ title: '', excerpt: '', category: 'Pengumuman', name: '', position: '', budget_type: 'Belanja', amount: '', fiscal_year: '2025' }); load(); }
  }
  async function remove(id: number) { if (!db || !confirm('Hapus data ini?')) return; await db.from(tab).delete().eq('id', id); load(); }
  return <AuthGate><section className="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap gap-2 border-b pb-4">{tabs.map((item) => <button key={item.key} onClick={() => { setTab(item.key); setMessage(''); }} className={`rounded-xl px-4 py-2 text-sm font-bold ${tab === item.key ? 'bg-[#1F5F4A] text-white' : 'bg-[#F1F5F1] text-[#1F5F4A]'}`}>{item.label}</button>)}</div>
    {message && <p className="mt-4 rounded-xl bg-[#E8F3EC] p-3 text-sm font-semibold text-[#1F5F4A]">{message}</p>}
    <form onSubmit={add} className="mt-5 grid gap-3 sm:grid-cols-2">
      {tab === 'news' && <><input required value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Judul berita" className="rounded-xl border p-3" /><input required value={form.category} onChange={(e) => update('category', e.target.value)} placeholder="Kategori" className="rounded-xl border p-3" /><textarea required value={form.excerpt} onChange={(e) => update('excerpt', e.target.value)} placeholder="Ringkasan berita" className="min-h-24 rounded-xl border p-3 sm:col-span-2" /></>}
      {tab === 'staff' && <><input required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Nama perangkat" className="rounded-xl border p-3" /><input required value={form.position} onChange={(e) => update('position', e.target.value)} placeholder="Jabatan" className="rounded-xl border p-3" /></>}
      {tab === 'budgets' && <><input required value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Nama pos anggaran" className="rounded-xl border p-3" /><select value={form.budget_type} onChange={(e) => update('budget_type', e.target.value)} className="rounded-xl border p-3"><option>Pendapatan</option><option>Belanja</option></select><input required type="number" value={form.amount} onChange={(e) => update('amount', e.target.value)} placeholder="Jumlah rupiah" className="rounded-xl border p-3" /><input required type="number" value={form.fiscal_year} onChange={(e) => update('fiscal_year', e.target.value)} placeholder="Tahun" className="rounded-xl border p-3" /></>}
      <button className="rounded-xl bg-[#C9A24D] px-4 py-3 font-bold text-[#173E31] sm:col-span-2">Tambah {tabs.find((item) => item.key === tab)?.label}</button>
    </form>
    <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="px-3 py-3">Data</th><th className="px-3 py-3">Keterangan</th><th className="px-3 py-3">Aksi</th></tr></thead><tbody>{loading ? <tr><td colSpan={3} className="p-6 text-center">Memuat data…</td></tr> : rows.map((row) => <tr key={row.id} className="border-b"><td className="px-3 py-3 font-semibold">{row.title ?? row.name ?? row.category}</td><td className="px-3 py-3 text-slate-500">{row.excerpt ?? row.position ?? `${row.budget_type} · Rp ${Number(row.amount).toLocaleString('id-ID')}`}</td><td className="px-3 py-3"><button onClick={() => remove(row.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700">Hapus</button></td></tr>)}</tbody></table></div>
  </section></AuthGate>;
}