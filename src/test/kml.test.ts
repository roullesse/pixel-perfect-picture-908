import { describe, expect, it } from "vitest";
import { spotsToKml } from "@/lib/kml";
import type { Spot } from "@/lib/spots";

const spot: Spot = { id: "test", title: 'Lieu <fictif> & "exemple"', description: "Exemple & description", difficulty: 3, access_tips: null, status: "a_verifier", lat: 46.5, lng: 2.25, photos: [], country: "France", region: null, departement: null };

describe("KML export", () => {
  it("exports supplied spots with longitude before latitude and valid XML", () => {
    const xml = new DOMParser().parseFromString(spotsToKml([spot]), "application/xml");
    expect(xml.querySelector("parsererror")).toBeNull();
    expect(xml.querySelector("Placemark name")?.textContent).toBe(spot.title);
    expect(xml.querySelector("coordinates")?.textContent).toBe("2.25,46.5,0");
    expect(xml.querySelector('Data[name="difficulte"] value')?.textContent).toBe("3");
  });
  it("does not include spots outside the supplied access-filtered rows", () => {
    expect(new DOMParser().parseFromString(spotsToKml([]), "application/xml").querySelectorAll("Placemark").length).toBe(0);
  });
  it("excludes invalid coordinates", () => {
    const xml = new DOMParser().parseFromString(spotsToKml([{ ...spot, lat: 91 }, { ...spot, lng: NaN }]), "application/xml");
    expect(xml.querySelectorAll("Placemark").length).toBe(0);
  });
});