const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const APP_DIR = path.resolve("apps", "geoaudit");
const ARTIFACTS_DIR =
  "C:\\Users\\prist\\.gemini\\antigravity\\brain\\f24ee95c-3c8a-44fc-aae6-43f3d74a041f";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

(async () => {
  const srv = http.createServer((req, res) => {
    const cleanUrl = (req.url || "/").split("?")[0];
    const rel = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
    const fpath = path.join(APP_DIR, rel);
    if (!fs.existsSync(fpath) || fs.statSync(fpath).isDirectory()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(fpath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(fpath).pipe(res);
  });

  await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
  const port = srv.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1360, height: 860, deviceScaleFactor: 1 });

    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto(baseUrl, { waitUntil: "networkidle2", timeout: 45000 });
    await page.waitForFunction(
      () => {
        const el = document.getElementById("kpiTotalLots");
        return el && el.textContent && el.textContent.trim() !== "—";
      },
      { timeout: 20000 }
    );
    await new Promise((r) => setTimeout(r, 1500));

    // 1. Discrepancy Mode Desktop Screenshot
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "geoaudit_desktop_discrepancy.png") });

    const statsDisc = await page.evaluate(() => ({
      totalHa: document.getElementById("kpiTotalHa").textContent,
      totalLots: document.getElementById("kpiTotalLots").textContent,
      auditPill: document.getElementById("auditPill").textContent,
      overflowDesktop: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));

    // 2. Toggle to Rainbow NDVI Mode & Screenshot
    await page.click("#btnModeNdvi");
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "geoaudit_desktop_ndvi.png") });

    // Return to Discrepancy Mode & test filter + Executive Report Modal
    await page.click("#btnModeDisc");
    await new Promise((r) => setTimeout(r, 500));
    await page.click("#btnOpenReport");
    await new Promise((r) => setTimeout(r, 400));
    const reportRows = await page.evaluate(() => ({
      modalOpen: document.getElementById("reportModal").classList.contains("open"),
      rowCount: document.querySelectorAll("#repTableBody tr").length,
    }));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "geoaudit_report_modal.png") });
    await page.click("#btnCloseReport");

    // 3. Test EN Language Toggle
    await page.click("#btnLang");
    await new Promise((r) => setTimeout(r, 300));
    const enTitle = await page.evaluate(() => document.getElementById("t-app-title").textContent);

    // 4. Test Mobile 390x844
    await page.click("#btnLang"); // back to ES
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await new Promise((r) => setTimeout(r, 700));
    const mobileStats = await page.evaluate(() => ({
      overflowMobile: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "geoaudit_mobile_es.png") });

    const out = {
      consoleErrors,
      pageErrors,
      statsDisc,
      reportRows,
      enTitle,
      mobileStats,
    };
    fs.writeFileSync(path.join(APP_DIR, "live_verify_geoaudit.json"), JSON.stringify(out, null, 2), "utf-8");
    console.log("[LIVE AUDIT]:", JSON.stringify(out));
  } finally {
    await browser.close();
    srv.close();
  }
})();
