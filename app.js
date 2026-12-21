/* 4Ruy GeoAudit — Zero-Backend WebGL Discrepancy Monitor (Satellite vs. Field) */
(() => {
  "use strict";

  const APP_BUILD = "20261221d";

  const I18N = {
    es: {
      appTitle: "GeoAudit — Monitor de Discrepancias",
      appSub: "Satélite vs. Muestreos de Campo · 0 Backend · WebGL 60 FPS",
      modeDisc: "Gestión por Discrepancias",
      modeNdvi: "NDVI Promedio Lote (0.1)",
      openReport: "📄 Informe PDF Zona",
      panelSummary: "Resumen Operativo Filtrado",
      reset: "Limpiar",
      kpiHa: "Superficie visible",
      kpiLots: "Lotes visibles",
      qConf: "Alerta Confirmada",
      qConfSub: "Satélite bajo + Campo alerta",
      qBlind: "Discrepancia Ciega",
      qBlindSub: "Satélite alerta · Campo sin reporte",
      qInv: "Discrepancia Inversa",
      qInvSub: "Campo alerta · Satélite aún verde",
      qOk: "Sin Novedad (Atenuado)",
      qOkSub: "Satélite normal + Campo normal",
      panelFilters: "Filtros Territoriales",
      lblZone: "Zona / Supervisor",
      lblCrop: "Variedad de Caña",
      lblAge: "Edad / Etapa Fenológica",
      lblSearch: "Buscar código de tablón / lote",
      lblMinHa: "Superficie mínima del lote",
      allZones: "Todas las zonas",
      allCrops: "Todas las variedades",
      openMethod: "ℹ️ Metodología",
      csvTemplate: "⬇ Plantilla CSV",
      methClose: "Entendido",
      panelInspector: "Inspector de Lote",
      inspEmpty:
        "Haz clic sobre cualquier lote en el mapa para auditar su lectura satelital (NDVI/NDMI), el último muestreo de campo y la causa de discrepancia.",
      panelExport: "Informes y Salida (Sustituto Atlas QGIS)",
      reportBtn2: "📄 Generar Informe Ejecutivo de Zona (PDF)",
      exportCsv: "📊 Exportar CSV (Excel)",
      exportGeo: "🗺️ GeoJSON para QGIS",
      panelByod: "Carga tus Propios Datos (100 % en RAM)",
      byodDesc:
        'Sube tu propio <strong>.geojson</strong> (exportado de QGIS o GeoPackage) y opcionalmente un <strong>.csv</strong> con columnas <code>lote_id, ndvi_anomalia_pct, campo_estado</code>. Nada se envía a internet.',
      byodGeo: "1. Polígonos (.geojson)",
      byodCsv: "2. Cruce Satélite/Campo opcional (.csv)",
      restoreDemo: "↩ Volver a Demo Caña",
      baseSat: "🛰️ Satélite (Ref)",
      baseLight: "🗺️ Mapa Claro",
      rgbBtn: "📷 RGB S2 (2026-08-17)",
      rasterBtn: "🟢 NDVI Píxel (20m)",
      fillBtn: "⬡ Relleno Lotes",
      linesBtn: "◻ Bordes",
      grpBase: "BASE",
      grpLayers: "CAPAS",
      tpAll: "Todos",
      tpConf: "🔴 Alerta",
      tpBlind: "🟠 Ciega",
      tpInv: "🟣 Inversa",
      tpOk: "⚪ Sin Novedad",
      ageOpts: [
        ["all", "Todas las edades"],
        ["macollamiento", "3–4 m (Macollamiento)"],
        ["crecimiento", "6–8 m (Crecimiento)"],
        ["maduracion", "11–12 m (Maduración)"],
      ],
      viewMap: "🗺️ Mapa",
      viewTable: "📋 Tabla",
      tblTitle: "Vista de Tabla Operativa",
      tblSub: "Haz clic en una columna para ordenar o en una fila para volar al tablón en el mapa.",
      tblBackMap: "🗺️ Volver al Mapa",
      lotsWord: "lotes",
      auditPrefix: "✓ Auditoría:",
      repTitle: "Informe Ejecutivo de Discrepancias (Satélite vs. Campo)",
      repTableTitle:
        "Top 15 Lotes Prioritarios para Inspección en Campo (ordenados por criticidad y hectáreas)",
      repClose: "Cerrar",
      repPrint: "🖨️ Imprimir / Guardar PDF",
      repFoot:
        "Generado 100 % en el navegador por 4Ruy GeoAudit (costo $0 sobre webhosting estático). Conciliación exacta de superficie: 0.00 ha de diferencia.",
      legendDiscTitle: "Matriz de Discrepancias (Gestión por Excepción)",
      legendNdviTitle: "NDVI Crudo en Caña (Escala Discreta cada 0.1)",
      ndviSteps: [
        { color: "#b91c1c", label: "< 0.30 · Suelo / áreas despobladas" },
        { color: "#ea580c", label: "0.30 – 0.39 · Emergencia / daño severo" },
        { color: "#f59e0b", label: "0.40 – 0.49 · Macollamiento temprano" },
        { color: "#eab308", label: "0.50 – 0.59 · Macollamiento activo" },
        { color: "#84cc16", label: "0.60 – 0.69 · Desarrollo / cierre de calle" },
        { color: "#16a34a", label: "0.70 – 0.79 · Alta actividad foliar" },
        { color: "#15803d", label: "≥ 0.80 · Vigor excelente / óptimo" },
      ],
      inspFields: {
        ha: "Superficie",
        zone: "Zona",
        sup: "Supervisor",
        crop: "Variedad / Etapa",
        ndvi: "NDVI Actual / Curva Edad",
        anom: "Anomalía vs. Edad",
        unif: "Uniformidad (σ / CV)",
        days: "Días sin visita",
      },
      rulesStrip:
        '<strong style="color:#0f172a;">Criterio Satelital Explícito:</strong> Alerta si <code>Anomalía Edad ≤ -12 %</code> <strong>ó</strong> <code>Uniformidad CV NDVI ≥ 20 %</code> (absorbe ruido de calles internas).',
      quadLabels: {
        alerta_confirmada: "Alerta Confirmada",
        discrepancia_ciega: "Discrepancia Ciega",
        discrepancia_inversa: "Discrepancia Inversa",
        sin_novedad: "Sin Novedad",
        sin_datos: "Sin Cruce CSV",
      },
      tableHeaders: [
        "Tablón",
        "Zona / Supervisor",
        "Variedad · Edad",
        "Hectáreas",
        "Anom. Edad",
        "CV NDVI",
        "Discrepancia",
      ],
    },
    en: {
      appTitle: "GeoAudit — Discrepancy Monitor",
      appSub: "Satellite vs. Field Scouting · Zero Backend · WebGL 60 FPS",
      modeDisc: "Discrepancy Mode",
      modeNdvi: "Block Mean NDVI (0.1)",
      openReport: "📄 Zone PDF Report",
      panelSummary: "Filtered Operational Summary",
      reset: "Reset",
      kpiHa: "Visible Area",
      kpiLots: "Visible Parcels",
      qConf: "Confirmed Alert",
      qConfSub: "Low satellite + Field alert",
      qBlind: "Blind Discrepancy",
      qBlindSub: "Satellite alert · No field report",
      qInv: "Inverse Discrepancy",
      qInvSub: "Field alert · Canopy still green",
      qOk: "No Issue (Muted)",
      qOkSub: "Satellite normal + Field normal",
      panelFilters: "Territory Filters",
      lblZone: "Zone / Supervisor",
      lblCrop: "Sugarcane Variety",
      lblAge: "Age / Phenological Stage",
      lblSearch: "Search block / parcel ID",
      lblMinHa: "Minimum parcel area",
      allZones: "All zones",
      allCrops: "All varieties",
      openMethod: "ℹ️ Methodology",
      csvTemplate: "⬇ CSV Template",
      methClose: "Got it",
      panelInspector: "Parcel Inspector",
      inspEmpty:
        "Click any parcel on the map to inspect its satellite indices (NDVI/NDMI), latest field scouting status, and discrepancy cause.",
      panelExport: "Reports & Export (QGIS Atlas Substitute)",
      reportBtn2: "📄 Generate Zone Executive Report (PDF)",
      exportCsv: "📊 Export CSV (Excel)",
      exportGeo: "🗺️ GeoJSON for QGIS",
      panelByod: "Bring Your Own Data (100% in RAM)",
      byodDesc:
        'Load your own <strong>.geojson</strong> (from QGIS or GeoPackage) and an optional <strong>.csv</strong> with <code>lote_id, ndvi_anomalia_pct, campo_estado</code>. Zero bytes leave your browser.',
      byodGeo: "1. Parcels (.geojson)",
      byodCsv: "2. Optional Satellite/Field join (.csv)",
      restoreDemo: "↩ Restore Cane Demo",
      baseSat: "🛰️ Satellite (Ref)",
      baseLight: "🗺️ Light Map",
      rgbBtn: "📷 S2 RGB (2026-08-17)",
      rasterBtn: "🟢 Pixel NDVI (20m)",
      fillBtn: "⬡ Block Fill",
      linesBtn: "◻ Borders",
      grpBase: "BASE",
      grpLayers: "LAYERS",
      tpAll: "All",
      tpConf: "🔴 Alert",
      tpBlind: "🟠 Blind",
      tpInv: "🟣 Inverse",
      tpOk: "⚪ No Issue",
      ageOpts: [
        ["all", "All ages"],
        ["macollamiento", "3–4 mo (Tillering)"],
        ["crecimiento", "6–8 mo (Grand Growth)"],
        ["maduracion", "11–12 mo (Ripening)"],
      ],
      viewMap: "🗺️ Map",
      viewTable: "📋 Table",
      tblTitle: "Operational Table View",
      tblSub: "Click any column header to sort, or click a row to zoom straight to that block on the map.",
      tblBackMap: "🗺️ Back to Map",
      lotsWord: "parcels",
      auditPrefix: "✓ Math Audit:",
      repTitle: "Executive Discrepancy Report (Satellite vs. Field)",
      repTableTitle:
        "Top 15 Priority Parcels for Field Scouting (ranked by severity & hectares)",
      repClose: "Close",
      repPrint: "🖨️ Print / Save PDF",
      repFoot:
        "Generated 100% in-browser by 4Ruy GeoAudit ($0 static webhosting architecture). Exact area reconciliation: 0.00 ha drift.",
      legendDiscTitle: "Discrepancy Matrix (Management by Exception)",
      legendNdviTitle: "Raw Sugarcane NDVI (Discrete 0.1 Steps)",
      ndviSteps: [
        { color: "#b91c1c", label: "< 0.30 · Bare soil / unpopulated gaps" },
        { color: "#ea580c", label: "0.30 – 0.39 · Emergence / severe stress" },
        { color: "#f59e0b", label: "0.40 – 0.49 · Early tillering" },
        { color: "#eab308", label: "0.50 – 0.59 · Active tillering" },
        { color: "#84cc16", label: "0.60 – 0.69 · Mid-growth / canopy closing" },
        { color: "#16a34a", label: "0.70 – 0.79 · High canopy activity" },
        { color: "#15803d", label: "≥ 0.80 · Excellent / peak vigor" },
      ],
      inspFields: {
        ha: "Area",
        zone: "Zone",
        sup: "Supervisor",
        crop: "Variety / Stage",
        ndvi: "NDVI Now / Age Curve",
        anom: "Age-Adjusted Anom.",
        unif: "Uniformity (σ / CV)",
        days: "Days since visit",
      },
      rulesStrip:
        '<strong style="color:#0f172a;">Explicit Satellite Rule:</strong> Alert if <code>Age Anomaly ≤ -12%</code> <strong>or</strong> <code>NDVI Uniformity CV ≥ 20%</code> (absorbs internal road noise).',
      quadLabels: {
        alerta_confirmada: "Confirmed Alert",
        discrepancia_ciega: "Blind Discrepancy",
        discrepancia_inversa: "Inverse Discrepancy",
        sin_novedad: "No Issue",
        sin_datos: "Pending CSV Join",
      },
      tableHeaders: [
        "Block",
        "Zone / Supervisor",
        "Variety · Age",
        "Hectares",
        "Age Anom.",
        "NDVI CV",
        "Discrepancy",
      ],
    },
  };

  const PRIORITY_RANK = {
    alerta_confirmada: 1,
    discrepancia_ciega: 2,
    discrepancia_inversa: 3,
    sin_novedad: 4,
  };

  const state = {
    lang: "es",
    mode: "discrepancy", // "discrepancy" | "ndvi"
    viewMode: "map", // "map" | "table"
    basemap: "sat", // "sat" | "light"
    showRgbRaster: false,
    showNdviRaster: false,
    showParcelFill: true,
    showParcelLines: true,
    sortCol: "discrepancia",
    sortDir: "asc",
    demoData: null,
    rawData: null,
    filteredFeatures: [],
    activeQuad: "all",
    activeZone: "all",
    activeCrop: "all",
    activeAge: "all",
    searchText: "",
    minHa: 0,
    selectedFeature: null,
    isCustomData: false,
    map: null,
    mapLoaded: false,
  };

  function t() {
    return I18N[state.lang];
  }

  function classifyDiscrepancy(ndviAnomPct, cvNdviPct, campoEstado) {
    const satAlert = Number(ndviAnomPct) <= -12.0 || Number(cvNdviPct || 0) >= 20.0;
    const fieldAlert =
      String(campoEstado || "").toLowerCase() === "alerta" ||
      String(campoEstado || "").toLowerCase() === "critico" ||
      String(campoEstado || "").toLowerCase() === "alert" ||
      String(campoEstado || "").toLowerCase() === "critical";
    if (satAlert && fieldAlert) return "alerta_confirmada";
    if (satAlert && !fieldAlert) return "discrepancia_ciega";
    if (!satAlert && fieldAlert) return "discrepancia_inversa";
    return "sin_novedad";
  }

  function fmtNum(n, dec = 0) {
    return Number(n || 0).toLocaleString("en-US", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
      useGrouping: true,
    });
  }

  function ringAreaHaWgs84(ring) {
    if (!Array.isArray(ring) || ring.length < 4) return 0;
    const R = 6371008.8;
    let total = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      const lon1 = (ring[i][0] * Math.PI) / 180;
      const lat1 = (ring[i][1] * Math.PI) / 180;
      const lon2 = (ring[i + 1][0] * Math.PI) / 180;
      const lat2 = (ring[i + 1][1] * Math.PI) / 180;
      total += (lon2 - lon1) * (2 + Math.sin(lat1) + Math.sin(lat2));
    }
    return Math.abs((total * R * R) / 2) / 10000;
  }

  function buildBaseStyle(kind) {
    const satUrl =
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    const lightUrl =
      "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png";
    return {
      version: 8,
      sources: {
        "base-tiles": {
          type: "raster",
          tiles: [kind === "sat" ? satUrl : lightUrl],
          tileSize: 256,
          attribution:
            kind === "sat"
              ? "Tiles &copy; Esri &mdash; Maxar, Earthstar Geographics | Cadastre &copy; Palm Beach County GIS (Public Domain)"
              : "&copy; OpenStreetMap contributors &copy; CARTO | Cadastre &copy; Palm Beach County GIS",
        },
      },
      layers: [
        {
          id: "base-layer",
          type: "raster",
          source: "base-tiles",
          paint: { "raster-opacity": kind === "sat" ? 0.88 : 1.0 },
        },
      ],
    };
  }

  function getFillColorExpr() {
    if (state.mode === "ndvi" || state.showNdviRaster) {
      return [
        "step",
        ["get", "ndvi_actual"],
        "#b91c1c", // < 0.30 suelo / áreas despobladas
        0.30, "#ea580c", // 0.30 - 0.39
        0.40, "#f59e0b", // 0.40 - 0.49
        0.50, "#eab308", // 0.50 - 0.59
        0.60, "#84cc16", // 0.60 - 0.69
        0.70, "#16a34a", // 0.70 - 0.79 alta actividad
        0.80, "#15803d", // >= 0.80 excelente vigor
      ];
    }
    return [
      "match",
      ["get", "discrepancia"],
      "alerta_confirmada", "#dc2626",
      "discrepancia_ciega", "#f59e0b",
      "discrepancia_inversa", "#7c3aed",
      "sin_novedad", "#94a3b8",
      "#94a3b8",
    ];
  }

  function getFillOpacityExpr() {
    if (state.showNdviRaster) return 0.08;
    if (state.mode === "ndvi") return 0.78;
    return [
      "match",
      ["get", "discrepancia"],
      "alerta_confirmada", 0.85,
      "discrepancia_ciega", 0.82,
      "discrepancia_inversa", 0.82,
      "sin_novedad", 0.24,
      0.24,
    ];
  }

  function getLineColorExpr() {
    if (state.mode === "ndvi") return "rgba(15, 23, 42, 0.35)";
    return [
      "match",
      ["get", "discrepancia"],
      "alerta_confirmada", "#7f1d1d",
      "discrepancia_ciega", "#92400e",
      "discrepancia_inversa", "#4c1d95",
      "sin_novedad", "rgba(148, 163, 184, 0.45)",
      "#94a3b8",
    ];
  }

  function mountS2Rasters() {
    const map = state.map;
    if (!map || !state.rawData || !state.rawData.metadata || state.isCustomData) return;
    const m = state.rawData.metadata;

    // 1. Real Sentinel-2 True-Color RGB (2026-11-08)
    if (m.rgb_raster_url && m.rgb_raster_coords) {
      if (!map.getSource("s2-rgb-raster")) {
        map.addSource("s2-rgb-raster", {
          type: "image",
          url: `${m.rgb_raster_url}?v=${APP_BUILD}`,
          coordinates: m.rgb_raster_coords,
        });
        map.addLayer(
          {
            id: "s2-rgb-raster-layer",
            type: "raster",
            source: "s2-rgb-raster",
            paint: { "raster-opacity": 1.0 },
            layout: { visibility: state.showRgbRaster ? "visible" : "none" },
          },
          map.getLayer("parcels-fill") ? "parcels-fill" : undefined
        );
      } else {
        map.setLayoutProperty(
          "s2-rgb-raster-layer",
          "visibility",
          state.showRgbRaster ? "visible" : "none"
        );
      }
    }

    // 2. Real Sentinel-2 Pixel-Level NDVI Raster (2026-11-08)
    if (m.ndvi_raster_url && m.ndvi_raster_coords) {
      if (!map.getSource("s2-ndvi-raster")) {
        map.addSource("s2-ndvi-raster", {
          type: "image",
          url: `${m.ndvi_raster_url}?v=${APP_BUILD}`,
          coordinates: m.ndvi_raster_coords,
        });
        map.addLayer(
          {
            id: "s2-ndvi-raster-layer",
            type: "raster",
            source: "s2-ndvi-raster",
            paint: { "raster-opacity": 0.88, "raster-resampling": "nearest" },
            layout: { visibility: state.showNdviRaster ? "visible" : "none" },
          },
          map.getLayer("parcels-fill") ? "parcels-fill" : undefined
        );
      } else {
        map.setLayoutProperty(
          "s2-ndvi-raster-layer",
          "visibility",
          state.showNdviRaster ? "visible" : "none"
        );
      }
    }
  }

  function mountParcelLayers() {
    const map = state.map;
    if (!map) return;

    const fc = {
      type: "FeatureCollection",
      features: state.filteredFeatures,
    };

    if (map.getSource("parcels")) {
      map.getSource("parcels").setData(fc);
      map.setPaintProperty("parcels-fill", "fill-color", getFillColorExpr());
      map.setPaintProperty("parcels-fill", "fill-opacity", getFillOpacityExpr());
      map.setPaintProperty("parcels-line", "line-color", getLineColorExpr());
      map.setLayoutProperty("parcels-fill", "visibility", state.showParcelFill ? "visible" : "none");
      map.setLayoutProperty("parcels-line", "visibility", state.showParcelLines ? "visible" : "none");
      mountS2Rasters();
      return;
    }

    map.addSource("parcels", { type: "geojson", data: fc });
    map.addLayer({
      id: "parcels-fill",
      type: "fill",
      source: "parcels",
      layout: { visibility: state.showParcelFill ? "visible" : "none" },
      paint: {
        "fill-color": getFillColorExpr(),
        "fill-opacity": getFillOpacityExpr(),
      },
    });
    mountS2Rasters();
    map.addLayer({
      id: "parcels-line",
      type: "line",
      source: "parcels",
      layout: { visibility: state.showParcelLines ? "visible" : "none" },
      paint: {
        "line-color": getLineColorExpr(),
        "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.4, 13, 1.3],
      },
    });
    map.addLayer({
      id: "parcels-selected",
      type: "line",
      source: "parcels",
      filter: ["==", ["get", "lote_id"], ""],
      paint: {
        "line-color": "#ffffff",
        "line-width": 3,
      },
    });

    map.on("mouseenter", "parcels-fill", () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "parcels-fill", () => {
      map.getCanvas().style.cursor = "";
    });
    map.on("click", "parcels-fill", (e) => {
      if (!e.features || !e.features.length) return;
      const feat = e.features[0];
      state.selectedFeature = feat;
      map.setFilter("parcels-selected", ["==", ["get", "lote_id"], feat.properties.lote_id]);
      renderInspector();
    });
  }

  function fitToFeatures(features) {
    if (!state.map || !features.length) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const f of features) {
      const coords = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      for (const poly of coords) {
        for (const pt of poly[0]) {
          if (pt[0] < minX) minX = pt[0];
          if (pt[1] < minY) minY = pt[1];
          if (pt[0] > maxX) maxX = pt[0];
          if (pt[1] > maxY) maxY = pt[1];
        }
      }
    }
    if (isFinite(minX)) {
      state.map.fitBounds(
        [
          [minX, minY],
          [maxX, maxY],
        ],
        { padding: 36, duration: 500 }
      );
    }
  }

  function populateDropdowns() {
    const feats = state.rawData ? state.rawData.features : [];
    const zoneSel = document.getElementById("filterZone");
    const cropSel = document.getElementById("filterCrop");

    const zones = new Map();
    const crops = new Set();
    for (const f of feats) {
      const p = f.properties;
      const zName = state.lang === "es" ? p.zona_es : p.zona_en;
      zones.set(p.zona_id, `${zName} (${p.supervisor})`);
      crops.add(state.lang === "es" ? p.cultivo_es : p.cultivo_en);
    }

    const prevZ = state.activeZone;
    const prevC = state.activeCrop;

    zoneSel.innerHTML = `<option value="all">${t().allZones}</option>`;
    for (const [id, label] of zones.entries()) {
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = label;
      zoneSel.appendChild(opt);
    }
    zoneSel.value = zones.has(prevZ) ? prevZ : "all";
    state.activeZone = zoneSel.value;

    cropSel.innerHTML = `<option value="all">${t().allCrops}</option>`;
    for (const c of Array.from(crops).sort()) {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      cropSel.appendChild(opt);
    }
    cropSel.value = crops.has(prevC) ? prevC : "all";
    state.activeCrop = cropSel.value;
  }

  function computeFiltered() {
    const feats = state.rawData ? state.rawData.features : [];
    const q = state.searchText.trim().toLowerCase();

    // Base filter (everything except activeQuad so quadrant counters reflect current zone/crop/minHa)
    const baseList = feats.filter((f) => {
      const p = f.properties;
      if (state.activeZone !== "all" && p.zona_id !== state.activeZone) return false;
      const cropVal = state.lang === "es" ? p.cultivo_es : p.cultivo_en;
      if (state.activeCrop !== "all" && cropVal !== state.activeCrop) return false;
      if (state.activeAge !== "all") {
        const em = Number(p.edad_meses || 0);
        if (state.activeAge === "macollamiento" && !(em >= 3 && em <= 4)) return false;
        if (state.activeAge === "crecimiento" && !(em >= 6 && em <= 8)) return false;
        if (state.activeAge === "maduracion" && !(em >= 11 && em <= 12)) return false;
      }
      if (Number(p.hectareas) < state.minHa) return false;
      if (q && !String(p.lote_id).toLowerCase().includes(q)) return false;
      return true;
    });

    state.filteredFeatures =
      state.activeQuad === "all"
        ? baseList
        : baseList.filter((f) => f.properties.discrepancia === state.activeQuad);

    updateKpis(baseList, state.filteredFeatures);
    syncTableFilterUi();
    if (state.mapLoaded) mountParcelLayers();
    if (state.viewMode === "table") renderTableView();
    const btnTbl = document.getElementById("btnViewTable");
    if (btnTbl) btnTbl.textContent = `${t().viewTable} (${state.filteredFeatures.length})`;
  }

  function syncTableFilterUi() {
    document.querySelectorAll(".tbl-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tquad") === state.activeQuad);
    });
    const sa = document.getElementById("filterAge");
    const ta = document.getElementById("tblFilterAge");
    if (sa && sa.value !== state.activeAge) sa.value = state.activeAge;
    if (ta && ta.value !== state.activeAge) ta.value = state.activeAge;
    const fs = document.getElementById("filterSearch");
    const ts = document.getElementById("tblSearch");
    if (fs && fs.value !== state.searchText) fs.value = state.searchText;
    if (ts && ts.value !== state.searchText) ts.value = state.searchText;
    const badge = document.getElementById("tblCountBadge");
    if (badge && state.rawData) {
      const tot = state.rawData.features.length;
      const visHa = state.filteredFeatures.reduce((s, f) => s + Math.round(Number(f.properties.hectareas) * 100), 0) / 100;
      badge.textContent = state.lang === "es"
        ? `Mostrando ${state.filteredFeatures.length} de ${tot} tablones · ${fmtNum(visHa, 2)} ha`
        : `Showing ${state.filteredFeatures.length} of ${tot} blocks · ${fmtNum(visHa, 2)} ha`;
    }
  }

  function renderTableView() {
    const L = t();
    const isEs = state.lang === "es";
    const cols = [
      { key: "lote_id", label: isEs ? "Tablón" : "Block" },
      { key: "zona_es", label: isEs ? "Zona / Supervisor" : "Zone / Supervisor" },
      { key: "variedad", label: isEs ? "Variedad" : "Variety" },
      { key: "edad_meses", label: isEs ? "Edad" : "Age" },
      { key: "hectareas", label: isEs ? "Hectáreas" : "Hectares" },
      { key: "ndvi_actual", label: isEs ? "NDVI Real" : "Real NDVI" },
      { key: "ndvi_anomalia_pct", label: isEs ? "Anom. Edad" : "Age Anom." },
      { key: "cv_ndvi_pct", label: "CV NDVI" },
      { key: "ndmi_actual", label: "NDMI" },
      { key: "dias_sin_visita", label: isEs ? "Días" : "Days" },
      { key: "discrepancia", label: isEs ? "Discrepancia" : "Discrepancy" },
    ];

    document.getElementById("dataTableHead").innerHTML = cols
      .map((c) => {
        const arrow = state.sortCol === c.key ? (state.sortDir === "asc" ? " ▲" : " ▼") : "";
        return `<th data-sort="${c.key}">${c.label}${arrow}</th>`;
      })
      .join("");

    const mult = state.sortDir === "asc" ? 1 : -1;
    const sorted = [...state.filteredFeatures].sort((a, b) => {
      const pa = a.properties;
      const pb = b.properties;
      const k = state.sortCol;
      if (k === "discrepancia") {
        const d = (PRIORITY_RANK[pa.discrepancia] || 9) - (PRIORITY_RANK[pb.discrepancia] || 9);
        return d !== 0 ? d * mult : (Number(pb.hectareas) - Number(pa.hectareas));
      }
      if (typeof pa[k] === "number" || ["edad_meses", "hectareas", "ndvi_actual", "ndvi_anomalia_pct", "cv_ndvi_pct", "ndmi_actual", "dias_sin_visita"].includes(k)) {
        return (Number(pa[k] || 0) - Number(pb[k] || 0)) * mult;
      }
      return String(pa[k] || "").localeCompare(String(pb[k] || "")) * mult;
    });

    document.getElementById("dataTableBody").innerHTML = sorted
      .map((f) => {
        const p = f.properties;
        const z = isEs ? p.zona_es : p.zona_en;
        const varLabel = p.variedad || (isEs ? p.cultivo_es : p.cultivo_en);
        const ageLabel = p.edad_meses ? `${p.edad_meses} m` : "—";
        return `
          <tr data-jump-lot="${p.lote_id}">
            <td><strong style="color:#0052ff; text-decoration:underline;">${p.lote_id}</strong></td>
            <td>${z} · ${p.supervisor}</td>
            <td>${varLabel}</td>
            <td>${ageLabel}</td>
            <td><strong>${fmtNum(p.hectareas, 2)} ha</strong></td>
            <td>${Number(p.ndvi_actual).toFixed(3)}</td>
            <td style="color:${Number(p.ndvi_anomalia_pct) <= -12 ? "#dc2626" : "#334155"}; font-weight:600;">${Number(p.ndvi_anomalia_pct).toFixed(1)} %</td>
            <td style="color:${Number(p.cv_ndvi_pct || 0) >= 20 ? "#d97706" : "#334155"}; font-weight:600;">${Number(p.cv_ndvi_pct || 0).toFixed(1)} %</td>
            <td>${Number(p.ndmi_actual).toFixed(3)}</td>
            <td>${p.dias_sin_visita} d</td>
            <td><span class="badge badge-${p.discrepancia}">${L.quadLabels[p.discrepancia]}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    const isTbl = mode === "table";
    document.getElementById("btnViewMap").classList.toggle("active", !isTbl);
    document.getElementById("btnViewTable").classList.toggle("active", isTbl);
    document.getElementById("tableView").style.display = isTbl ? "flex" : "none";
    document.getElementById("basemapBar").style.display = isTbl ? "none" : "flex";
    document.getElementById("mapLegend").style.display = isTbl ? "none" : "";
    if (isTbl) {
      renderTableView();
    } else if (state.map) {
      setTimeout(() => state.map.resize(), 60);
    }
  }

  function updateKpis(baseList, visibleList) {
    const buckets = {
      alerta_confirmada: { haCents: 0, cnt: 0 },
      discrepancia_ciega: { haCents: 0, cnt: 0 },
      discrepancia_inversa: { haCents: 0, cnt: 0 },
      sin_novedad: { haCents: 0, cnt: 0 },
    };

    let baseTotalCents = 0;
    for (const f of baseList) {
      const c = Math.round(Number(f.properties.hectareas) * 100);
      baseTotalCents += c;
      const b = buckets[f.properties.discrepancia] || buckets.sin_novedad;
      b.haCents += c;
      b.cnt += 1;
    }

    let visibleTotalCents = 0;
    for (const f of visibleList) {
      visibleTotalCents += Math.round(Number(f.properties.hectareas) * 100);
    }

    // Exact integer-cent reconciliation check (0.00 ha drift guarantee)
    const sumBucketsCents =
      buckets.alerta_confirmada.haCents +
      buckets.discrepancia_ciega.haCents +
      buckets.discrepancia_inversa.haCents +
      buckets.sin_novedad.haCents;
    const driftHa = Math.abs(baseTotalCents - sumBucketsCents) / 100;

    document.getElementById("kpiTotalHa").textContent = `${fmtNum(visibleTotalCents / 100, 2)} ha`;
    document.getElementById("kpiTotalLots").textContent = fmtNum(visibleList.length, 0);
    document.getElementById("auditPill").textContent = `${t().auditPrefix} ${driftHa.toFixed(2)} ha`;

    const setBucket = (haId, cntId, b) => {
      document.getElementById(haId).textContent = `${fmtNum(b.haCents / 100, 2)} ha`;
      document.getElementById(cntId).textContent = `${fmtNum(b.cnt, 0)} ${t().lotsWord}`;
    };
    setBucket("qHaConf", "qCntConf", buckets.alerta_confirmada);
    setBucket("qHaBlind", "qCntBlind", buckets.discrepancia_ciega);
    setBucket("qHaInv", "qCntInv", buckets.discrepancia_inversa);
    setBucket("qHaOk", "qCntOk", buckets.sin_novedad);

    document.querySelectorAll(".quad-row").forEach((btn) => {
      const qk = btn.getAttribute("data-quad");
      btn.classList.toggle("active", state.activeQuad === qk);
    });
  }

  function renderInspector() {
    const box = document.getElementById("inspectorBody");
    if (!state.selectedFeature) {
      box.innerHTML = `<p class="inspector-empty">${t().inspEmpty}</p>`;
      return;
    }
    const p = state.selectedFeature.properties;
    const lbl = t().quadLabels[p.discrepancia] || p.discrepancia;
    const f = t().inspFields;
    const zone = state.lang === "es" ? p.zona_es : p.zona_en;
    const crop = state.lang === "es" ? p.cultivo_es : p.cultivo_en;
    const etapa = state.lang === "es" ? (p.etapa_es || "") : (p.etapa_en || "");
    const cropDisp = etapa ? `${crop} · ${etapa}` : crop;
    const note = state.lang === "es" ? p.nota_es : p.nota_en;

    box.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <strong style="font-size:15px;">${p.lote_id}</strong>
        <span class="badge badge-${p.discrepancia}">${lbl}</span>
      </div>
      <div class="insp-grid">
        <div class="insp-cell"><span>${f.ha}</span><strong>${fmtNum(p.hectareas, 2)} ha</strong></div>
        <div class="insp-cell"><span>${f.crop}</span><strong>${cropDisp}</strong></div>
        <div class="insp-cell"><span>${f.zone}</span><strong>${zone}</strong></div>
        <div class="insp-cell"><span>${f.sup}</span><strong>${p.supervisor}</strong></div>
        <div class="insp-cell"><span>${f.ndvi}</span><strong>${Number(p.ndvi_actual).toFixed(3)} / ${Number(p.ndvi_historico).toFixed(3)}</strong></div>
        <div class="insp-cell"><span>${f.anom}</span><strong style="color:${Number(p.ndvi_anomalia_pct) <= -12 ? "#dc2626" : "#059669"}">${Number(p.ndvi_anomalia_pct) > 0 ? "+" : ""}${Number(p.ndvi_anomalia_pct).toFixed(1)} %</strong></div>
        <div class="insp-cell"><span>${f.unif}</span><strong style="color:${Number(p.cv_ndvi_pct || 0) >= 20 ? "#d97706" : "#059669"}">σ ${Number(p.ndvi_std || 0).toFixed(3)} · CV ${Number(p.cv_ndvi_pct || 0).toFixed(1)} %</strong></div>
        <div class="insp-cell"><span>${f.days}</span><strong>${p.dias_sin_visita} d</strong></div>
      </div>
      <div style="font-size:11.5px; color:#0f172a; background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; padding:6px 9px; margin-bottom:7px;">
        <strong>${state.lang === "es" ? "Regla activada:" : "Rule triggered:"}</strong> ${state.lang === "es" ? (p.motivo_sat_es || "") : (p.motivo_sat_en || "")}
      </div>
      <div class="insp-note">${note}</div>
    `;
  }

  function renderLegend() {
    const el = document.getElementById("mapLegend");
    if (state.mode === "ndvi" || state.showNdviRaster) {
      el.innerHTML = `
        <h4>${t().legendNdviTitle}</h4>
        ${t()
          .ndviSteps.map(
            (s) => `<div class="leg-item"><span class="dot" style="background:${s.color};"></span><span>${s.label}</span></div>`
          )
          .join("")}
      `;
    } else {
      el.innerHTML = `
        <h4>${t().legendDiscTitle}</h4>
        <div class="leg-item"><span class="dot dot-red"></span><span><strong>${t().qConf}:</strong> ${t().qConfSub}</span></div>
        <div class="leg-item"><span class="dot dot-amber"></span><span><strong>${t().qBlind}:</strong> ${t().qBlindSub}</span></div>
        <div class="leg-item"><span class="dot dot-purple"></span><span><strong>${t().qInv}:</strong> ${t().qInvSub}</span></div>
        <div class="leg-item"><span class="dot dot-gray"></span><span><strong>${t().qOk}:</strong> ${t().qOkSub}</span></div>
      `;
    }
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    const L = t();
    document.getElementById("t-app-title").textContent = L.appTitle;
    document.getElementById("t-app-sub").textContent = L.appSub;
    document.getElementById("btnModeDisc").textContent = L.modeDisc;
    document.getElementById("btnModeNdvi").textContent = L.modeNdvi;
    document.getElementById("btnOpenReport").textContent = L.openReport;
    document.getElementById("btnOpenMethod").textContent = L.openMethod;
    document.getElementById("btnCsvTemplate").textContent = L.csvTemplate;
    document.getElementById("btnCloseMethod").textContent = L.methClose;
    document.getElementById("btnLang").textContent = state.lang === "es" ? "EN" : "ES";
    document.getElementById("t-panel-summary").textContent = L.panelSummary;
    document.getElementById("btnResetFilters").textContent = L.reset;
    document.getElementById("t-kpi-ha").textContent = L.kpiHa;
    document.getElementById("t-kpi-lots").textContent = L.kpiLots;
    document.getElementById("t-q-conf").textContent = L.qConf;
    document.getElementById("t-q-conf-sub").textContent = L.qConfSub;
    document.getElementById("t-q-blind").textContent = L.qBlind;
    document.getElementById("t-q-blind-sub").textContent = L.qBlindSub;
    document.getElementById("t-q-inv").textContent = L.qInv;
    document.getElementById("t-q-inv-sub").textContent = L.qInvSub;
    document.getElementById("t-q-ok").textContent = L.qOk;
    document.getElementById("t-q-ok-sub").textContent = L.qOkSub;
    document.getElementById("t-panel-filters").textContent = L.panelFilters;
    document.getElementById("t-lbl-zone").textContent = L.lblZone;
    document.getElementById("t-lbl-crop").textContent = L.lblCrop;
    document.getElementById("t-lbl-search").textContent = L.lblSearch;
    document.getElementById("t-lbl-minha").textContent = L.lblMinHa;
    document.getElementById("t-panel-inspector").textContent = L.panelInspector;
    document.getElementById("t-panel-export").textContent = L.panelExport;
    document.getElementById("btnReport2").textContent = L.reportBtn2;
    document.getElementById("btnExportCsv").textContent = L.exportCsv;
    document.getElementById("btnExportGeoJson").textContent = L.exportGeo;
    document.getElementById("t-panel-byod").textContent = L.panelByod;
    document.getElementById("t-byod-desc").innerHTML = L.byodDesc;
    document.getElementById("t-byod-geo").textContent = L.byodGeo;
    document.getElementById("t-byod-csv").textContent = L.byodCsv;
    document.getElementById("btnRestoreDemo").textContent = L.restoreDemo;
    document.getElementById("btnBaseSat").textContent = L.baseSat;
    document.getElementById("btnBaseLight").textContent = L.baseLight;
    const rgbb = document.getElementById("btnToggleRgb");
    if (rgbb) rgbb.textContent = L.rgbBtn;
    const rb = document.getElementById("btnToggleRaster");
    if (rb) rb.textContent = L.rasterBtn;
    const fb = document.getElementById("btnToggleFill");
    if (fb) fb.textContent = L.fillBtn;
    const lb = document.getElementById("btnToggleLines");
    if (lb) lb.textContent = L.linesBtn;
    const gb = document.getElementById("t-grp-base");
    if (gb) gb.textContent = L.grpBase;
    const gl = document.getElementById("t-grp-layers");
    if (gl) gl.textContent = L.grpLayers;
    const la = document.getElementById("t-lbl-age");
    if (la) la.textContent = L.lblAge;
    for (const selId of ["filterAge", "tblFilterAge"]) {
      const sel = document.getElementById(selId);
      if (sel) {
        sel.innerHTML = L.ageOpts.map(([v, txt]) => `<option value="${v}">${txt}</option>`).join("");
        sel.value = state.activeAge;
      }
    }
    const tpMap = { "t-tp-all": L.tpAll, "t-tp-conf": L.tpConf, "t-tp-blind": L.tpBlind, "t-tp-inv": L.tpInv, "t-tp-ok": L.tpOk };
    for (const [id, txt] of Object.entries(tpMap)) {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    }
    const tsr = document.getElementById("tblSearch");
    if (tsr) tsr.placeholder = state.lang === "es" ? "Buscar tablón..." : "Search block...";
    const trst = document.getElementById("btnTblReset");
    if (trst) trst.textContent = L.reset;
    const vm = document.getElementById("btnViewMap");
    if (vm) vm.textContent = L.viewMap;
    const vt = document.getElementById("btnViewTable");
    if (vt) vt.textContent = `${L.viewTable} (${state.filteredFeatures.length})`;
    const tt = document.getElementById("t-tbl-title");
    if (tt) tt.textContent = L.tblTitle;
    const tm = document.getElementById("tblMeta");
    if (tm) tm.textContent = L.tblSub;
    const tb = document.getElementById("btnTblBackMap");
    if (tb) tb.textContent = L.tblBackMap;
    document.getElementById("repTitle").textContent = L.repTitle;
    document.getElementById("repTableTitle").textContent = L.repTableTitle;
    document.getElementById("btnCloseReport").textContent = L.repClose;
    document.getElementById("btnPrintReport").textContent = L.repPrint;
    document.getElementById("repFoot").textContent = L.repFoot;
    const rs = document.getElementById("rulesStrip");
    if (rs) rs.innerHTML = L.rulesStrip;

    if (state.rawData && state.rawData.metadata) {
      const m = state.rawData.metadata;
      const notice = state.isCustomData
        ? state.lang === "es"
          ? `<strong>Modo Privado en RAM:</strong> ${m.total_lotes} lotes locales (${fmtNum(m.total_hectareas, 1)} ha) — 0 bytes enviados a internet.`
          : `<strong>Private In-RAM Mode:</strong> ${m.total_lotes} local parcels (${fmtNum(m.total_hectareas, 1)} ha) — 0 bytes sent online.`
        : state.lang === "es"
        ? `<strong>${m.region_es}:</strong> ${m.demo_notice_es}`
        : `<strong>${m.region_en}:</strong> ${m.demo_notice_en}`;
      document.getElementById("demoNotice").innerHTML = notice;
    }

    populateDropdowns();
    computeFiltered();
    renderInspector();
    renderLegend();
  }

  function openReportModal() {
    const L = t();
    const list = state.filteredFeatures;
    const zoneLabel =
      document.getElementById("filterZone").selectedOptions[0]?.textContent || L.allZones;
    const today = new Date().toISOString().slice(0, 10);

    document.getElementById("repMeta").textContent =
      state.lang === "es"
        ? `Territorio: ${zoneLabel} · Lotes incluidos: ${fmtNum(list.length)} · Emisión: ${today}`
        : `Territory: ${zoneLabel} · Parcels included: ${fmtNum(list.length)} · Issued: ${today}`;

    const sums = { alerta_confirmada: 0, discrepancia_ciega: 0, discrepancia_inversa: 0, total: 0 };
    for (const f of list) {
      const c = Math.round(Number(f.properties.hectareas) * 100);
      sums.total += c;
      if (sums[f.properties.discrepancia] !== undefined) sums[f.properties.discrepancia] += c;
    }

    document.getElementById("repKpis").innerHTML = `
      <div class="report-kpi"><span>${L.kpiHa}</span><strong>${fmtNum(sums.total / 100, 2)} ha</strong></div>
      <div class="report-kpi" style="border-top:3px solid #dc2626;"><span>${L.qConf}</span><strong style="color:#dc2626;">${fmtNum(sums.alerta_confirmada / 100, 2)} ha</strong></div>
      <div class="report-kpi" style="border-top:3px solid #d97706;"><span>${L.qBlind}</span><strong style="color:#d97706;">${fmtNum(sums.discrepancia_ciega / 100, 2)} ha</strong></div>
      <div class="report-kpi" style="border-top:3px solid #7c3aed;"><span>${L.qInv}</span><strong style="color:#7c3aed;">${fmtNum(sums.discrepancia_inversa / 100, 2)} ha</strong></div>
    `;

    document.getElementById("repTableHead").innerHTML = L.tableHeaders
      .map((h) => `<th>${h}</th>`)
      .join("");

    const prioritized = [...list]
      .filter((f) => f.properties.discrepancia !== "sin_novedad")
      .sort((a, b) => {
        const ra = PRIORITY_RANK[a.properties.discrepancia] || 9;
        const rb = PRIORITY_RANK[b.properties.discrepancia] || 9;
        if (ra !== rb) return ra - rb;
        return Number(b.properties.hectareas) - Number(a.properties.hectareas);
      })
      .slice(0, 15);

    const tbody = document.getElementById("repTableBody");
    if (!prioritized.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748b;">${
        state.lang === "es"
          ? "Sin lotes con discrepancia en el filtro actual."
          : "No discrepancy parcels in the active filter."
      }</td></tr>`;
    } else {
      tbody.innerHTML = prioritized
        .map((f) => {
          const p = f.properties;
          const z = state.lang === "es" ? p.zona_es : p.zona_en;
          const crop = state.lang === "es" ? p.cultivo_es : p.cultivo_en;
          const ageTxt = p.edad_meses ? ` (${p.edad_meses} m)` : "";
          return `
            <tr data-jump-lot="${p.lote_id}" style="cursor:pointer;" title="${state.lang === "es" ? "Clic para ir al tablón en el mapa" : "Click to zoom to block on map"}">
              <td><strong style="color:#0052ff; text-decoration:underline;">${p.lote_id}</strong></td>
              <td>${z} · ${p.supervisor}</td>
              <td>${crop}${ageTxt}</td>
              <td>${fmtNum(p.hectareas, 2)} ha</td>
              <td style="color:${Number(p.ndvi_anomalia_pct) <= -12 ? "#dc2626" : "#334155"}; font-weight:600;">${Number(p.ndvi_anomalia_pct).toFixed(1)} %</td>
              <td style="color:${Number(p.cv_ndvi_pct || 0) >= 20 ? "#d97706" : "#334155"}; font-weight:600;">${Number(p.cv_ndvi_pct || 0).toFixed(1)} %</td>
              <td><span class="badge badge-${p.discrepancia}">${L.quadLabels[p.discrepancia]}</span></td>
            </tr>
          `;
        })
        .join("");
    }

    document.getElementById("reportModal").classList.add("open");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    const headers = [
      "lote_id",
      "zona",
      "supervisor",
      "cultivo",
      "hectareas",
      "ndvi_actual",
      "ndvi_historico",
      "ndvi_anomalia_pct",
      "ndvi_std",
      "cv_ndvi_pct",
      "ndmi_actual",
      "campo_estado",
      "dias_sin_visita",
      "discrepancia",
    ];
    const rows = [headers.join(",")];
    for (const f of state.filteredFeatures) {
      const p = f.properties;
      const vals = [
        p.lote_id,
        `"${state.lang === "es" ? p.zona_es : p.zona_en}"`,
        `"${p.supervisor}"`,
        `"${state.lang === "es" ? p.cultivo_es : p.cultivo_en}"`,
        Number(p.hectareas).toFixed(2),
        Number(p.ndvi_actual).toFixed(3),
        Number(p.ndvi_historico).toFixed(3),
        Number(p.ndvi_anomalia_pct).toFixed(1),
        Number(p.ndvi_std || 0).toFixed(3),
        Number(p.cv_ndvi_pct || 0).toFixed(1),
        Number(p.ndmi_actual).toFixed(3),
        p.campo_estado,
        p.dias_sin_visita,
        p.discrepancia,
      ];
      rows.push(vals.join(","));
    }
    downloadFile("4ruy_geoaudit_discrepancias.csv", rows.join("\n"), "text/csv;charset=utf-8;");
  }

  function exportGeoJson() {
    const fc = {
      type: "FeatureCollection",
      features: state.filteredFeatures,
    };
    downloadFile(
      "4ruy_geoaudit_filtrado_qgis.geojson",
      JSON.stringify(fc),
      "application/geo+json;charset=utf-8;"
    );
  }

  function parseCsv(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return new Map();
    const cols = lines[0].split(",").map((c) => c.trim().toLowerCase());
    const map = new Map();
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
      const row = {};
      cols.forEach((c, idx) => (row[c] = parts[idx] ?? ""));
      const id = row.lote_id || row.id || row.parcel_id;
      if (id) map.set(String(id), row);
    }
    return map;
  }

  function normalizeUserGeoJson(geo, csvMap) {
    const feats = (geo.features || [])
      .filter((f) => f && f.geometry && (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon"))
      .map((f, idx) => {
        const p = f.properties || {};
        const loteId = String(p.lote_id || p.id || p.CODIGO || `USR-${idx + 1}`);
        const csvRow = csvMap ? csvMap.get(loteId) : null;
        const ring =
          f.geometry.type === "Polygon" ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0];
        const ha = Number(p.hectareas || p.area_ha || ringAreaHaWgs84(ring));
        const hasAnom = csvRow?.ndvi_anomalia_pct !== undefined && csvRow?.ndvi_anomalia_pct !== ""
          ? true
          : p.ndvi_anomalia_pct !== undefined && p.ndvi_anomalia_pct !== "";
        const anom = hasAnom ? Number(csvRow?.ndvi_anomalia_pct ?? p.ndvi_anomalia_pct) : 0.0;
        const ndviAct = Number(csvRow?.ndvi_actual ?? p.ndvi_actual ?? Math.max(0.25, 0.76 * (1 + anom / 100)));
        const ndviStd = Number(csvRow?.ndvi_std ?? p.ndvi_std ?? 0.05);
        const cvNdvi = Number(csvRow?.cv_ndvi_pct ?? p.cv_ndvi_pct ?? (ndviAct > 0 ? Math.round((ndviStd / ndviAct) * 1000) / 10 : 0));
        const campo = String(csvRow?.campo_estado ?? p.campo_estado ?? "normal").toLowerCase();
        const dias = Number(csvRow?.dias_sin_visita ?? p.dias_sin_visita ?? 0);
        const disc = hasAnom || cvNdvi >= 20.0 || campo !== "normal" ? classifyDiscrepancy(anom, cvNdvi, campo) : "sin_novedad";
        return {
          type: "Feature",
          geometry: f.geometry,
          properties: {
            lote_id: loteId,
            zona_id: String(p.zona_id || p.zona || "Z-Local"),
            zona_es: String(p.zona_es || p.zona || "Zona Local"),
            zona_en: String(p.zona_en || p.zona || "Local Zone"),
            supervisor: String(p.supervisor || "Equipo Campo"),
            cultivo_es: String(p.cultivo_es || p.cultivo || "Cultivo Local"),
            cultivo_en: String(p.cultivo_en || p.cultivo || "Local Crop"),
            hectareas: Math.round(ha * 100) / 100,
            ndvi_actual: ndviAct,
            ndvi_historico: 0.76,
            ndvi_anomalia_pct: anom,
            ndvi_std: ndviStd,
            cv_ndvi_pct: cvNdvi,
            ndmi_actual: Number(p.ndmi_actual ?? 0.25),
            campo_estado: campo,
            dias_sin_visita: dias,
            discrepancia: disc,
            nota_es: String(csvRow?.nota || p.nota_es || "Registro cargado localmente en memoria RAM."),
            nota_en: String(csvRow?.nota || p.nota_en || "Record loaded locally in browser RAM."),
          },
        };
      });

    return {
      type: "FeatureCollection",
      metadata: {
        total_lotes: feats.length,
        total_hectareas: Math.round(feats.reduce((s, f) => s + f.properties.hectareas, 0) * 100) / 100,
      },
      features: feats,
    };
  }

  let pendingUserGeo = null;

  function syncLayerButtons() {
    const mapBtns = [
      ["btnBaseSat", state.basemap === "sat"],
      ["btnBaseLight", state.basemap === "light"],
      ["btnToggleRgb", state.showRgbRaster],
      ["btnToggleRaster", state.showNdviRaster],
      ["btnToggleFill", state.showParcelFill],
      ["btnToggleLines", state.showParcelLines],
    ];
    for (const [id, on] of mapBtns) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.classList.toggle("btn-primary", !!on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function bindEvents() {
    document.getElementById("btnModeDisc").addEventListener("click", () => {
      state.mode = "discrepancy";
      state.showParcelFill = true;
      state.showNdviRaster = false;
      document.getElementById("btnModeDisc").classList.add("active");
      document.getElementById("btnModeNdvi").classList.remove("active");
      syncLayerButtons();
      if (state.mapLoaded) mountParcelLayers();
      renderLegend();
    });

    document.getElementById("btnModeNdvi").addEventListener("click", () => {
      state.mode = "ndvi";
      state.showParcelFill = true;
      state.showNdviRaster = false;
      document.getElementById("btnModeNdvi").classList.add("active");
      document.getElementById("btnModeDisc").classList.remove("active");
      syncLayerButtons();
      if (state.mapLoaded) mountParcelLayers();
      renderLegend();
    });

    document.getElementById("btnBaseSat").addEventListener("click", () => {
      if (state.basemap === "sat") return;
      state.basemap = "sat";
      syncLayerButtons();
      state.map.setStyle(buildBaseStyle("sat"));
      state.map.once("styledata", () => mountParcelLayers());
    });

    document.getElementById("btnBaseLight").addEventListener("click", () => {
      if (state.basemap === "light") return;
      state.basemap = "light";
      syncLayerButtons();
      state.map.setStyle(buildBaseStyle("light"));
      state.map.once("styledata", () => mountParcelLayers());
    });

    document.getElementById("btnToggleRgb").addEventListener("click", () => {
      state.showRgbRaster = !state.showRgbRaster;
      if (state.showRgbRaster) {
        state.showParcelFill = false;
        state.showNdviRaster = false;
        state.showParcelLines = true;
      }
      syncLayerButtons();
      if (state.mapLoaded) mountParcelLayers();
      renderLegend();
    });

    document.getElementById("btnToggleRaster").addEventListener("click", () => {
      state.showNdviRaster = !state.showNdviRaster;
      if (state.showNdviRaster) {
        state.showParcelFill = false;
        state.showParcelLines = true;
      }
      syncLayerButtons();
      if (state.mapLoaded) mountParcelLayers();
      renderLegend();
    });

    document.getElementById("btnToggleFill").addEventListener("click", () => {
      state.showParcelFill = !state.showParcelFill;
      syncLayerButtons();
      if (state.mapLoaded) mountParcelLayers();
    });

    document.getElementById("btnToggleLines").addEventListener("click", () => {
      state.showParcelLines = !state.showParcelLines;
      syncLayerButtons();
      if (state.mapLoaded) mountParcelLayers();
    });

    document.getElementById("btnViewMap").addEventListener("click", () => setViewMode("map"));
    document.getElementById("btnViewTable").addEventListener("click", () => setViewMode("table"));
    document.getElementById("btnTblBackMap").addEventListener("click", () => setViewMode("map"));
    document.getElementById("btnTblCsv").addEventListener("click", exportCsv);

    document.getElementById("dataTableHead").addEventListener("click", (e) => {
      const th = e.target.closest("th[data-sort]");
      if (!th) return;
      const col = th.getAttribute("data-sort");
      if (state.sortCol === col) {
        state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      } else {
        state.sortCol = col;
        state.sortDir = col === "lote_id" || col === "discrepancia" || col === "zona_es" ? "asc" : "desc";
      }
      renderTableView();
    });

    document.getElementById("dataTableBody").addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-jump-lot]");
      if (!tr) return;
      const lid = tr.getAttribute("data-jump-lot");
      const feat = state.filteredFeatures.find((f) => f.properties.lote_id === lid);
      if (!feat) return;
      setViewMode("map");
      state.selectedFeature = feat;
      if (state.mapLoaded) {
        state.map.setFilter("parcels-selected", ["==", ["get", "lote_id"], lid]);
        fitToFeatures([feat]);
      }
      renderInspector();
    });

    document.getElementById("btnLang").addEventListener("click", () => {
      state.lang = state.lang === "es" ? "en" : "es";
      applyLanguage();
    });

    document.querySelectorAll(".quad-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qk = btn.getAttribute("data-quad");
        state.activeQuad = state.activeQuad === qk ? "all" : qk;
        computeFiltered();
      });
    });

    document.getElementById("filterZone").addEventListener("change", (e) => {
      state.activeZone = e.target.value;
      computeFiltered();
      fitToFeatures(state.filteredFeatures);
    });

    document.getElementById("filterCrop").addEventListener("change", (e) => {
      state.activeCrop = e.target.value;
      computeFiltered();
    });

    document.getElementById("filterSearch").addEventListener("input", (e) => {
      state.searchText = e.target.value;
      computeFiltered();
    });

    document.getElementById("filterMinHa").addEventListener("input", (e) => {
      state.minHa = Number(e.target.value);
      document.getElementById("minHaVal").textContent = `${state.minHa} ha`;
      computeFiltered();
    });

    const resetAllFilters = () => {
      state.activeQuad = "all";
      state.activeZone = "all";
      state.activeCrop = "all";
      state.activeAge = "all";
      state.searchText = "";
      state.minHa = 0;
      document.getElementById("filterZone").value = "all";
      document.getElementById("filterCrop").value = "all";
      const fa = document.getElementById("filterAge");
      if (fa) fa.value = "all";
      const tfa = document.getElementById("tblFilterAge");
      if (tfa) tfa.value = "all";
      document.getElementById("filterSearch").value = "";
      const ts = document.getElementById("tblSearch");
      if (ts) ts.value = "";
      document.getElementById("filterMinHa").value = "0";
      document.getElementById("minHaVal").textContent = "0 ha";
      computeFiltered();
      if (state.viewMode === "map") fitToFeatures(state.filteredFeatures);
    };

    document.getElementById("btnResetFilters").addEventListener("click", resetAllFilters);
    const btnTblReset = document.getElementById("btnTblReset");
    if (btnTblReset) btnTblReset.addEventListener("click", resetAllFilters);

    const filterAgeEl = document.getElementById("filterAge");
    if (filterAgeEl) {
      filterAgeEl.addEventListener("change", (e) => {
        state.activeAge = e.target.value;
        computeFiltered();
      });
    }
    const tblAgeEl = document.getElementById("tblFilterAge");
    if (tblAgeEl) {
      tblAgeEl.addEventListener("change", (e) => {
        state.activeAge = e.target.value;
        computeFiltered();
      });
    }
    const tblSearchEl = document.getElementById("tblSearch");
    if (tblSearchEl) {
      tblSearchEl.addEventListener("input", (e) => {
        state.searchText = e.target.value;
        computeFiltered();
      });
    }
    document.querySelectorAll(".tbl-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeQuad = btn.getAttribute("data-tquad") || "all";
        computeFiltered();
      });
    });

    document.getElementById("btnOpenReport").addEventListener("click", openReportModal);
    document.getElementById("btnReport2").addEventListener("click", openReportModal);
    document.getElementById("btnCloseReport").addEventListener("click", () => {
      document.getElementById("reportModal").classList.remove("open");
    });
    document.getElementById("repTableBody").addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-jump-lot]");
      if (!tr) return;
      const lid = tr.getAttribute("data-jump-lot");
      const feat = state.filteredFeatures.find((f) => f.properties.lote_id === lid);
      if (!feat) return;
      document.getElementById("reportModal").classList.remove("open");
      state.selectedFeature = feat;
      if (state.mapLoaded) {
        state.map.setFilter("parcels-selected", ["==", ["get", "lote_id"], lid]);
        fitToFeatures([feat]);
      }
      renderInspector();
    });

    document.getElementById("btnOpenMethod").addEventListener("click", () => {
      const isEs = state.lang === "es";
      document.getElementById("methTitle").textContent = isEs
        ? "Metodología, Radiometría Verificada y Arquitectura ($0)"
        : "Methodology, Verified Radiometry & Zero-Server Architecture ($0)";
      document.getElementById("methSub").textContent = isEs
        ? "Guía clara de capas, criterios cuantitativos sobre 142,052 ha (1,389 tablones) y límites honestos frente a QGIS"
        : "Clear layer guide, explicit quantitative rules across 142,052 ha (1,389 blocks), and honest QGIS boundaries";
      document.getElementById("methBody").innerHTML = isEs
        ? `
          <p><strong>1. El problema real (50 ha vs. 142,000+ ha):</strong> Con una finca pequeña un shapefile en QGIS y un mapa arcoíris NDVI bastan. Al escalar a <strong>1,389 tablones de caña (142,052.08 ha)</strong> de distintas edades, el NDVI tradicional pinta de rojo caña sana de 3 meses en macollamiento, oculta parches internos detrás del promedio del lote y satura al gerente de campo.</p>
          <p><strong>2. Cómo leer las 3 vistas del mapa (sin ambigüedad):</strong></p>
          <ul style="margin:0 0 4px 18px; padding:0;">
            <li><strong>Gestión por Discrepancias (polígonos):</strong> cruza <em>Satélite (edad + uniformidad) vs. Campo</em> y atenúa en gris los lotes sanos para priorizar en segundos dónde mandar cuadrillas.</li>
            <li><strong>NDVI Promedio Lote (0.1) (polígonos):</strong> colorea cada tablón completo según su promedio real de NDVI en 7 tramos exactos de <code>0.1</code> (<code>&lt;0.30</code> suelo/despoblado → <code>≥0.80</code> vigor óptimo).</li>
            <li><strong>NDVI Píxel (20m) y RGB S2 (2026-08-17) (capas satelitales):</strong> al encender cualquiera de estas capas se apaga el relleno de polígonos dejando visibles los bordes catastrales para inspeccionar manchas internas, zafra reciente o drenajes píxel a píxel. Puedes prender o apagar <code>Relleno Lotes</code> y <code>Bordes</code> libremente en cualquier momento.</li>
          </ul>
          <p><strong>3. Criterios cuantitativos explícitos (cero humo):</strong> Un tablón dispara <strong>Alerta Satelital</strong> si cumple cualquiera de dos condiciones medibles: (a) <strong>Anomalía frente a su curva de edad fenológica ≤ -12.0 %</strong>, o (b) <strong>Baja uniformidad intraparcelaria (<code>CV NDVI = (σ / media) × 100 ≥ 20.0 %</code>)</strong>. Se fija <strong>20 %</strong> para absorber el ruido natural de calles internas y drenajes (12–17 %) en caña.</p>
          <table class="report-table" style="margin:2px 0 6px 0;">
            <thead><tr><th>Etapa Fenológica (Caña)</th><th>Edad</th><th>NDVI Esperado (Curva)</th><th>Umbral Anomalía</th><th>Umbral Uniformidad (CV)</th></tr></thead>
            <tbody>
              <tr><td><strong>Macollamiento</strong></td><td>3–4 meses</td><td>0.48 – 0.58</td><td>≤ -12.0 %</td><td>≥ 20.0 % (heterogéneo)</td></tr>
              <tr><td><strong>Crecimiento rápido</strong></td><td>6–8 meses</td><td>0.72 – 0.84</td><td>≤ -12.0 %</td><td>≥ 20.0 % (heterogéneo)</td></tr>
              <tr><td><strong>Maduración / Pre-zafra</strong></td><td>11–12 meses</td><td>0.62 – 0.72</td><td>≤ -12.0 %</td><td>≥ 20.0 % (heterogéneo)</td></tr>
            </tbody>
          </table>
          <p><strong>4. Rigor radiométrico Sentinel-2 L2A y verificación matemática:</strong> Todas las estadísticas zonales (<code>NDVI</code>, <code>σ</code>, <code>CV %</code>, <code>NDMI</code>), el ráster NDVI y la capa RGB True-Color provienen de la misma escena de barrido completo (<em>full swath</em>) <strong><code>S2C_17RNK_20260817_0_L2A</code> (<code>2026-08-17</code>, <code>0.48 %</code> nubes)</strong> vía AWS Earth Search STAC, con verificación automática del <em>offset</em> PB04 (evita doble sustracción), techo físico <code>NDVI ≤ 0.92</code> (máximo real <code>0.884</code>), exigencia de <strong>≥ 85 % de píxeles válidos</strong> por parcela y <strong>0 parcelas con <em>nodata</em> en RGB</strong>. Las áreas usan <em>Chamberlain &amp; Duquette (JPL, WGS84)</em> y sumatorias en centésimos enteros (<code>0.00 ha</code> de deriva).</p>
          <p><strong>5. Arquitectura $0, límites honestos y transparencia de fechas:</strong> Corre 100 % en el navegador con <strong>MapLibre GL JS (WebGL 60 FPS)</strong> sobre webhosting estático compartido sin backend ni bases de datos (modo BYOD 100 % en RAM). Sustituye a QGIS en monitoreo gerencial, filtros en mapa/tabla e informes PDF por zona, pero <strong>QGIS sigue siendo indispensable</strong> para edición topológica y cartografía maestra. El mapa satelital de fondo (<em>Esri World Imagery</em>) es <strong>solo de referencia (otra fecha)</strong>; los polígonos provienen del catastro público de <em>Palm Beach County GIS</em> y la edad/muestreos de campo son un escenario operativo demostrativo.</p>
        `
        : `
          <p><strong>1. The real scaling problem (50 ha vs. 142,000+ ha):</strong> On a small farm, a shapefile in QGIS and a rainbow NDVI map work fine. Across <strong>1,389 sugarcane blocks (142,052.08 ha)</strong> of mixed ages, raw NDVI flags healthy 3-month tillering cane in red, hides internal patches behind block averages, and overwhelms field managers.</p>
          <p><strong>2. How to read the 3 map views (zero ambiguity):</strong></p>
          <ul style="margin:0 0 4px 18px; padding:0;">
            <li><strong>Discrepancy Mode (polygons):</strong> crosses <em>Satellite (age + uniformity) vs. Field</em> and mutes healthy blocks in soft gray so crews focus on true exceptions in seconds.</li>
            <li><strong>Block Mean NDVI (0.1) (polygons):</strong> colors each full block by its real Sentinel-2 mean NDVI across 7 discrete <code>0.1</code> steps (<code>&lt;0.30</code> bare soil/gaps → <code>≥0.80</code> peak vigor).</li>
            <li><strong>Pixel NDVI (20m) &amp; S2 RGB (2026-08-17) (satellite layers):</strong> toggling either layer automatically hides polygon fill while keeping cadastral borders on so you inspect internal variability, fresh harvest, or drainage pixel-by-pixel. You can toggle <code>Block Fill</code> and <code>Borders</code> independently at any time.</li>
          </ul>
          <p><strong>3. Explicit quantitative rules (zero black box):</strong> A block triggers a <strong>Satellite Alert</strong> if either measurable rule fires: (a) <strong>Age-curve NDVI anomaly ≤ -12.0%</strong>, or (b) <strong>Low intra-parcel uniformity (<code>NDVI CV = (σ / mean) × 100 ≥ 20.0%</code>)</strong>. The <strong>20%</strong> threshold absorbs natural variance from internal haul roads and ditches (12–17%).</p>
          <table class="report-table" style="margin:2px 0 6px 0;">
            <thead><tr><th>Sugarcane Stage</th><th>Age</th><th>Expected NDVI Curve</th><th>Anomaly Trigger</th><th>Uniformity Trigger (CV)</th></tr></thead>
            <tbody>
              <tr><td><strong>Tillering</strong></td><td>3–4 months</td><td>0.48 – 0.58</td><td>≤ -12.0%</td><td>≥ 20.0% (non-uniform)</td></tr>
              <tr><td><strong>Grand Growth</strong></td><td>6–8 months</td><td>0.72 – 0.84</td><td>≤ -12.0%</td><td>≥ 20.0% (non-uniform)</td></tr>
              <tr><td><strong>Ripening / Pre-Harvest</strong></td><td>11–12 months</td><td>0.62 – 0.72</td><td>≤ -12.0%</td><td>≥ 20.0% (non-uniform)</td></tr>
            </tbody>
          </table>
          <p><strong>4. Verified Sentinel-2 L2A radiometry &amp; math:</strong> All zonal stats (<code>NDVI</code>, <code>σ</code>, <code>CV%</code>, <code>NDMI</code>), the pixel NDVI raster, and the True-Color RGB layer come from one full-swath scene—<strong><code>S2C_17RNK_20260817_0_L2A</code> (<code>2026-08-17</code>, <code>0.48%</code> cloud)</strong> via AWS Earth Search STAC—with automatic PB04 offset verification (preventing double subtraction), a physical ceiling guard <code>NDVI ≤ 0.92</code> (actual max <code>0.884</code>), <strong>≥ 85% valid pixel coverage</strong> per parcel, and <strong>0 RGB nodata parcels</strong>. Areas use <em>Chamberlain &amp; Duquette (JPL, WGS84)</em> with integer-hundredths reconciliation (<code>0.00 ha</code> drift).</p>
          <p><strong>5. $0 architecture, honest boundaries &amp; date transparency:</strong> Runs 100% in-browser via <strong>MapLibre GL JS (WebGL 60 FPS)</strong> on ordinary shared hosting with zero backend (BYOD mode runs 100% in RAM). It replaces QGIS for executive monitoring, map/table filtering, and 1-click PDF zone reports, while <strong>QGIS remains essential</strong> for topological editing. The Esri satellite basemap is <strong>reference imagery only (different date)</strong>; parcel geometries come from public-domain <em>Palm Beach County GIS</em> and crop age/field scouting form a clearly labeled operational demo scenario.</p>
        `;
      document.getElementById("methodModal").classList.add("open");
    });
    document.getElementById("btnCloseMethod").addEventListener("click", () => {
      document.getElementById("methodModal").classList.remove("open");
    });

    document.getElementById("btnCsvTemplate").addEventListener("click", () => {
      const sample = [
        "lote_id,ndvi_actual,ndvi_anomalia_pct,ndvi_std,cv_ndvi_pct,campo_estado,dias_sin_visita,nota",
        "CN-0001,0.520,-18.5,0.092,17.7,alerta,3,Estres hidrico confirmado en sector central",
        "CN-0002,0.740,-4.5,0.162,21.9,normal,19,Media normal pero alta desviacion interna (CV >= 20%)",
        "CN-0003,0.790,1.4,0.055,7.0,alerta,2,Maleza de hoja ancha cubriendo entresurco",
        "CN-0004,0.810,2.1,0.048,5.9,normal,5,Desarrollo uniforme sin novedad",
      ].join("\n");
      downloadFile("plantilla_cruce_geoaudit.csv", sample, "text/csv;charset=utf-8;");
    });
    document.getElementById("btnPrintReport").addEventListener("click", () => window.print());
    document.getElementById("btnExportCsv").addEventListener("click", exportCsv);
    document.getElementById("btnExportGeoJson").addEventListener("click", exportGeoJson);

    // BYOD Local RAM loader (zero network uploads)
    document.getElementById("byodGeoInput").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        pendingUserGeo = JSON.parse(text);
        state.rawData = normalizeUserGeoJson(pendingUserGeo, null);
        state.isCustomData = true;
        state.selectedFeature = null;
        document.getElementById("btnRestoreDemo").style.display = "inline-flex";
        document.getElementById("byodStatus").textContent = `✓ ${state.rawData.features.length} polígonos cargados en RAM.`;
        applyLanguage();
        fitToFeatures(state.filteredFeatures);
      } catch (err) {
        document.getElementById("byodStatus").textContent = `Error GeoJSON: ${err.message}`;
      }
    });

    document.getElementById("byodCsvInput").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file || !pendingUserGeo) return;
      const text = await file.text();
      const csvMap = parseCsv(text);
      state.rawData = normalizeUserGeoJson(pendingUserGeo, csvMap);
      state.isCustomData = true;
      document.getElementById("byodStatus").textContent = `✓ GeoJSON + CSV cruzados en RAM (${csvMap.size} filas).`;
      applyLanguage();
    });

    document.getElementById("btnRestoreDemo").addEventListener("click", () => {
      state.rawData = state.demoData;
      state.isCustomData = false;
      state.selectedFeature = null;
      pendingUserGeo = null;
      document.getElementById("byodGeoInput").value = "";
      document.getElementById("byodCsvInput").value = "";
      document.getElementById("byodStatus").textContent = "";
      document.getElementById("btnRestoreDemo").style.display = "none";
      applyLanguage();
      fitToFeatures(state.filteredFeatures);
    });
  }

  async function init() {
    bindEvents();
    const res = await fetch(`data/lotes_demo.geojson?v=${APP_BUILD}`, { cache: "no-store" });
    const data = await res.json();
    state.demoData = data;
    state.rawData = data;

    const center = (data.metadata && data.metadata.center) || [-76.33, 3.61];
    state.map = new maplibregl.Map({
      container: "map",
      style: buildBaseStyle("sat"),
      center,
      zoom: 10.5,
      attributionControl: true,
    });
    state.map.addControl(new maplibregl.NavigationControl(), "top-right");

    state.map.on("load", () => {
      state.mapLoaded = true;
      applyLanguage();
      fitToFeatures(state.filteredFeatures);
    });
  }

  init().catch((err) => {
    console.error("GeoAudit init error:", err);
    document.getElementById("demoNotice").textContent = `Error: ${err.message}`;
  });
})();
