"""Build a compact local-meter 3D tile from OpenStreetMap (Overpass API) for Kelikamera 3D demo.

Tile: Kehä I & Turunväylä (Leppävaara, Espoo) — dense highways, buildings, parks, and live LAM + Kelikamera stations.
Output: site/data/tile_leppavaara.json (chunk format designed to scale to multiple tiles across Finland).
"""
from __future__ import annotations

import io
import json
import math
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "data" / "tile_leppavaara.json"

# Expanded ~4.6 km x 3.8 km contiguous area: Kehä I (Tapiola/Otaniemi – Leppävaara – Konala) + Turunväylä
CENTER_LON = 24.816
CENTER_LAT = 60.214
SOUTH, WEST, NORTH, EAST = 60.197, 24.774, 60.231, 24.858

COS_LAT = math.cos(math.radians(CENTER_LAT))


def to_local(lon: float, lat: float) -> list[float]:
    """Convert WGS84 lon/lat to local meters [x, z] (x=east, z=-north for Three.js Y-up)."""
    x = (lon - CENTER_LON) * 111320.0 * COS_LAT
    z = -(lat - CENTER_LAT) * 110540.0
    return [round(x, 1), round(z, 1)]


def fetch_overpass() -> dict:
    query = f"""
[out:json][timeout:45];
(
  way["building"]({SOUTH},{WEST},{NORTH},{EAST});
  way["highway"~"^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|residential|unclassified|living_street|busway|service)$"]({SOUTH},{WEST},{NORTH},{EAST});
  way["railway"~"^(rail|light_rail)$"]({SOUTH},{WEST},{NORTH},{EAST});
  way["natural"~"^(wood|water|scrub|heath|grassland)$"]({SOUTH},{WEST},{NORTH},{EAST});
  way["landuse"~"^(forest|grass|meadow|recreation_ground|residential|commercial|industrial|retail|railway|construction)$"]({SOUTH},{WEST},{NORTH},{EAST});
  way["leisure"~"^(park|pitch|stadium|track)$"]({SOUTH},{WEST},{NORTH},{EAST});
  relation["leisure"="track"]({SOUTH},{WEST},{NORTH},{EAST});
  way["amenity"="parking"]({SOUTH},{WEST},{NORTH},{EAST});
);
(._;>;);
out body;
"""
    data = urllib.parse.urlencode({"data": query}).encode("utf-8")
    for endpoint in ("https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"):
        try:
            req = urllib.request.Request(endpoint, data=data, headers={"User-Agent": "Kelikamera3D-TileBuilder/1.0"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as exc:
            print(f"Mirror {endpoint} failed: {exc}")
    raise RuntimeError("All Overpass mirrors failed")


def parse_height(tags: dict) -> float:
    h = tags.get("height")
    if h:
        try:
            return max(3.5, min(75.0, float(str(h).replace("m", "").strip().split()[0])))
        except ValueError:
            pass
    lvl = tags.get("building:levels")
    if lvl:
        try:
            return max(3.5, min(75.0, float(lvl) * 3.2 + 1.5))
        except ValueError:
            pass
    btype = tags.get("building", "")
    if btype in ("apartments", "commercial", "office", "retail"):
        return 14.0
    if btype in ("house", "detached", "semidetached_house", "terrace"):
        return 6.0
    if btype in ("garage", "garages", "shed", "roof"):
        return 3.5
    return 9.5


def main() -> None:
    print("Fetching OSM data from Overpass API for Leppävaara / Kehä I…")
    osm = fetch_overpass()

    nodes: dict[int, tuple[float, float]] = {}
    for el in osm.get("elements", []):
        if el.get("type") == "node":
            nodes[el["id"]] = (el["lon"], el["lat"])

    buildings = []
    roads = []
    rails = []
    greens = []
    pitches = []
    waters = []
    urbans = []
    tracks = []

    ways_by_id: dict[int, list[list[float]]] = {}
    for el in osm.get("elements", []):
        if el.get("type") == "way":
            pts = [to_local(*nodes[nid]) for nid in el.get("nodes", []) if nid in nodes]
            if len(pts) >= 2:
                ways_by_id[el["id"]] = pts

    for el in osm.get("elements", []):
        if el.get("type") == "relation" and el.get("tags", {}).get("leisure") == "track":
            outers = [ways_by_id[m["ref"]] for m in el.get("members", []) if m.get("type") == "way" and m.get("role") == "outer" and m["ref"] in ways_by_id]
            inners = [ways_by_id[m["ref"]] for m in el.get("members", []) if m.get("type") == "way" and m.get("role") == "inner" and m["ref"] in ways_by_id]
            for o in outers:
                ring = o[:-1] if o[0] == o[-1] else o
                if len(ring) >= 3:
                    holes = [h[:-1] if h[0] == h[-1] else h for h in inners if len(h) >= 4]
                    tracks.append({"p": ring, "holes": holes})

    for el in osm.get("elements", []):
        if el.get("type") != "way":
            continue
        tags = el.get("tags", {})
        nds = el.get("nodes", [])
        pts = [to_local(*nodes[nid]) for nid in nds if nid in nodes]
        if len(pts) < 2:
            continue

        if "building" in tags and len(pts) >= 4:
            # Closed ring without duplicate last point
            ring = pts[:-1] if pts[0] == pts[-1] else pts
            if len(ring) >= 3:
                buildings.append({
                    "p": ring,
                    "h": round(parse_height(tags), 1),
                    "t": 1 if tags.get("building") in ("apartments", "residential", "office", "commercial", "retail", "yes") else 0,
                })
        elif "highway" in tags:
            hw = tags["highway"]
            if hw == "service" and tags.get("service") in ("parking_aisle", "driveway", "drive-through"):
                continue
            layer = 0
            if tags.get("bridge") in ("yes", "viaduct"):
                layer = 1
            elif str(tags.get("layer", "")).lstrip("-").isdigit():
                layer = max(-1, min(2, int(tags["layer"])))
            roads.append({
                "p": pts,
                "k": hw,
                "o": 1 if tags.get("oneway") == "yes" else 0,
                "l": int(tags["lanes"]) if str(tags.get("lanes", "")).isdigit() else 0,
                "b": layer,
            })
        elif tags.get("railway") in ("rail", "light_rail"):
            rails.append(pts)
        elif tags.get("natural") == "water" and len(pts) >= 4:
            ring = pts[:-1] if pts[0] == pts[-1] else pts
            if len(ring) >= 3:
                waters.append(ring)
        elif tags.get("leisure") in ("pitch", "stadium") and len(pts) >= 4:
            ring = pts[:-1] if pts[0] == pts[-1] else pts
            if len(ring) >= 3:
                pitches.append(ring)
        elif (tags.get("natural") in ("wood", "scrub", "heath", "grassland") or tags.get("landuse") in ("forest", "grass", "meadow", "recreation_ground") or tags.get("leisure") == "park") and len(pts) >= 4:
            ring = pts[:-1] if pts[0] == pts[-1] else pts
            if len(ring) >= 3:
                is_wood = 1 if (tags.get("natural") == "wood" or tags.get("landuse") == "forest") else 0
                greens.append({"p": ring, "w": is_wood})
        elif tags.get("leisure") == "track" and len(pts) >= 4:
            is_horse = tags.get("sport") in ("horse_racing", "equestrian", "harness_racing") or len(pts) > 25
            tracks.append({"p": pts, "w": 20 if is_horse else 8})
        elif (tags.get("amenity") == "parking" or tags.get("landuse") in ("residential", "commercial", "industrial", "retail", "railway", "construction")) and len(pts) >= 4:
            ring = pts[:-1] if pts[0] == pts[-1] else pts
            if len(ring) >= 3:
                uk = 2 if tags.get("amenity") == "parking" else (1 if tags.get("landuse") in ("commercial", "industrial", "retail", "railway") else 0)
                urbans.append({"p": ring, "k": uk})

    # Bake Terrarium DEM elevation grid (keyless, uses MML open DEM in Finland)
    pad_lon, pad_lat = 0.012, 0.008
    s2, w2, n2, e2 = SOUTH - pad_lat, WEST - pad_lon, NORTH + pad_lat, EAST + pad_lon

    def lonlat_to_tile_xy(lon: float, lat: float, z: int) -> tuple[float, float]:
        n = 2 ** z
        x = (lon + 180.0) / 360.0 * n
        lat_r = math.radians(lat)
        y = (1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n
        return x, y

    z_dem = 13
    tx0, ty0 = lonlat_to_tile_xy(w2, n2, z_dem)
    tx1, ty1 = lonlat_to_tile_xy(e2, s2, z_dem)
    imgs = {}
    for tx in range(int(math.floor(tx0)), int(math.floor(tx1)) + 1):
        for ty in range(int(math.floor(ty0)), int(math.floor(ty1)) + 1):
            url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z_dem}/{tx}/{ty}.png"
            req = urllib.request.Request(url, headers={"User-Agent": "kelikamera-3d"})
            with urllib.request.urlopen(req, timeout=15) as r:
                imgs[(tx, ty)] = Image.open(io.BytesIO(r.read())).convert("RGB")

    cols, rows = 120, 120
    raw_h = []
    for row in range(rows):
        lat = n2 + (s2 - n2) * (row / (rows - 1))
        for col in range(cols):
            lon = w2 + (e2 - w2) * (col / (cols - 1))
            fx, fy = lonlat_to_tile_xy(lon, lat, z_dem)
            tx, ty = int(math.floor(fx)), int(math.floor(fy))
            px = min(255, max(0, int((fx - tx) * 256)))
            py = min(255, max(0, int((fy - ty) * 256)))
            r_v, g_v, b_v = imgs[(tx, ty)].getpixel((px, py))
            raw_h.append((r_v * 256.0 + g_v + b_v / 256.0) - 32768.0)

    min_h, max_h = min(raw_h), max(raw_h)
    terrain = {
        "cols": cols,
        "rows": rows,
        "minX": round((w2 - CENTER_LON) * 111320.0 * COS_LAT, 1),
        "maxX": round((e2 - CENTER_LON) * 111320.0 * COS_LAT, 1),
        "minZ": round(-(n2 - CENTER_LAT) * 110540.0, 1),
        "maxZ": round(-(s2 - CENTER_LAT) * 110540.0, 1),
        "minElev": round(min_h, 1),
        "maxElev": round(max_h, 1),
        "h": [round(h - min_h, 1) for h in raw_h],
    }

    tile = {
        "id": "leppavaara_keha1",
        "name": "Kehä I · Leppävaara–Tapiola",
        "center": [CENTER_LON, CENTER_LAT],
        "bounds": [SOUTH, WEST, NORTH, EAST],
        "terrain": terrain,
        "buildings": buildings,
        "roads": roads,
        "rails": rails,
        "greens": greens,
        "urbans": urbans,
        "tracks": tracks,
        "pitches": pitches,
        "waters": waters,
    }
    OUT.write_text(json.dumps(tile, separators=(",", ":")))
    size_kb = OUT.stat().st_size / 1024
    print(f"Saved {OUT.relative_to(ROOT)} ({size_kb:.1f} KB): "
          f"{len(buildings)} buildings, {len(roads)} roads, {len(rails)} rails, {len(greens)} green areas, {len(urbans)} urban areas, {len(tracks)} tracks, {len(pitches)} pitches, {len(waters)} water bodies")


if __name__ == "__main__":
    main()
