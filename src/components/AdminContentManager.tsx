"use client";

import { useEffect, useState } from "react";
import { getKleapDb } from "@/lib/kleap-db";
import { AuthGate } from "@/components/auth/KleapAuth";

const tabs = ["Profil Desa", "Dokumen", "Galeri"] as const;
type ContentTab = typeof tabs[number];
export default function AdminContentManager() {
  const [tab, setTab] = useState<ContentTab>("Profil Desa");
  const [profile, setProfile] = useState<any>({ village_name:"Desa Setupatok", history:"", vision:"", mission:"", head_message:"", population:"", households:"", rt_rw:"", area:"" });
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({ title:"", category:"Dokumen", url:"", type:"Foto" });
  const [message, setMessage] = useState("");
  const db = getKleapDb();
  async function load() {
    if (!db) return;
    if (tab === "Profil Desa") { const { data } = await db.from("village_profile").select("*").limit(1); if (data?.[0]) setProfile(data[0]); }
    if (tab === "Dokumen") { const { data } = await db.from("documents").select("*").order("created_at", { ascending:false }); setRows(data ?? []); }
    if (tab === "Galeri") { const { data } = await db.from("galleries").select("*").order("created_at", { ascending:false }); setRows(data ?? []); }
  }
  useEffect(() => { load(); }, [tab]);
  async function saveProfile(e: React.FormEvent) { e.preventDefault(); if (!db) return; const { error } = await db.from("village_profile").upsert({ ...profile, id: profile.id || 1, population:Number(profile.population)||0, households:Number(profile.households)||0 }); setMessage(error ? "Profil belum tersimpan." : "Profil desa berhasil diperbarui."); }
  async function add(e: React.FormEvent) { e.preventDefault(); if (!db) return; const table = tab === "Dokumen" ? "documents" : "galleries"; const payload = tab === "Dokumen" ? { title:form.title, category:form.category, file_url:form.url } : { title:form.title, media_url:form.url, media_type:form.type }; const { error } = await db.from(table).insert(payload); setMessage(error ? "Data belum tersimpan." : "Data berhasil ditambahkan."); if (!error) { setForm({ title:"", category:"Dokumen", url:"", type:"Foto" }); load(); } }
  async function remove(id:number) { if (!db || !confirm("Hapus data ini?")) return; await db.from(tab === "Dokumen" ? "documents" : "galleries").delete().eq("id", id); load(); }
  return <AuthGate><section className="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-wrap gap-2 border-b pb-4">{tabs.map(item => <button key={item} onClick={() => {setTab(item);setMessage("")}} className={`rounded-xl px-4 py-2 text-sm font-bold ${tab===item ? "bg-[#1F5F4A] text-white" : "bg-[#F1F5F1] text-[#1F5F4A]"}`}>{item}</button>)}</div>{message && <p className="mt-4 rounded-xl bg-[#E8F3EC] p-3 text-sm font-semibold text-[#1F5F4A]">{message}</p>}{tab === "Profil Desa" ? <form onSubmit={saveProfile} className="mt-5 grid gap-3 sm:grid-cols-2">{[["village_name","Nama desa"],["population","Jumlah penduduk"],["households","Jumlah KK"],["rt_rw","RT/RW"],["area","Luas wilayah"],["head_message","Sambutan kepala desa"],["vision","Visi"],["mission","Misi"],["history","Sejarah"]].map(([key,label]) => <label key={key} className="text-sm font-semibold">{label}<textarea value={profile[key] ?? ""} onChange={e=>setProfile({...profile,[key]:e.target.value})} className="mt-1 min-h-12 w-full rounded-xl border p-3" /></label>)}<button className="rounded-xl bg-[#C9A24D] px-4 py-3 font-bold text-[#173E31] sm:col-span-2">Simpan profil desa</button></form> : <><form onSubmit={add} className="mt-5 grid gap-3 sm:grid-cols-3"><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder={tab === "Dokumen" ? "Judul dokumen" : "Judul galeri"} className="rounded-xl border p-3" /><input required value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder={tab === "Dokumen" ? "Tautan dokumen" : "Tautan foto/video"} className="rounded-xl border p-3" />{tab === "Dokumen" ? <input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Kategori" className="rounded-xl border p-3" /> : <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className="rounded-xl border p-3"><option>Foto</option><option>Video</option></select>}<button className="rounded-xl bg-[#C9A24D] px-4 py-3 font-bold text-[#173E31] sm:col-span-3">Tambah {tab}</button></form><div className="mt-6 space-y-2">{rows.map(row=><div key={row.id} className="flex items-center justify-between rounded-xl border p-4"><div><p className="font-semibold">{row.title}</p><p className="text-sm text-slate-500">{row.file_url || row.media_url}</p></div><button onClick={()=>remove(row.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700">Hapus</button></div>)}</div></>}</section></AuthGate>;
}