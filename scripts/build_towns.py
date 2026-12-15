"""
城镇点数据（暴露分析用）：GeoNames cities1000 → public/data/towns.json
用法：python -I scripts/fetch_data.py（会下载 data-raw/geonames/cities1000.zip）
      python -I scripts/build_towns.py

数据：GeoNames, https://www.geonames.org （CC BY 4.0）
  https://download.geonames.org/export/dump/cities1000.zip
  人口 > 5000 的城镇及一级行政中心；字段说明见 https://download.geonames.org/export/dump/readme.txt
处理：裁剪到欧洲 + 地中海（与地震目录范围一致），只保留居民点（feature class P），
      字段精简为 名称、国家代码、经度、纬度、人口。
"""
import io, json, os, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data-raw", "geonames", "cities1000.zip")
OUT = os.path.join(ROOT, "public", "data", "towns.json")
BBOX = (-25, 34, 45, 72)  # 与 EMSC 欧洲目录范围一致

def main():
    z = zipfile.ZipFile(SRC)
    rows = []
    for line in io.TextIOWrapper(z.open("cities1000.txt"), encoding="utf8"):
        c = line.rstrip("\n").split("\t")
        # 列：0 geonameid, 1 name, 2 asciiname, 4 latitude, 5 longitude, 6 feature class, 8 country code, 14 population
        if c[6] != "P":
            continue
        lat, lon = float(c[4]), float(c[5])
        if not (BBOX[0] <= lon <= BBOX[2] and BBOX[1] <= lat <= BBOX[3]):
            continue
        rows.append([c[1], c[8], round(lon, 4), round(lat, 4), int(c[14] or 0)])
    rows.sort(key=lambda r: -r[4])
    out = {
        "source": "GeoNames cities1000 (CC BY 4.0), https://www.geonames.org",
        "fields": ["name", "cc", "lon", "lat", "pop"],
        "rows": rows,
    }
    with open(OUT, "w", encoding="utf8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print("towns:", len(rows), "size:", os.path.getsize(OUT), "bytes")

if __name__ == "__main__":
    sys.exit(main())
