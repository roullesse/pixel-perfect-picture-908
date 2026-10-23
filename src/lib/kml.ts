import { STATUS_LABEL, type Spot } from "@/lib/spots";

const escapeXml = (value: string) => value.replace(/[<>&"']/g, (character) => {
  const entities: Record<string, string> = { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" };
  return entities[character] ?? character;
}).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

/** Only serialize the access-filtered rows supplied by the authenticated map. */
export function spotsToKml(spots: readonly Spot[]): string {
  const placemarks = spots.filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lng) && Math.abs(s.lat) <= 90 && Math.abs(s.lng) <= 180).map(spot => {
    const description = [STATUS_LABEL[spot.status], `Difficulté : ${spot.difficulty}/5`, spot.description, spot.access_tips, [spot.departement, spot.region, spot.country].filter(Boolean).join(" · ")].filter(Boolean).join("\n\n");
    const fields = { statut: STATUS_LABEL[spot.status], difficulte: String(spot.difficulty), pays: spot.country, region: spot.region ?? "", departement: spot.departement ?? "", photos: spot.photos.join(" | ") };
    return `<Placemark><name>${escapeXml(spot.title)}</name><description>${escapeXml(description)}</description><ExtendedData>${Object.entries(fields).map(([name, value]) => `<Data name="${name}"><value>${escapeXml(value)}</value></Data>`).join("")}</ExtendedData><Point><coordinates>${spot.lng},${spot.lat},0</coordinates></Point></Placemark>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Ma carte UrbexMaps</name>${placemarks}</Document></kml>`;
}

export async function downloadKml(kml: string): Promise<void> {
  const filename = "urbexmaps-mes-spots.kml";
  const blob = new Blob([kml], { type: "application/vnd.google-earth.kml+xml;charset=utf-8" });
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Ma carte UrbexMaps" }); return; }
    catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}