"""Generate one read-only PostgreSQL query. No connection or private data required."""
import csv
import json
import sys

def query(rows):
    candidates = []
    for row in rows:
        # Never compare town centroids to a building. Empty GPS fields stay null.
        lat, lon = row["Latitude publique"], row["Longitude publique"]
        if bool(lat) != bool(lon):
            raise ValueError("Incomplete public coordinates")
        if lat and not (-90 <= float(lat) <= 90 and -180 <= float(lon) <= 180):
            raise ValueError("Invalid public coordinates")
        if not row["Nom"].strip() or not row["Pays"].strip():
            raise ValueError("Missing name or country")
        candidates.append(dict(n=len(candidates)+1, label=row["Nom"], nation=row["Pays"],
                               latitude=float(lat) if lat else None, longitude=float(lon) if lon else None))
    # A dollar-quote delimiter cannot occur inside the JSON.
    data = json.dumps(candidates, ensure_ascii=False).replace("$", r"\u0024")
    def key(field):
        return f"regexp_replace(translate(lower({field}), 'àâäçéèêëîïôöùûüÿ', 'aaaceeeeiioouuuy'), '[^a-z0-9]', '', 'g')"
    return f"""-- Run privately with authorized read access to all rows. No changes.
-- n is the one-based record number, excluding the header.
-- Counts indicate possible matches for human review, never proof of absence.
WITH candidates AS (
 SELECT * FROM jsonb_to_recordset($data${data}$data$::jsonb)
 AS v(n int, label text, nation text, latitude float8, longitude float8)
), existing AS MATERIALIZED (
 SELECT {key('title')} AS name_key, {key('country')} AS country_key, lat, lng
 FROM public.spots
), names AS (
 SELECT country_key, name_key, count(*) AS hits FROM existing GROUP BY 1,2
)
SELECT c.n, c.label, coalesce(names.hits,0) AS same_name_country,
 CASE WHEN c.latitude IS NOT NULL THEN (
   SELECT count(*) FROM existing s WHERE abs(s.lat-c.latitude) <= 0.001
   AND 12742000 * asin(sqrt(least(1.0,
      power(sin(radians(s.lat-c.latitude)/2),2) +
      cos(radians(c.latitude))*cos(radians(s.lat))*power(sin(radians(s.lng-c.longitude)/2),2)
   ))) <= 100
 ) END AS within_100_metres
FROM candidates c LEFT JOIN names
 ON names.country_key = {key('c.nation')} AND names.name_key = {key('c.label')}
ORDER BY c.n;"""

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8-sig", newline="") as stream:
        print(query(csv.DictReader(stream, delimiter=";")))
