"""
把 data-raw/ 中的原始数据处理为前端使用的 GeoJSON（public/data/）。
统一属性名（弹窗字段名见 i18n 的 fields.*），坐标保留 4 位小数（约 10 米）。
用法：python -I scripts/build_data.py
"""
import os, re, json, zipfile, html
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data-raw")
OUT = os.path.join(ROOT, "public", "data")
AREAS = {
    "vienna":  (15.8, 47.6, 17.4, 48.8),
    "italy":   (12.8, 42.2, 13.7, 43.3),
    "corinth": (21.6, 37.8, 23.2, 38.5),
    "murcia":  (-2.3, 37.3, -0.7, 38.4),
}

def rnd(c):
    # 递归保留 4 位小数
    return [rnd(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 4), round(c[1], 4)]

def vertices(geom):
    t, c = geom["type"], geom["coordinates"]
    if t == "LineString": return c
    if t == "MultiLineString": return [p for line in c for p in line]
    if t == "Point": return [c]
    return []

def in_area(geom, area):
    w, s, e, n = area
    return any(w <= x <= e and s <= y <= n for x, y in vertices(geom)[:] if True)

def clean(props):
    return {k: v for k, v in props.items() if v not in (None, "", "Unknown")}

def feature(geom, props):
    return {"type": "Feature", "geometry": {"type": geom["type"], "coordinates": rnd(geom["coordinates"])}, "properties": clean(props)}

def save(name, feats):
    path = os.path.join(OUT, name + ".geojson")
    with open(path, "w", encoding="utf8") as f:
        json.dump({"type": "FeatureCollection", "features": feats}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{name}: {len(feats)} features, {os.path.getsize(path)//1024} KB")

# ---------- EFSM20 ----------
def efsm20():
    d = json.load(open(os.path.join(RAW, "efsm20_cf_top.geojson"), encoding="utf8"))
    out = []
    for f in d["features"]:
        p = f["properties"]
        out.append(feature(f["geometry"], {
            "code": p.get("idfs"), "faultType": p.get("faulttype"),
            "dip": p.get("dipavg"), "rake": p.get("rakeavg"), "lengthKm": p.get("length"),
            "depthMinKm": p.get("mindepth"), "depthMaxKm": p.get("maxdepth"),
            "slipRate": p.get("sramean") and round(p["sramean"], 2), "mwMax": p.get("mwmaxavg"),
            "source": "EFSM20 (EFEHR/INGV, CC BY 4.0)"}))
    return out

# ---------- EMSC ----------
def emsc(name):
    feats = []
    for line in open(os.path.join(RAW, f"emsc_{name}.txt"), encoding="utf8"):
        if line.startswith("#") or not line.strip(): continue
        c = line.rstrip("\n").split("|")
        try:
            lat, lon, dep, mag = float(c[2]), float(c[3]), float(c[4]), float(c[10])
        except ValueError:
            continue
        feats.append(feature({"type": "Point", "coordinates": [lon, lat]}, {
            "time": c[1].replace("T", " ").rstrip("Z")[:19] + " UTC", "mag": mag, "magType": c[9],
            "depthKm": dep, "region": c[12].title(), "eventId": c[0], "source": "EMSC"}))
    # 震级大的画在上层
    feats.sort(key=lambda f: f["properties"]["mag"])
    return feats

# ---------- NOAFaults ----------
def noafaults():
    z = zipfile.ZipFile(os.path.join(RAW, "NOAFaults_v7.0.kmz"))
    kml = z.read("doc.kml")
    ns = {"k": "http://www.opengis.net/kml/2.2"}
    root = ET.fromstring(kml)
    feats = []
    for pm in root.iter("{http://www.opengis.net/kml/2.2}Placemark"):
        desc = pm.findtext("k:description", default="", namespaces=ns)
        rows = dict(re.findall(r"<td>([^<]+)</td>\s*<td>([^<]*)</td>", desc))
        lines = []
        for ls in pm.iter("{http://www.opengis.net/kml/2.2}LineString"):
            txt = ls.findtext("k:coordinates", default="", namespaces=ns).split()
            pts = [[float(v) for v in t.split(",")[:2]] for t in txt]
            if len(pts) >= 2: lines.append(pts)
        if not lines: continue
        geom = {"type": "LineString", "coordinates": lines[0]} if len(lines) == 1 else {"type": "MultiLineString", "coordinates": lines}
        length = rows.get("Length (km)", "").replace(",", ".")
        feats.append(feature(geom, {
            "name": html.unescape(rows.get("Fault Name", pm.findtext("k:name", default="", namespaces=ns))),
            "code": rows.get("Fault Code"), "kinematics": rows.get("Kinematics"),
            "lengthKm": round(float(length), 1) if re.fullmatch(r"[\d.]+", length) else None,
            "setting": rows.get("Geological Setting"), "reliability": rows.get("Location Reliability"),
            "paleoseismology": rows.get("Paleoseismology"),
            "source": "NOAFaults v7.0 (NOA, CC BY 4.0)"}))
    return feats

# ---------- QAFI ----------
def qafi():
    d = json.load(open(os.path.join(RAW, "qafi_murcia.geojson"), encoding="utf8"))
    return [feature(f["geometry"], {
        "name": p.get("FaultName"), "section": p.get("SectionNam"), "code": p.get("ID"),
        "setting": p.get("Geological"), "compiler": p.get("NameOfComp"),
        "source": "QAFI v4 (IGME)"}) for f in d["features"] for p in [f["properties"]]]

def main():
    os.makedirs(OUT, exist_ok=True)
    eu = efsm20()
    save("eu_faults", eu)
    save("vienna_faults", [f for f in eu if in_area(f["geometry"], AREAS["vienna"])])
    save("italy_faults", [f for f in eu if in_area(f["geometry"], AREAS["italy"])])
    save("corinth_faults", [f for f in noafaults() if in_area(f["geometry"], AREAS["corinth"])])
    save("murcia_faults", qafi())
    for name in ("europe", "vienna", "italy", "corinth", "murcia"):
        save(("eu" if name == "europe" else name) + "_quakes", emsc(name))

if __name__ == "__main__":
    main()
