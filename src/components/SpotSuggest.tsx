import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABEL } from "@/lib/spots";

const field = "w-full border-b border-input bg-transparent py-2 outline-none focus:border-gold";
const COUNTRIES = ["France", "Belgique", "Suisse", "Luxembourg", "Monaco", "Québec"];
const STATE: Record<string, string> = { pending: "En attente", approved: "Validé · +0,50 €", rejected: "Refusé" };
void STATUS_LABEL;

type Row = { id: string; title: string; status: string; created_at: string };

export function SpotSuggest({ userId }: { userId: string }) {
  const [f, setF] = useState({ title: "", description: "", difficulty: 1, access_tips: "", lat: "", lng: "", country: "France", region: "", departement: "" });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [balance, setBalance] = useState(0);

  const load = async () => {
    const [{ data: s }, { data: w }] = await Promise.all([
      supabase.from("spot_suggestions").select("id,title,status,created_at").order("created_at", { ascending: false }),
      supabase.from("wallet_entries").select("amount"),
    ]);
    setRows((s as Row[]) ?? []);
    setBalance((w ?? []).reduce((t, e) => t + Number(e.amount), 0));
  };
  useEffect(() => { load(); }, []);

  const set = (k: keyof typeof f, v: string | number) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(f.lat.replace(",", ".")), lng = parseFloat(f.lng.replace(",", "."));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) { setMsg("Coordonnées invalides."); return; }
    setBusy(true); setMsg(null);
    let photo_path: string | null = null;
    if (file) {
      const path = `${userId}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await supabase.storage.from("spot-photos").upload(path, file);
      if (error) { setBusy(false); setMsg("Échec de l'envoi de la photo : " + error.message); return; }
      photo_path = path;
    }
    const { error } = await supabase.from("spot_suggestions").insert({
      user_id: userId, title: f.title.trim(), description: f.description || null, difficulty: f.difficulty,
      access_tips: f.access_tips || null, lat, lng, country: f.country, region: f.region || null, departement: f.departement || null, photo_path,
    });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setMsg("Merci ! Votre proposition est en attente de validation.");
    setF({ title: "", description: "", difficulty: 1, access_tips: "", lat: "", lng: "", country: "France", region: "", departement: "" });
    setFile(null); load();
  };

  return (
    <div className="mt-12 border border-border bg-card p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <p className="eyebrow">Proposer un spot</p>
        <p className="font-serif text-2xl">Ma cagnotte : <span className="text-gold">{balance.toFixed(2).replace(".", ",")} €</span></p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Chaque spot validé par notre équipe vous rapporte 0,50 € dans votre cagnotte.</p>
      <form onSubmit={submit} className="mt-6 grid gap-5 md:grid-cols-2">
        <input required minLength={3} placeholder="Nom du lieu" value={f.title} onChange={(e) => set("title", e.target.value)} className={field} />
        <label className="text-sm">Difficulté (1-5)
          <input type="number" min={1} max={5} value={f.difficulty} onChange={(e) => set("difficulty", Math.min(5, Math.max(1, parseInt(e.target.value) || 1)))} className={field} />
        </label>
        <textarea placeholder="Description" value={f.description} onChange={(e) => set("description", e.target.value)} className={`${field} md:col-span-2`} rows={3} />
        <textarea placeholder="Conseils d'accès" value={f.access_tips} onChange={(e) => set("access_tips", e.target.value)} className={`${field} md:col-span-2`} rows={2} />
        <input required inputMode="decimal" placeholder="Latitude (ex. 45.7640)" value={f.lat} onChange={(e) => set("lat", e.target.value)} className={field} />
        <input required inputMode="decimal" placeholder="Longitude (ex. 4.8357)" value={f.lng} onChange={(e) => set("lng", e.target.value)} className={field} />
        <select value={f.country} onChange={(e) => set("country", e.target.value)} className={field}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input placeholder="Région (optionnel)" value={f.region} onChange={(e) => set("region", e.target.value)} className={field} />
        <input placeholder="Département (optionnel)" value={f.departement} onChange={(e) => set("departement", e.target.value)} className={field} />
        <label className="text-sm">Photo
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-2 block text-sm" />
        </label>
        <button disabled={busy} className="btn-primary md:col-span-2">{busy ? "Envoi…" : "Envoyer la proposition"}</button>
      </form>
      {msg && <p className="mt-4 text-sm text-gold">{msg}</p>}
      {rows.length > 0 && (
        <ul className="mt-8 space-y-2 text-sm">
          {rows.map((r) => <li key={r.id} className="flex justify-between border-b border-border py-2"><span>{r.title}</span><span className="text-muted-foreground">{STATE[r.status]}</span></li>)}
        </ul>
      )}
    </div>
  );
}
