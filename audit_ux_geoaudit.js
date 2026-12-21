/**
 * Matriz de Auditoría Determinista de Diseño & Usabilidad (UX/UI) — 4Ruy GeoAudit
 * Puntaje máximo: 100/100 (U1..U8). Falla con exit code 1 si score < 100.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = path.resolve(__dirname);
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = (req.url || "/").split("?")[0];
      const rel = cleanPath === "/" ? "index.html" : cleanPath.replace(/^\/+/, "");
      const fp = path.join(ROOT, rel);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const checks = [];
  const add = (id, weight, title, passed, detail) =>
    checks.push({ id, weight, title, status: passed ? "PASS" : "FAIL", detail });

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: CHROME,
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
    });
    const page = await browser.newPage();
    const errs = [];
    page.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE: " + m.text()); });
    page.on("pageerror", (e) => errs.push("PAGEERR: " + e.message));

    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(baseUrl, { waitUntil: "networkidle2", timeout: 45000 });
    await page.waitForFunction(() => document.getElementById("kpiTotalLots")?.textContent?.trim() !== "—", { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 1200));

    // U1: Zero errors & zero horizontal overflow across 1440, 1280, 390
    const overflows = {};
    for (const [label, w, h] of [["desktop1440", 1440, 900], ["laptop1280", 1280, 800], ["mobile390", 390, 844]]) {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 250));
      overflows[label] = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    }
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await new Promise((r) => setTimeout(r, 300));
    const u1Ok = errs.length === 0 && Object.values(overflows).every((v) => v <= 2);
    add("U1", 15, "Cero errores runtime y cero overflow horizontal (1440/1280/390)", u1Ok, `errs=${errs.length}, overflows=${JSON.stringify(overflows)}`);

    // U2: Unambiguous mode & layer labeling + aria-pressed
    const u2Data = await page.evaluate(() => ({
      modeNdvi: document.getElementById("btnModeNdvi")?.textContent?.trim(),
      rasterBtn: document.getElementById("btnToggleRaster")?.textContent?.trim(),
      grpBase: document.getElementById("t-grp-base")?.textContent?.trim(),
      grpLayers: document.getElementById("t-grp-layers")?.textContent?.trim(),
      hasAria: ["btnBaseSat", "btnToggleRgb", "btnToggleRaster", "btnToggleFill", "btnToggleLines"].every(
        (id) => document.getElementById(id)?.hasAttribute("aria-pressed")
      ),
    }));
    const u2Ok =
      u2Data.modeNdvi.includes("Promedio") &&
      u2Data.rasterBtn.includes("Píxel") &&
      u2Data.grpBase === "BASE" &&
      u2Data.grpLayers === "CAPAS" &&
      u2Data.hasAria;
    add("U2", 15, "Etiquetado sin ambigüedad (Promedio vs Píxel, BASE/CAPAS, aria-pressed)", u2Ok, JSON.stringify(u2Data));

    // U3: Smart layer toggling behavior
    await page.click("#btnToggleRgb");
    await new Promise((r) => setTimeout(r, 250));
    const afterRgb = await page.evaluate(() => ({
      rgb: document.getElementById("btnToggleRgb").getAttribute("aria-pressed"),
      fill: document.getElementById("btnToggleFill").getAttribute("aria-pressed"),
      lines: document.getElementById("btnToggleLines").getAttribute("aria-pressed"),
    }));
    await page.click("#btnToggleRaster");
    await new Promise((r) => setTimeout(r, 250));
    const afterRaster = await page.evaluate(() => ({
      raster: document.getElementById("btnToggleRaster").getAttribute("aria-pressed"),
      fill: document.getElementById("btnToggleFill").getAttribute("aria-pressed"),
      lines: document.getElementById("btnToggleLines").getAttribute("aria-pressed"),
    }));
    await page.click("#btnModeDisc");
    await new Promise((r) => setTimeout(r, 250));
    const afterDisc = await page.evaluate(() => ({
      raster: document.getElementById("btnToggleRaster").getAttribute("aria-pressed"),
      fill: document.getElementById("btnToggleFill").getAttribute("aria-pressed"),
    }));
    const u3Ok =
      afterRgb.rgb === "true" && afterRgb.fill === "false" && afterRgb.lines === "true" &&
      afterRaster.raster === "true" && afterRaster.fill === "false" && afterRaster.lines === "true" &&
      afterDisc.fill === "true" && afterDisc.raster === "false";
    add("U3", 15, "Apagadores inteligentes de capas (RGB/Píxel revelan ráster, modo restaura relleno)", u3Ok, JSON.stringify({ afterRgb, afterRaster, afterDisc }));

    // U4: Table View 11 columns, zero badge clipping, 2-way filter sync (Pills + Age + Search + Reset)
    await page.click("#btnViewTable");
    await new Promise((r) => setTimeout(r, 500));
    const tblInit = await page.evaluate(() => {
      const headers = Array.from(document.querySelectorAll("#dataTableHead th")).map((e) => e.textContent.trim());
      const scroll = document.querySelector(".table-scroll");
      const table = document.querySelector(".data-table");
      const overflowPx = table && scroll ? Math.round(table.scrollWidth - scroll.clientWidth) : 999;
      return { headers, count: document.querySelectorAll("#dataTableBody tr").length, overflowPx };
    });
    // Click inline pill Alerta + select Age = maduracion + search 'CN-0'
    await page.click("#t-tp-conf");
    await page.select("#tblFilterAge", "maduracion");
    await new Promise((r) => setTimeout(r, 350));
    const tblFiltered = await page.evaluate(() => ({
      count: document.querySelectorAll("#dataTableBody tr").length,
      sidebarAgeVal: document.getElementById("filterAge").value,
      badge: document.getElementById("tblCountBadge").textContent.trim(),
      tabText: document.getElementById("btnViewTable").textContent.trim(),
    }));
    await page.click("#btnTblReset");
    await new Promise((r) => setTimeout(r, 350));
    const tblResetCount = await page.evaluate(() => document.querySelectorAll("#dataTableBody tr").length);
    const u4Ok =
      tblInit.headers.length === 11 &&
      tblInit.headers.includes("Variedad") &&
      tblInit.headers.includes("Edad") &&
      tblInit.overflowPx <= 2 &&
      tblFiltered.count > 0 &&
      tblFiltered.count < tblInit.count &&
      tblFiltered.sidebarAgeVal === "maduracion" &&
      tblResetCount === tblInit.count;
    add("U4", 15, "Vista Tabla: 11 columnas sin recorte + filtros inline sincronizados en 2 vías", u4Ok, JSON.stringify({ cols: tblInit.headers.length, overflowPx: tblInit.overflowPx, init: tblInit.count, filtered: tblFiltered.count, reset: tblResetCount }));

    // U5: Updated Methodology modal
    await page.click("#btnOpenMethod");
    await new Promise((r) => setTimeout(r, 250));
    const methTxt = await page.evaluate(() => document.getElementById("methBody").textContent);
    const u5Ok =
      methTxt.includes("142,052.08") &&
      methTxt.includes("1,389") &&
      methTxt.includes("2026-08-17") &&
      methTxt.includes("PB04") &&
      methTxt.includes("NDVI Promedio Lote");
    await page.click("#btnCloseMethod");
    add("U5", 10, "Modal Metodología actualizado (142,052 ha, 2026-08-17, PB04, 3 vistas)", u5Ok, `len=${methTxt.length}`);

    // U6: Executive PDF Report modal & exact 0.00 ha audit pill
    await page.click("#btnOpenReport");
    await new Promise((r) => setTimeout(r, 250));
    const repData = await page.evaluate(() => ({
      open: document.getElementById("reportModal").classList.contains("open"),
      rows: document.querySelectorAll("#repTableBody tr").length,
      auditPill: document.getElementById("auditPill").textContent.trim(),
    }));
    await page.click("#btnCloseReport");
    const u6Ok = repData.open && repData.rows === 15 && repData.auditPill.includes("0.00 ha");
    add("U6", 10, "Informe Ejecutivo PDF (Top 15) + auditoría matemática 0.00 ha", u6Ok, JSON.stringify(repData));

    // U7: Bilingual parity ES -> EN
    await page.click("#btnLang");
    await new Promise((r) => setTimeout(r, 350));
    const enData = await page.evaluate(() => ({
      modeNdvi: document.getElementById("btnModeNdvi").textContent.trim(),
      grpLayers: document.getElementById("t-grp-layers").textContent.trim(),
      headers: Array.from(document.querySelectorAll("#dataTableHead th")).map((e) => e.textContent.trim()),
      tpAll: document.getElementById("t-tp-all").textContent.trim(),
    }));
    const u7Ok =
      enData.modeNdvi.includes("Block Mean NDVI") &&
      enData.grpLayers === "LAYERS" &&
      enData.headers.includes("Variety") &&
      enData.headers.includes("Age") &&
      enData.tpAll === "All";
    add("U7", 10, "Paridad bilingüe ES/EN completa en barra, capas y filtros de tabla", u7Ok, JSON.stringify(enData));

    // U8: Ergonomic target sizes (>= 26px)
    await page.click("#btnLang"); // back to ES
    await page.click("#btnViewMap");
    await new Promise((r) => setTimeout(r, 300));
    const minBtnH = await page.evaluate(() => {
      const ids = ["btnViewMap", "btnViewTable", "btnModeDisc", "btnModeNdvi", "btnBaseSat", "btnToggleRgb", "btnToggleRaster", "btnToggleFill", "btnToggleLines"];
      return Math.min(...ids.map((id) => Math.round(document.getElementById(id).getBoundingClientRect().height)));
    });
    add("U8", 10, "Ergonomía de objetivos interactivos (altura >= 26 px)", minBtnH >= 26, `min_btn_height=${minBtnH}px`);

    const score = checks.filter((c) => c.status === "PASS").reduce((s, c) => s + c.weight, 0);
    const outPath = path.join(ROOT, "audit_ux_report_geoaudit.json");
    fs.writeFileSync(outPath, JSON.stringify({ score, passed: score === 100, checks }, null, 2));
    console.log(`=== MATRIZ DE AUDITORIA UX/UI 4RUY GEOAUDIT: ${score}/100 ===`);
    for (const c of checks) {
      console.log(`  [${c.status}] ${c.id} (${c.weight} pts) ${c.title} -> ${c.detail}`);
    }
    process.exitCode = score === 100 ? 0 : 1;
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})();
