"""
GHS-POP R2023A（2020 年，1 km）→ 5 km 人口格网，按 5°×5° 分块输出到 public/data/ghspop/

数据来源：European Commission, JRC — GHS-POP R2023A, GHS population grid multitemporal (1975-2030)
  Schiavina M., Freire S., MacManus K. (2023), doi:10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE
  许可：CC BY 4.0（见下载目录中的 copyright.txt：须署名并注明修改）
  下载：https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/
        GHS_POP_E2020_GLOBE_R2023A_54009_1000/V1-0/GHS_POP_E2020_GLOBE_R2023A_54009_1000_V1_0.zip（322 MB）
  python -I scripts/fetch_data.py 会下载到 data-raw/ghspop/，本脚本会自行解压

处理步骤（修改说明）：
  1. 在原 Mollweide 投影（ESRI:54009，1 km）中读取覆盖研究区的窗口，nodata（-200）按 0 处理
  2. 5×5 个 1 km 像元求和为 5 km 格子（不重采样，人口总量守恒；格子与原栅格行列对齐）
  3. 计算 5 km 格子中心的经纬度（pyproj），保留中心落在研究区内、人口四舍五入后 ≥ 1 的格子
  4. 按格子中心所在的 5°×5° 块分文件；每个文件为扁平整数数组 [经度×1000, 纬度×1000, 人口, ...]
用法：python -I scripts/build_ghspop.py
"""
import json
import math
import os
import shutil
import zipfile

import numpy as np
import pyproj
import rasterio
from rasterio.windows import Window

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data-raw", "ghspop")
NAME = "GHS_POP_E2020_GLOBE_R2023A_54009_1000_V1_0"
OUT = os.path.join(ROOT, "public", "data", "ghspop")
BBOX = (-25, 34, 45, 72)  # 与 towns.json（build_towns.py）一致
AGG = 5  # 5×5 km
TILE_DEG = 5


def tif_path():
    tif = os.path.join(RAW, "extracted", NAME + ".tif")
    if not os.path.exists(tif):
        with zipfile.ZipFile(os.path.join(RAW, NAME + ".zip")) as z:
            z.extract(NAME + ".tif", os.path.join(RAW, "extracted"))
    return tif


def main():
    fwd = pyproj.Transformer.from_crs("EPSG:4326", "ESRI:54009", always_xy=True)
    inv = pyproj.Transformer.from_crs("ESRI:54009", "EPSG:4326", always_xy=True)
    # 研究区边界在 Mollweide 中的外包矩形（沿四条边密集取点）
    n = 400
    lons = np.r_[np.linspace(BBOX[0], BBOX[2], n), np.full(n, BBOX[2]), np.linspace(BBOX[2], BBOX[0], n), np.full(n, BBOX[0])]
    lats = np.r_[np.full(n, BBOX[1]), np.linspace(BBOX[1], BBOX[3], n), np.full(n, BBOX[3]), np.linspace(BBOX[3], BBOX[1], n)]
    xs, ys = fwd.transform(lons, lats)

    with rasterio.open(tif_path()) as d:
        assert d.crs.to_string() == "ESRI:54009", d.crs
        t = d.transform
        assert t.a == 1000 and t.e == -1000, t
        c0 = int((xs.min() - t.c) // 1000) // AGG * AGG
        c1 = -(-(int((xs.max() - t.c) // 1000) + 1) // AGG) * AGG
        r0 = int((t.f - ys.max()) // 1000) // AGG * AGG
        r1 = -(-(int((t.f - ys.min()) // 1000) + 1) // AGG) * AGG
        a = d.read(1, window=Window(c0, r0, c1 - c0, r1 - r0))
        nodata = d.nodata

    a = np.where((a == nodata) | (a < 0), 0, a)
    h, w = a.shape
    s = a.reshape(h // AGG, AGG, w // AGG, AGG).sum(axis=(1, 3))
    rr, cc = np.nonzero(s > 0)
    xc = t.c + (c0 + cc * AGG + AGG / 2) * 1000
    yc = t.f - (r0 + rr * AGG + AGG / 2) * 1000
    lon, lat = inv.transform(xc, yc)
    pop = np.rint(s[rr, cc]).astype(np.int64)
    keep = (lon >= BBOX[0]) & (lon <= BBOX[2]) & (lat >= BBOX[1]) & (lat <= BBOX[3]) & (pop >= 1)
    lon, lat, pop = lon[keep], lat[keep], pop[keep]

    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    tx = np.floor(lon / TILE_DEG).astype(int)
    ty = np.floor(lat / TILE_DEG).astype(int)
    tiles = {}
    for kx, ky in sorted(set(zip(tx.tolist(), ty.tolist()))):
        m = (tx == kx) & (ty == ky)
        flat = np.column_stack([np.rint(lon[m] * 1000), np.rint(lat[m] * 1000), pop[m]]).astype(np.int64).ravel().tolist()
        tid = f"{kx}_{ky}"
        with open(os.path.join(OUT, tid + ".json"), "w") as f:
            json.dump(flat, f, separators=(",", ":"))
        tiles[tid] = int(pop[m].sum())

    index = {
        "source": "GHS-POP R2023A (epoch 2020, 1 km), European Commission JRC, CC BY 4.0, "
                  "doi:10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE",
        "changes": "Clipped to lon -25..45, lat 34..72; 1 km cells summed to 5 km cells in Mollweide; "
                   "cell centres converted to WGS84; populations rounded to whole persons",
        "cellKm": AGG, "tileDeg": TILE_DEG, "bbox": BBOX,
        "fields": ["lonE3", "latE3", "pop"],
        "cells": int(len(pop)), "population": int(pop.sum()),
        "tiles": tiles,
    }
    with open(os.path.join(OUT, "index.json"), "w") as f:
        json.dump(index, f, separators=(",", ":"))
    sizes = [os.path.getsize(os.path.join(OUT, k + ".json")) for k in tiles]
    print("cells", len(pop), "pop", int(pop.sum()), "tiles", len(tiles),
          "max tile bytes", max(sizes), "total bytes", sum(sizes))


if __name__ == "__main__":
    main()
