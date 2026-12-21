# 4Ruy GeoAudit — Monitor Web de Discrepancias Agrícolas (Satélite vs. Campo) a Costo $0

> **Aplicación web geoespacial estática (`WebGL 60 FPS`, licencia MIT) diseñada para monitorear más de 65,000 hectáreas agrícolas en un webhosting compartido — sin servidores GIS, sin PostGIS en la nube y sin cuotas SaaS.**
>
> **Demo en vivo:** https://www.4ruy.com/apps/GeoAudit/

---

## 1. El Problema Real: 50 Hectáreas Son Fáciles; 65,000 Hectáreas Rompen el Flujo

Con una finca pequeña (50 ha, 10 lotes), un shapefile en QGIS y un mapa verde-amarillo-rojo de NDVI bastan.  
Pero al escalar a **30,000 – 65,000+ hectáreas (750 a 3,000+ tablones de caña de azúcar)** aparecen tres cuellos de botella operativos:

1. **El ruido visual del NDVI crudo:** Un mapa tradicional pinta de rojo/naranja tablones sanos recién cortados o en macollamiento (3–4 meses) mezclándolos con verdaderos focos de estrés. El gerente no sabe a qué 15 tablones mandar cuadrillas el lunes a las 6:00 a. m.
2. **Desconexión entre satélite y muestreos de campo:** Los scripts satelitales viven en la PC del analista, los muestreos en Excel aparte, y nadie detecta a tiempo cuándo el satélite alerta una anomalía o heterogeneidad en el centro de un tablón que solo se revisó desde el callejón.
3. **Costo de infraestructura GIS:** Instalar QGIS a cada supervisor es inviable y operar GeoServer + PostGIS en servidores dedicados cuesta cientos de dólares al mes.

---

## 2. Cómo lo Solucionamos: Reglas Cuantitativas Explícitas + Hosting Estático ($0)

### A. Criterio Satelital Explícito (Curva de Edad + Uniformidad `CV NDVI ≥ 20 %`)
Un tablón dispara **Alerta Satelital** si cumple cualquiera de dos condiciones medibles:
1. **Anomalía frente a su curva de edad fenológica ≤ `-12.0 %`**:
   - *Macollamiento (3–4 meses):* NDVI esperado `0.48 – 0.58`
   - *Crecimiento rápido (6–8 meses):* NDVI esperado `0.72 – 0.84`
   - *Maduración / Pre-zafra (11–12 meses):* NDVI esperado `0.62 – 0.72`
2. **Baja uniformidad intraparcelaria (`CV NDVI = (σ / media) × 100 ≥ 20.0 %`)**:
   - Se fija en **`20 %`** porque en caña de azúcar las calles internas, callejones de cosecha y drenajes generan una dispersión natural de ~`12–17 %`. Superar `20 %` delata un foco localizado oculto detrás de un promedio aparentemente aceptable.

### B. Matriz de 4 Discrepancias (Gestión por Excepción)
| Cuadrante | Color | Condición Exacta | Acción Operativa |
| :--- | :--- | :--- | :--- |
| **Alerta Confirmada** | Rojo (`#DC2626`) | Alerta Satelital **Y** Campo en alerta | Prioridad 1: intervención inmediata (riego, drenaje, resiembra). |
| **Discrepancia Ciega** | Naranja (`#F59E0B`) | Alerta Satelital **Y** Campo normal / sin visita | Prioridad 2: revisar interior del tablón (posible brote o sesgo de borde). |
| **Discrepancia Inversa** | Morado (`#7C3AED`) | Satélite normal **Y** Campo en alerta | Prioridad 3: falso positivo verde (maleza en calle o plaga temprana). |
| **Sin Novedad** | Gris atenuado (`24 %`) | Satélite normal **Y** Campo normal | ~64 %–80 % del mapa pasa a segundo plano para eliminar ruido visual. |

### C. Escala Discreta de NDVI Crudo en Caña (`0.1` en `0.1`) + Capa Ráster Real Sentinel-2
Además del modo de discrepancias, el visor incluye:
- **Modo «NDVI Crudo (0.1)»** en 7 tramos exactos: `< 0.30` (suelo/áreas despobladas, rojo) → `0.30–0.39` → `0.40–0.49` → `0.50–0.59` → `0.60–0.69` → `0.70–0.79` (alta actividad, verde) → `≥ 0.80` (vigor excelente, verde esmeralda).
- **Capa extra «🟢 Ráster NDVI (S2)»:** superpone píxel a píxel la imagen ráster real de NDVI generada desde Sentinel-2 L2A (`data/ndvi_sentinel2_real.png`, `1600×1454 px`, **`360.8 KB`**) sin necesitar servidor de teselas.
- **Capa extra «📷 RGB S2 (2026-08-17)»:** superpone la imagen satelital real en color natural (*True Color*, `data/rgb_sentinel2_real.webp`, `1600×1454 px`, **`247.9 KB`**) de barrido completo (*full swath*, `0.48 %` nubes, cobertura `100 %` de los `1,389` polígonos sin cortes de órbita).
- **Apagadores independientes de capas («⬡ Polígonos» / «◻ Bordes»):** permite apagar el relleno de polígonos o los bordes en 1 clic para contrastar libremente el RGB S2 y el ráster NDVI debajo.
- **Vista dual «🗺️ Mapa / 📋 Tabla»:** tabla interactiva conectada a todos los filtros laterales, con columnas independientes y ordenables (`Variedad`, `Edad`, `Hectáreas`, `NDVI Real`, `CV %`, `Anomalía %`, `NDMI`) y clic directo para volar al tablón en el mapa.

