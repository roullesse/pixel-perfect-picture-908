import { guides } from "./guides";
import { urbexEtLoi } from "./urbex-et-loi";
import { materielPremiereSortie } from "./materiel-premiere-sortie-urbex";
import { trouverSpotPres } from "./trouver-spot-urbex-pres-de-chez-soi";

export type BlogSection = { h2: string; paragraphs?: string[]; list?: string[]; h3?: { title: string; paragraphs: string[] }[] };
export type BlogPost = { keyword?: string; sources?: { label: string; url: string }[]; slug: string; title: string; description: string; date: string; /** Date de dernière mise à jour (AAAA-MM-JJ). */ updated?: string; /** Auteur nommé ; à défaut, l’organisation. */ author?: { name: string; url?: string }; image?: string; intro: string; sections: BlogSection[]; /** Note interne, jamais affichée. */ review?: string; links: { to: string; label: string }[] };

export const POSTS: BlogPost[] = [urbexEtLoi, materielPremiereSortie, trouverSpotPres, ...guides];
export const findPost = (slug: string) => POSTS.find(p => p.slug === slug) ?? null;
