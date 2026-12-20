import { expect, it } from "vitest";
import { POSTS, findPost } from "@/content/blog";
import { guides } from "@/content/blog/guides";
import { publicVisits } from "@/content/visites.server";
import { selectVisits } from "@/content/carte-gratuite";
import { articleSchema, SITE_URL } from "@/lib/seo";

it("keeps all three original guides and unique routes", () => {
  for (const slug of ["urbex-et-loi-que-risque-t-on-en-france", "materiel-premiere-sortie-urbex", "trouver-spot-urbex-pres-de-chez-soi"]) expect(findPost(slug)).toBeTruthy();
  expect(new Set(POSTS.map(p => p.slug)).size).toBe(POSTS.length);
  expect(findPost("missing-guide")).toBeNull();
});
it.each(guides)("publishes a structured, linked guide for $slug", p => {
  expect(p.keyword).toBeTruthy();
  expect(p.description.length).toBeLessThanOrEqual(155);
  expect(p.sections.length).toBeGreaterThan(1);
  expect(p.sections.some(s => s.h3?.length)).toBe(true);
  expect(articleSchema(p)["mainEntityOfPage"]).toBe(SITE_URL + "/blog/" + p.slug);
  for (const l of p.links) {
    if (l.to.startsWith("/blog/")) expect(findPost(l.to.slice(6))).toBeTruthy();
    else expect(["/urbex", "/tarifs", "/carte-urbex-gratuite", "/disclaimer"]).toContain(l.to);
  }
});
it("caps the stable public list before any display filter, reserving five member slots", () => {
  const example = publicVisits()[0]!;
  const rows = ["Nord", "Sud"].flatMap(region => Array.from({length: 80}, (_,i) => ({...example, region, name: String(i)})));
  const selected = selectVisits([...rows,...rows]);
  expect(selected).toEqual(selectVisits(rows));
  for (const r of ["Nord","Sud"]) expect(selected.filter(v => v.region === r).length + 5).toBe(50);
  expect(selected.some(v => v.name === "45")).toBe(false);
  expect(new Set(publicVisits().map(v => v.source)).size).toBe(publicVisits().length);
  for (const visit of publicVisits()) expect(Object.keys(visit).sort()).toEqual(["category","commune","country","dep","name","note","region","source"]);
});
