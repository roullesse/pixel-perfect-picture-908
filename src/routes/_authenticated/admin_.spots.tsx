import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/SiteLayout";
import { parseSpotsCsv, STATUS_LABEL, type Spot } from "@/lib/spots";

export const Route = createFileRoute("/_authenticated/admin_/spots")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/compte" });
  },
  head: () => ({
    meta: [
      { title: "Gestion des spots — UrbexMaps" },
      { name: "description", content: "Ajouter, modifier et importer des spots." },
      { property: "og:title", content: "Gestion des spots — UrbexMaps" },
      { property: "og:description", content: "Administration des spots." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminSpots,
});

type Draft = Omit<Spot, "id" | "photos"> & { id?: string; photos: string };
const EMPTY: Draft = { title: "", description: "", difficulty: 1, access_tips: "", status: "a_verifier", lat: 0, lng: 0, photos: "", country: "France", region: "", departement: "" };
const field = "w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold";

function AdminSpots() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [d, setD] = useState<Draft>(EMPTY);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => supabase.from("spots").select("*").order("created_at", { ascending: false }).then(({ data }) => setSpots((data as Spot[]) ?? []));
  useEffect(() => {
    load();
    supabase.from("territories").select("name").eq("kind", "region").order("name").then(({ data }) => setRegions((data ?? []).map((r) => r.name)));
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const row = { ...d, photos: d.photos.split("|").map((s) => s.trim()).filter(Boolean), region: d.region || null, departement: d.departement || null };
    const { id, ...rest } = row;
    const { error } = id ? await supabase.from("spots").update(rest).eq("id", id) : await supabase.from("spots").insert(rest);
    setMsg(error ? error.message : id ? "Spot modifié." : "Spot ajouté.");
    if (!error) { setD(EMPTY); load(); }
  };

  const remove = async (id: string) => {
    if (!confirm("Supprimer ce spot ?")) return;
    await supabase.from("spots").delete().eq("id", id); load();
  };

  const setStatus = async (id: string, status: Spot["status"]) => {
    await supabase.from("spots").update({ status }).eq("id", id); load();
  };

  const importCsv = async (file: File) => {
    const rows = parseSpotsCsv(await file.text());
    if (!rows.length) { setMsg("Aucune ligne valide dans le fichier."); return; }
    const { error } = await supabase.from("spots").insert(rows);
    setMsg(error ? error.message : `${rows.length} spot(s) importé(s).`);
    load();
  };

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-6 py-24">
        <Link to="/admin" className="eyebrow">← Administration</Link>
        <h1 className="mt-4 text-5xl">Spots</h1>
        <p className="mt-3 text-muted-foreground">{spots.length} spot(s)</p>
        <div className="gold-rule mt-8" />

        <form onSubmit={save} className="mt-10 grid gap-5 border border-border bg-card p-8 md:grid-cols-2">
          <p className="eyebrow md:col-span-2">{d.id ? "Modifier le spot" : "Nouveau spot"}</p>
          <input required placeholder="Titre" value={d.title} onChange={(e) => set("title", e.target.value)} className={field} />
          <select value={d.status} onChange={(e) => set("status", e.target.value as Spot["status"])} className={field}>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <textarea placeholder="Description" value={d.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${field} md:col-span-2`} rows={3} />
          <textarea placeholder="Conseils d'accès" value={d.access_tips ?? ""} onChange={(e) => set("access_tips", e.target.value)} className={`${field} md:col-span-2`} rows={2} />
          <input required type="number" step="any" placeholder="Latitude" value={d.lat || ""} onChange={(e) => set("lat", parseFloat(e.target.value))} className={field} />
          <input required type="number" step="any" placeholder="Longitude" value={d.lng || ""} onChange={(e) => set("lng", parseFloat(e.target.value))} className={field} />
          <label className="text-sm">Difficulté (1-5)
            <input type="number" min={1} max={5} value={d.difficulty} onChange={(e) => set("difficulty", parseInt(e.target.value) || 1)} className={field} />
          </label>
          <select value={d.country} onChange={(e) => set("country", e.target.value)} className={field}>
            {["France", "Belgique", "Suisse", "Luxembourg", "Monaco", "Québec"].map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={d.region ?? ""} onChange={(e) => set("region", e.target.value)} className={field}>
            <option value="">Région (optionnel)</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input placeholder="Département (ex. Gironde)" value={d.departement ?? ""} onChange={(e) => set("departement", e.target.value)} className={field} />
          <input placeholder="Photos (URL, séparées par |)" value={d.photos} onChange={(e) => set("photos", e.target.value)} className={`${field} md:col-span-2`} />
          <div className="flex flex-wrap gap-4 md:col-span-2">
            <button className="btn-primary">{d.id ? "Enregistrer" : "Ajouter"}</button>
            {d.id && <button type="button" onClick={() => setD(EMPTY)} className="btn-outline">Annuler</button>}
          </div>
        </form>

        <div className="mt-8 border border-border p-8">
          <p className="eyebrow">Import CSV</p>
          <p className="mt-2 text-sm text-muted-foreground">Colonnes : titre, description, difficulte, conseils, statut, lat, lng, photos, pays, region, departement</p>
          <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} className="mt-4 text-sm" />
        </div>
        {msg && <p className="mt-6 text-sm text-gold">{msg}</p>}

        <div className="mt-12 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-border">{["Titre", "Lieu", "Statut", ""].map((h) => <th key={h} className="eyebrow py-3 pr-6 font-normal">{h}</th>)}</tr></thead>
            <tbody>
              {spots.map((s) => (
                <tr key={s.id} className="border-b border-border">
                  <td className="py-4 pr-6 font-serif text-lg">{s.title}</td>
                  <td className="py-4 pr-6 text-muted-foreground">{[s.departement, s.region, s.country].filter(Boolean).join(" · ")}</td>
                  <td className="py-4 pr-6">
                    <select value={s.status} onChange={(e) => setStatus(s.id, e.target.value as Spot["status"])} className="bg-transparent">
                      {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="py-4 whitespace-nowrap">
                    <button onClick={() => { setD({ ...s, photos: s.photos.join(" | ") }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mr-4 underline">Modifier</button>
                    <button onClick={() => remove(s.id)} className="text-destructive underline">Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PageShell>
  );
}