---

## 3. Frontera Honesta: Qué Sustituye a QGIS y Qué No

- **Sustituye a QGIS en:** monitoreo gerencial en móvil/laptop a 60 FPS, filtros territoriales, contraste *Discrepancias vs. NDVI Crudo*, inspección de estadísticas zonales (`NDVI`, `σ`, `CV %`, `NDMI`), exportación filtrada (CSV / GeoJSON) y **generación de informes ejecutivos PDF por zona en 1 clic** (sustituto práctico de QGIS Atlas).
- **NO sustituye a QGIS en:** digitalización cartográfica de precisión, división topológica de polígonos sin huecos/solapes ni reproyección de levantamientos RTK/dron. QGIS sigue siendo la herramienta de *back-office* para mantener la geodatabase maestra (GeoPackage).

---

## 4. Tecnologías Ocupadas y Verificación Matemática (`100/100`)

- **Frontend WebGL:** `MapLibre GL JS v4.7.1` (BSD-3, sin API keys) + HTML/CSS/JS puro sin compiladores.
- **Pipeline Satelital Reproducible:** Python (`rasterio`, `numpy`, `shapely`, `pillow`) leyendo por streaming COG las bandas reales `B04`, `B08`, `B11`, `SCL` y `visual` de **Sentinel-2 L2A** vía AWS Earth Search STAC (con verificación radiométrica automática del *offset* PB04 para evitar doble sustracción, techo físico `NDVI ≤ 0.92` y máscara de nubes `SCL`).
- **Área geodésica:** algoritmo de *Chamberlain & Duquette (JPL, 2007)* sobre esfera autálica WGS84 (`R = 6,371,008.8 m`).
- **Conciliación exacta:** todas las sumatorias de hectáreas operan en **centésimos enteros** (`Math.round(ha * 100)`) garantizando **`0.00 ha`** de diferencia.
- **Privacidad en modo BYOD (en RAM):** puedes arrastrar tu propio `.geojson` + `.csv` de campo/satélite; `0` peticiones `POST`, `0` `localStorage`, `0` `Math.random()`.
- **Auditoría automatizada (`100/100`):**
  ```bash
  python audit_geoaudit.py
  node verify_live_geoaudit.js
  ```

---

## 5. Transparencia de Datos y Fechas (Cero Humo)

- **Geometrías reales:** `1,389` parcelas catastrales agrícolas oficiales (`142,052.08 ha`) del *Palm Beach County Property Appraiser / GIS* (`PROPERTY_USE LIKE 'AG Classification CROP%'`, dominio público) en el cinturón cañero del *Everglades Agricultural Area (FL)*.
- **Estadísticas, ráster NDVI y RGB 100 % reales:** calculados directamente de la escena de barrido completo **Sentinel-2 L2A `S2C_17RNK_20260817_0_L2A`** (**`2026-08-17`**, `0.48 %` nubes, `0` parcelas con *nodata* en RGB; rango NDVI real `0.086 – 0.884`, mediana `0.775`; NDMI mediana `0.300`).
- **Mapa satelital de fondo (Esri World Imagery):** **es únicamente una imagen base de referencia** — no corresponde al día de hoy ni a la misma fecha de la pasada Sentinel-2 del `2026-08-17`.
- **Edad fenológica y muestreos de campo:** escenario operativo demostrativo claramente identificado para ilustrar el cruce de la matriz de 4 discrepancias.

---

## 6. Despliegue en 2 Minutos sobre Webhosting Compartido ($0)

Sube únicamente estos 6 archivos estáticos a tu carpeta pública (ej. `public_html/apps/GeoAudit/`):
- `index.html`
- `styles.css`
- `app.js`
- `data/lotes_demo.geojson`
- `data/ndvi_sentinel2_real.png`
- `data/rgb_sentinel2_real.webp`

## Licencia
[MIT License](LICENSE) — © 2026 Rodrigo Ernesto Hernandez Buitrago ([4Ruy.com](https://www.4ruy.com)).
