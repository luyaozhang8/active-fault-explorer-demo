"""
下载演示所用的开放数据（原始文件存入 data-raw/，不纳入版本库）。
用法：python -I scripts/fetch_data.py   然后运行 scripts/build_data.py 生成 public/data/*.geojson

数据来源：
  EFSM20   https://services.seismofaults.eu/EFSM20/ows   （EFEHR/INGV，CC BY 4.0）
  EMSC     https://www.seismicportal.eu/fdsnws/event/1/   （EMSC，使用需注明来源）
  NOAFaults v7.0  https://zenodo.org/records/16728922      （NOA，CC BY 4.0）
  QAFI v4  https://mapas.igme.es/gis/rest/services/BasesDatos/IGME_QAFI_v4/MapServer （IGME）
  GeoNames https://download.geonames.org/export/dump/cities1000.zip （CC BY 4.0，城镇与人口）
  EMSC 有感报告 https://www.seismicportal.eu/testimonies-ws/ （CC BY 4.0，诺尔恰地震“模型 vs 实测”）
  GHS-POP R2023A https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/ （CC BY 4.0，各烈度区人口）
"""
import os, shutil, sys, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data-raw")
UA = {"User-Agent": "active-fault-explorer-demo/1.0"}

# 研究区范围：min_lon, min_lat, max_lon, max_lat
AREAS = {
    "vienna":  (15.8, 47.6, 17.4, 48.8),
    "italy":   (12.8, 42.2, 13.7, 43.3),
    "corinth": (21.6, 37.8, 23.2, 38.5),
    "murcia":  (-2.3, 37.3, -0.7, 38.4),
}
# EMSC 地震查询：（范围, 最小震级, 起始, 结束）
QUAKES = {
    "europe":  ((-25, 34, 45, 72), 4.5, "1990-01-01", "2026-12-01"),
    "vienna":  (AREAS["vienna"], 2.0, "1990-01-01", "2026-12-01"),
    "italy":   (AREAS["italy"], 3.0, "2016-08-24", "2017-02-01"),   # 2016 阿马特里切—诺尔恰序列
    "corinth": (AREAS["corinth"], 3.0, "1990-01-01", "2026-12-01"),
    "murcia":  (AREAS["murcia"], 2.5, "1990-01-01", "2026-12-01"),
}

def get(url, out):
    path = os.path.join(RAW, out)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        print("skip (exists)", out); return
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as r, open(path, "wb") as f:
        shutil.copyfileobj(r, f, 1 << 20)  # 流式写入（GHS-POP 约 322 MB）
    print("saved", out, os.path.getsize(path), "bytes")

def main():
    os.makedirs(RAW, exist_ok=True)
    # 1. EFSM20 断层上边缘迹线（WFS 1.0.0 下 EPSG:4326 为 经度,纬度 顺序）
    get("https://services.seismofaults.eu/EFSM20/ows?" + urllib.parse.urlencode({
        "service": "WFS", "version": "1.0.0", "request": "GetFeature",
        "typeName": "EFSM20:efsm20_cf_top", "outputFormat": "application/json", "srsName": "EPSG:4326"}),
        "efsm20_cf_top.geojson")
    # 2. EMSC 地震目录
    for name, ((w, s, e, n), mag, t0, t1) in QUAKES.items():
        get("https://www.seismicportal.eu/fdsnws/event/1/query?" + urllib.parse.urlencode({
            "format": "text", "limit": 20000, "minlat": s, "maxlat": n, "minlon": w, "maxlon": e,
            "minmag": mag, "start": t0, "end": t1}), f"emsc_{name}.txt")
    # 3. NOAFaults v7.0（KMZ）
    get("https://zenodo.org/records/16728922/files/NOAFaults_v7.0.kmz?download=1", "NOAFaults_v7.0.kmz")
    # 4. QAFI v4 断层（穆尔西亚范围）
    w, s, e, n = AREAS["murcia"]
    get("https://mapas.igme.es/gis/rest/services/BasesDatos/IGME_QAFI_v4/MapServer/0/query?" + urllib.parse.urlencode({
        "where": "1=1", "geometry": f"{w},{s},{e},{n}", "geometryType": "esriGeometryEnvelope", "inSR": 4326,
        "spatialRel": "esriSpatialRelIntersects", "outFields": "*", "outSR": 4326, "f": "geojson"}),
        "qafi_murcia.geojson")
    # 5. GeoNames 城镇（暴露分析）
    os.makedirs(os.path.join(RAW, "geonames"), exist_ok=True)
    get("https://download.geonames.org/export/dump/cities1000.zip", os.path.join("geonames", "cities1000.zip"))
    # EMSC 有感报告：诺尔恰 2016-10-30 M6.5（按时间与位置查询；按 evid 查询时服务返回 500）
    os.makedirs(os.path.join(RAW, "felt"), exist_ok=True)
    get("https://www.seismicportal.eu/testimonies-ws/api/search?starttime=2016-10-30T06:39:00&endtime=2016-10-30T06:42:00"
        "&lat=42.84&lon=13.11&maxradius=0.5&includeTestimonies=true&testimonyformat=text&includeDoc=true",
        os.path.join("felt", "testimonies-export.zip"))
    # GHS-POP R2023A，2020 年，1 km，Mollweide（全球，约 322 MB），之后运行 build_ghspop.py
    os.makedirs(os.path.join(RAW, "ghspop"), exist_ok=True)
    get("https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_54009_1000/"
        "V1-0/GHS_POP_E2020_GLOBE_R2023A_54009_1000_V1_0.zip", os.path.join("ghspop", "GHS_POP_E2020_GLOBE_R2023A_54009_1000_V1_0.zip"))

if __name__ == "__main__":
    sys.exit(main())
