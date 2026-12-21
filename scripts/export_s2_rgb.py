"""
Genera la capa satelital RGB True-Color 100% REAL de la misma pasada Sentinel-2 L2A
(S2C_17RNK_20261108_0_L2A, 2026-11-08, 0.14% nubes) usando el asset oficial TCI ('visual')
en AWS Earth Search STAC, reproyectado a EPSG:4326 con las mismas coordenadas exactas
que ndvi_sentinel2_real.png para superponerlo en MapLibre GL JS a costo $0.
"""

import json
import os

import numpy as np
from PIL import Image
import rasterio
from rasterio.enums import Resampling
from rasterio.warp import reproject, transform_bounds
from rasterio.windows import from_bounds
import requests

STAC_SEARCH_URL = "https://earth-search.aws.element84.com/v1/search"
TARGET_SCENE_ID = "S2C_17RNK_20261108_0_L2A"


def main():
    geo_path = os.path.join("apps", "geoaudit", "data", "lotes_demo.geojson")
    fc = json.loads(open(geo_path, encoding="utf-8").read())
    scene_id = fc["metadata"].get("sentinel2_scene", "S2C_17RNK_20260817_0_L2A")
    coords = fc["metadata"]["ndvi_raster_coords"]
    # coords: [top-left, top-right, bottom-right, bottom-left]
    w_lon, n_lat = coords[0]
    e_lon, s_lat = coords[2]

    print(f"[*] Consultando asset True-Color ('visual') de {scene_id}...")
    r = requests.post(
        STAC_SEARCH_URL,
        json={"collections": ["sentinel-2-l2a"], "ids": [scene_id], "limit": 1},
        timeout=30,
    )
    r.raise_for_status()
    item = r.json()["features"][0]
    visual_href = item["assets"]["visual"]["href"]

    dst_w, dst_h = 1600, 1454
    dst_transform = rasterio.transform.from_bounds(w_lon, s_lat, e_lon, n_lat, dst_w, dst_h)

    env_opts = {"GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR", "CPL_VSIL_CURL_ALLOWED_EXTENSIONS": ".tif"}
    with rasterio.Env(**env_opts):
        with rasterio.open(visual_href) as src:
            src_crs = src.crs
            utm_bounds = transform_bounds("EPSG:4326", src_crs, w_lon, s_lat, e_lon, n_lat, densify_pts=21)
            win = from_bounds(*utm_bounds, transform=src.transform).round_offsets().round_lengths()
            out_h = max(1, int(win.height // 2))
            out_w = max(1, int(win.width // 2))
            win_t = src.window_transform(win) * rasterio.Affine.scale(win.width / out_w, win.height / out_h)
            print(f"[*] Leyendo ventana RGB real Sentinel-2 ({out_w}x{out_h} px)...")
            rgb_src = src.read([1, 2, 3], window=win, out_shape=(3, out_h, out_w), resampling=Resampling.bilinear)

    dst_rgb = np.zeros((3, dst_h, dst_w), dtype=np.uint8)
    for b in range(3):
        reproject(
            source=rgb_src[b],
            destination=dst_rgb[b],
            src_transform=win_t,
            src_crs=src_crs,
            dst_transform=dst_transform,
            dst_crs="EPSG:4326",
            resampling=Resampling.bilinear,
            src_nodata=0,
            dst_nodata=0,
        )

    # Crear canal alfa: transparente donde los 3 canales son 0 (fuera del tile Sentinel-2)
    alpha = np.where((dst_rgb[0] > 0) | (dst_rgb[1] > 0) | (dst_rgb[2] > 0), 255, 0).astype(np.uint8)
    rgba = np.dstack([dst_rgb[0], dst_rgb[1], dst_rgb[2], alpha])

    out_webp = os.path.join("apps", "geoaudit", "data", "rgb_sentinel2_real.webp")
    Image.fromarray(rgba, mode="RGBA").save(out_webp, format="WEBP", quality=82, method=4)
    kb = os.path.getsize(out_webp) / 1024.0
    print(f"[OK] Guardado {out_webp} ({dst_w}x{dst_h} px, {kb:.1f} KB)")

    fc["metadata"]["rgb_raster_url"] = "data/rgb_sentinel2_real.webp"
    fc["metadata"]["rgb_raster_coords"] = coords
    with open(geo_path, "w", encoding="utf-8") as f:
        json.dump(fc, f, ensure_ascii=False, separators=(",", ":"))
    print("[OK] Metadata rgb_raster_url añadida a lotes_demo.geojson")


if __name__ == "__main__":
    main()
