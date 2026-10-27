import { urbexEtLoi } from "./urbex-et-loi";
import { materielPremiereSortie } from "./materiel-premiere-sortie-urbex";
import { trouverSpotPres } from "./trouver-spot-urbex-pres-de-chez-soi";

export type BlogSection = { h2: string; paragraphs?: string[]; list?: string[]; h3?: { title: string; paragraphs: string[] }[] };
export type BlogPost = { slug: string; title: string; description: string; date: string; intro: string; sections: BlogSection[]; review?: string; links: { to: string; label: string }[] };

export const POSTS: BlogPost[] = [urbexEtLoi, materielPremiereSortie, trouverSpotPres];
export const findPost = (slug: string) => POSTS.find(p => p.slug === slug) ?? null;
