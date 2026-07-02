"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, PlusCircle } from "lucide-react";

type Category = { id: string; name: string };

const AGE_GROUPS = ["0-3m","3-6m","6-12m","1-1.5y","1.5-2y","2-3y"];
const TINTS      = ["sky","mint","blush","sun","lav","peach"];

export function AdminAddProductForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const blank = {
    slug:"", name:"", description:"",
    pricePaise:"", mrpPaise:"",
    emoji:"🧸", tint:"mint",
    ageGroup:"0-3m", gender:"unisex",
    sizes:"", colors:"",
    material:"", inStock:"0",
    isBestSeller:false, isNew:false,
    categoryId: categories[0]?.id ?? "",
  };
  const [f, setF] = useState(blank);
  const set = (k: keyof typeof blank) =>
    (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
      setF(p => ({ ...p, [k]: e.target.value }));
  const toggle = (k: "isBestSeller"|"isNew") => () => setF(p => ({ ...p, [k]: !p[k] }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          pricePaise: Math.round(parseFloat(f.pricePaise) * 100),
          mrpPaise:   Math.round(parseFloat(f.mrpPaise) * 100),
          inStock: parseInt(f.inStock, 10),
          sizes: f.sizes.split(",").map(s => s.trim()).filter(Boolean),
          colors: f.colors.split(",").map(c => c.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create product");
      toast.success(`"${data.name}" added!`);
      setF(blank);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const inp = "input-nz text-sm py-2";
  const lbl = "label-nz text-xs";

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div><label className={lbl} htmlFor="p-slug">Slug *</label>
        <input id="p-slug" required className={inp} placeholder="cloud-nine-onesie" value={f.slug} onChange={set("slug")} /></div>
      <div><label className={lbl} htmlFor="p-name">Name *</label>
        <input id="p-name" required className={inp} value={f.name} onChange={set("name")} /></div>
      <div><label className={lbl} htmlFor="p-emoji">Emoji</label>
        <input id="p-emoji" className={inp} value={f.emoji} onChange={set("emoji")} /></div>
      <div className="lg:col-span-3"><label className={lbl} htmlFor="p-desc">Description *</label>
        <textarea id="p-desc" required rows={2} className={inp + " w-full"} value={f.description} onChange={set("description")} /></div>
      <div><label className={lbl} htmlFor="p-price">Price ₹ *</label>
        <input id="p-price" required type="number" min="1" step="0.01" className={inp} value={f.pricePaise} onChange={set("pricePaise")} /></div>
      <div><label className={lbl} htmlFor="p-mrp">MRP ₹ *</label>
        <input id="p-mrp" required type="number" min="1" step="0.01" className={inp} value={f.mrpPaise} onChange={set("mrpPaise")} /></div>
      <div><label className={lbl} htmlFor="p-stock">In stock *</label>
        <input id="p-stock" required type="number" min="0" className={inp} value={f.inStock} onChange={set("inStock")} /></div>
      <div><label className={lbl} htmlFor="p-cat">Category *</label>
        <select id="p-cat" className={inp} value={f.categoryId} onChange={set("categoryId")}>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></div>
      <div><label className={lbl} htmlFor="p-age">Age group *</label>
        <select id="p-age" className={inp} value={f.ageGroup} onChange={set("ageGroup")}>
          {AGE_GROUPS.map(a => <option key={a} value={a}>{a}</option>)}
        </select></div>
      <div><label className={lbl} htmlFor="p-gender">Gender</label>
        <select id="p-gender" className={inp} value={f.gender} onChange={set("gender")}>
          {["unisex","girls","boys"].map(g => <option key={g} value={g}>{g}</option>)}
        </select></div>
      <div><label className={lbl} htmlFor="p-tint">Tint</label>
        <select id="p-tint" className={inp} value={f.tint} onChange={set("tint")}>
          {TINTS.map(t => <option key={t} value={t}>{t}</option>)}
        </select></div>
      <div><label className={lbl} htmlFor="p-sizes">Sizes (comma-sep)</label>
        <input id="p-sizes" className={inp} placeholder="S, M, L" value={f.sizes} onChange={set("sizes")} /></div>
      <div><label className={lbl} htmlFor="p-colors">Colors (comma-sep)</label>
        <input id="p-colors" className={inp} placeholder="Sky, Mint" value={f.colors} onChange={set("colors")} /></div>
      <div><label className={lbl} htmlFor="p-material">Material</label>
        <input id="p-material" className={inp} value={f.material} onChange={set("material")} /></div>
      <div className="flex items-center gap-6 pt-2">
        <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
          <input type="checkbox" checked={f.isBestSeller} onChange={toggle("isBestSeller")} className="rounded" />
          ⭐ Best seller
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
          <input type="checkbox" checked={f.isNew} onChange={toggle("isNew")} className="rounded" />
          ✨ New arrival
        </label>
      </div>
      <div className="md:col-span-2 lg:col-span-3">
        <button type="submit" disabled={busy} className="btn-sky disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
          {busy ? "Adding…" : "Add product"}
        </button>
      </div>
    </form>
  );
}
