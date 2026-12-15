"""
EMSC 有感报告（诺尔恰 2016-10-30 M6.5）→ public/data/felt_norcia.json，用于“模型 vs 实测”

数据来源：EMSC 有感报告服务（CC BY 4.0，见压缩包内 CC-BY-4.0 文件与 https://seismicportal.eu/terms.html）
  https://www.seismicportal.eu/testimonies-ws/api/search
    ?starttime=2016-10-30T06:39:00&endtime=2016-10-30T06:42:00&lat=42.84&lon=13.11&maxradius=0.5
    &includeTestimonies=true&testimonyformat=text&includeDoc=true
  （按 evid 查询时服务返回 500，故按时间与位置查询；返回 unid 20161030_0000029，2323 条报告）
  下载：python -I scripts/fetch_data.py → data-raw/felt/testimonies-export.zip

处理（按压缩包内 EMSC 说明 “EMSC Felt Report Correction Procedure”, Steed 2024, doi:10.5281/zenodo.12570295）：
  1. 剔除 iraw 为 11、12 的报告（本事件没有）
  2. 按对数距离等宽分箱（0.1 log10，自 10 km 起），每箱至少 3 条报告，对 iraw 取平均
  3. 对箱平均值做校正：I < 2.5 时不变，否则 1.3·I − 0.75（不使用逐条的 icorr）
  距离为震源距 R_hyp = √(震中距² + 深度²)，与 Allen et al. (2012) R_hyp 版本一致。

隐私：不输出报告者坐标，只输出每条报告的震源距（0.1 km）与图片烈度 iraw。
用法：python -I scripts/build_felt.py
"""
import io
import json
import math
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data-raw", "felt", "testimonies-export.zip")
OUT = os.path.join(ROOT, "public", "data", "felt_norcia.json")
EVENT_ID = "20161030_0000029"
R_MAX = 300.0  # Allen et al. (2012) 适用距离
ROME = (12.4964, 41.9028)  # 罗马市中心，用于统计报告者集中程度


def hav(lon1, lat1, lon2, lat2):
    r = 6371.0088
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def correct(i):
    return i if i < 2.5 else 1.3 * i - 0.75


def main():
    z = zipfile.ZipFile(SRC)
    ev_line = [l for l in io.TextIOWrapper(z.open("events.csv"), encoding="utf8") if not l.startswith("#") and l.strip()][0]
    unid, t, lat, lon, mtype, mag, depth, region, nb = ev_line.strip().split("|")
    assert unid == EVENT_ID, unid
    ev_lon, ev_lat, ev_depth = float(lon), float(lat), float(depth)

    reports = []
    for line in io.TextIOWrapper(z.open(EVENT_ID + ".csv"), encoding="utf8"):
        if line.startswith("#") or not line.strip():
            continue
        # 列：longitude,latitude,time,source,iraw,icorr
        c = line.strip().split(",")
        reports.append((float(c[0]), float(c[1]), int(float(c[4]))))
    n_all = len(reports)
    reports = [r for r in reports if r[2] <= 10]  # 第 1 步：剔除 11、12
    n_rejected = n_all - len(reports)

    pts = []
    near_rome = 0
    for lo, la, i in reports:
        repi = hav(ev_lon, ev_lat, lo, la)
        pts.append((math.sqrt(repi ** 2 + ev_depth ** 2), i))
        if hav(ROME[0], ROME[1], lo, la) < 20:
            near_rome += 1

    bins = []
    for k in range(0, 40):
        a, b = 10 ** (1 + 0.1 * k), 10 ** (1 + 0.1 * (k + 1))
        if a >= R_MAX:
            break
        b = min(b, R_MAX)  # 只使用公式适用范围内的报告
        v = [i for r, i in pts if a <= r < b]
        if len(v) < 3:
            continue
        m = sum(v) / len(v)
        bins.append({"r0": round(a, 1), "r1": round(b, 1), "r": round(math.sqrt(a * b), 1), "n": len(v),
                     "rawMean": round(m, 3), "corrected": round(correct(m), 3)})

    inside = [(round(r, 1), i) for r, i in pts if r <= R_MAX]
    inside.sort()
    out = {
        "event": {"id": unid, "time": t, "lon": ev_lon, "lat": ev_lat, "depthKm": ev_depth,
                  "mag": float(mag), "magType": mtype, "region": region},
        "source": "EMSC felt reports (testimonies web service), CC BY 4.0, https://www.seismicportal.eu",
        "method": "EMSC Felt Report Correction Procedure v1.0 (Steed 2024, doi:10.5281/zenodo.12570295)",
        "stats": {"reports": n_all, "rejected11_12": n_rejected, "withinRange": len(inside),
                  "beyondRange": len(pts) - len(inside), "within32km": sum(1 for r, _ in pts if r < 31.6),
                  "nearRome20km": near_rome},
        "binWidthLog10": 0.1,
        "minPerBin": 3,
        "bins": bins,
        "fields": ["rhypKm", "iraw"],
        "reports": inside,
    }
    with open(OUT, "w", encoding="utf8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print("reports", n_all, "within", R_MAX, "km:", len(inside), "bins:", len(bins), "size:", os.path.getsize(OUT))


if __name__ == "__main__":
    main()
