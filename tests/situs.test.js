// Uji di browser: semua halaman (galat, tata letak, axe) dan alur kuis.
// Permintaan ke pihak ketiga diblokir. CHROMIUM=/path untuk memakai browser yang sudah ada.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");

const akar = path.join(__dirname, "..");
const axeSumber = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const soal = JSON.parse(fs.readFileSync(path.join(akar, "questions.json"), "utf8"));
const JENIS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".xml": "application/xml" };

// Berkas di luar sparse checkout diambil dari git, khusus untuk tes lokal.
function isiBerkas(nama) {
  const penuh = path.join(akar, nama);
  if (!penuh.startsWith(akar + path.sep)) return null;
  if (fs.existsSync(penuh) && fs.statSync(penuh).isFile()) return fs.readFileSync(penuh);
  try { return execFileSync("git", ["show", `HEAD:${nama}`], { cwd: akar, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
}

let server, browser, asal;

test.before(async () => {
  server = http.createServer((req, res) => {
    const nama = decodeURIComponent(new URL(req.url, "http://x").pathname).slice(1) || "index.html";
    const isi = isiBerkas(nama);
    res.writeHead(isi ? 200 : 404, { "content-type": JENIS[path.extname(nama)] || "application/octet-stream" });
    res.end(isi || "tidak ada");
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  asal = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
});

test.after(async () => {
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
});

async function buka(nama, opsi = {}) {
  const context = await browser.newContext({ viewport: { width: 360, height: 800 }, ...opsi });
  await context.route((url) => !url.href.startsWith(asal), (r) => r.fulfill({ status: 200, contentType: "text/html", body: "" }));
  const page = await context.newPage();
  const galat = [];
  page.on("pageerror", (e) => galat.push(e.message));
  page.on("console", (m) => m.type() === "error" && galat.push(m.text()));
  page.on("response", (r) => r.url().startsWith(asal) && r.status() >= 400 && galat.push(`${r.status()} ${r.url()}`));
  if (nama) await page.goto(asal + nama);
  return { page, context, galat };
}

const lebarLebih = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function axe(page) {
  await page.evaluate(axeSumber);
  const { violations } = await page.evaluate(() =>
    window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }));
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`);
}

const semua = fs.readdirSync(akar).filter((f) => f.endsWith(".html"));
const KONVERSI = /^(bahan_ajar\d|bahanredoks|bahanAjarRedoks|pdf\d)\.html$/;

test("halaman situs: tanpa galat, tanpa gulir mendatar, lolos axe (terang dan gelap)", async (t) => {
  for (const nama of semua.filter((f) => !KONVERSI.test(f))) {
    await t.test(nama, async () => {
      for (const colorScheme of ["light", "dark"]) {
        // bypassCSP hanya agar axe bisa disuntikkan; CSP diuji terpisah di bawah.
        const { page, context, galat } = await buka(nama, { colorScheme, bypassCSP: true });
        await page.waitForLoadState("load");
        for (const width of [360, 768, 1280]) {
          await page.setViewportSize({ width, height: 800 });
          assert.ok((await lebarLebih(page)) <= 0, `gulir mendatar pada ${width}px`);
        }
        assert.deepEqual(await axe(page), [], colorScheme);
        assert.deepEqual(galat, []);
        await context.close();
      }
    });
  }
});

test("halaman situs tidak melanggar CSP sendiri", async () => {
  for (const nama of semua.filter((f) => !KONVERSI.test(f))) {
    const { page, context, galat } = await buka(nama);
    await page.waitForLoadState("load");
    assert.deepEqual(galat, [], nama);
    await context.close();
  }
});

test("lembar konversi PDF tampil utuh di ponsel", async (t) => {
  for (const nama of semua.filter((f) => KONVERSI.test(f) && f !== "bahanAjarRedoks.html")) {
    await t.test(nama, async () => {
      const { page, context, galat } = await buka(nama);
      await page.waitForLoadState("load");
      assert.ok((await lebarLebih(page)) <= 0, "gulir mendatar");
      // pdf4 (pdf2htmlEX) menggulir di dalam wadahnya sendiri, jadi ukur lembarnya.
      const terlebar = await page.evaluate(() =>
        Math.max(0, ...[...document.querySelectorAll(".pf, svg#qoppa_document")].map((e) => e.getBoundingClientRect().right)));
      assert.ok(terlebar <= 361, `lembar melewati layar: ${terlebar}px`);
      assert.deepEqual(galat, []);
      await context.close();
    });
  }
});

test("ralat di ponsel: kolom koreksi tidak tersembunyi", async () => {
  const { page, context } = await buka("ralat.html");
  const tersembunyi = await page.evaluate(() =>
    [...document.querySelectorAll("table.ralat td")].filter((td) => td.getBoundingClientRect().right > innerWidth).length);
  assert.equal(tersembunyi, 0);
  await context.close();
});

test("tombol materi membuka flipbook lokal yang termuat", async () => {
  for (const nama of ["bahanAjar.html", "bahanAjar1.html", "lks.html", "lkstata1.html", "lksredoks2.html", "lks1.html", "lkspraktikum2.html"]) {
    const { page, context } = await buka(nama);
    const tujuan = await page.locator("main .tombol").first().getAttribute("href");
    const res = await page.request.get(asal + tujuan);
    assert.equal(res.status(), 200, `${nama} -> ${tujuan}`);
    assert.match(await res.text(), /Flip PDF|mobile\/javascript/i, tujuan);
    await context.close();
  }
});

const jawabanDi = async (page) => {
  const teks = await page.locator("#soal").textContent();
  return soal.find((s) => s.question === teks).answer;
};

test("kuis: skor, satu jawaban per soal, muat ulang, dan akhir kuis", async () => {
  const { page, context, galat } = await buka("game.html");
  const muncul = new Set();
  for (let i = 0; i < 10; i++) {
    await page.locator("#kuis").waitFor();
    assert.equal(await page.locator("#nomor").textContent(), `Soal ${i + 1} dari 10`);
    muncul.add(await page.locator("#soal").textContent());
    const benar = await jawabanDi(page);
    const salah = benar === 1 ? 2 : 1;
    // Soal genap dijawab benar, ganjil salah lalu dicoba dibetulkan.
    await page.locator(`button[data-number="${i % 2 ? salah : benar}"]`).click();
    await page.locator(`button[data-number="${benar}"]`).click({ force: true });
    const skor = String((Math.floor(i / 2) + 1) * 10);
    assert.equal(await page.locator("#skor").textContent(), skor);
    assert.match(await page.locator("#umpan").textContent(), i % 2 ? /^Belum tepat/ : /^Benar/);
    if (i === 2) {
      const sebelum = await page.locator("#pilihan").textContent();
      await page.reload();
      await page.locator("#kuis").waitFor();
      assert.equal(await page.locator("#pilihan").textContent(), sebelum, "muat ulang harus melanjutkan");
      assert.equal(await page.locator("#skor").textContent(), skor);
      await page.locator(`button[data-number="${salah}"]`).click({ force: true });
      assert.equal(await page.locator("#skor").textContent(), skor);
    }
    await page.locator("#lanjut").click();
  }
  assert.equal(muncul.size, 10, "soal tidak boleh berulang dalam satu sesi");
  await page.waitForURL("**/end.html");
  assert.equal(await page.locator("#finalScore").textContent(), "50");
  assert.ok(await page.locator("#saveScoreBtn").isDisabled());
  await page.locator("#username").fill("   ");
  assert.ok(await page.locator("#saveScoreBtn").isDisabled());
  await page.locator("#username").fill("Sari");
  await page.locator("#username").press("Enter");
  await page.waitForURL("**/highscores.html");
  assert.deepEqual(await page.locator("#highScoresList li").allTextContents(), ["Sari - 50"]);
  await page.goto(asal + "end.html");
  assert.ok(await page.locator("#kosong").isVisible(), "skor yang sama tidak bisa disimpan dua kali");
  assert.deepEqual(galat, []);
  await context.close();
});

test("kuis: pilihan diacak antar sesi", async () => {
  const urutan = new Set();
  for (let i = 0; i < 4; i++) {
    const { page, context } = await buka("game.html");
    await page.locator("#kuis").waitFor();
    urutan.add((await page.locator("#soal").textContent()) + (await page.locator("#pilihan").textContent()));
    await context.close();
  }
  assert.ok(urutan.size > 1);
});

test("kuis: pesan galat dan coba lagi bila soal gagal dimuat", async () => {
  const { page, context } = await buka(null);
  await page.route("**/questions.json", (r) => r.fulfill({ status: 500, body: "x" }), { times: 1 });
  await page.goto(asal + "game.html");
  await page.locator("#gagal").waitFor();
  assert.ok(await page.locator("#kuis").isHidden());
  await page.locator("#ulang").click();
  await page.locator("#kuis").waitFor();
  await context.close();
});

test("papan skor: nama dari localStorage tidak dieksekusi (XSS)", async () => {
  const { page, context } = await buka("highscores.html", { bypassCSP: true });
  const jahat = '<img src=x onerror="window.kena=1">';
  await page.evaluate((n) => localStorage.setItem("highScores", JSON.stringify([{ name: n, score: 90 }])), jahat);
  await page.reload();
  assert.equal(await page.locator("#highScoresList img").count(), 0);
  assert.equal(await page.locator("#highScoresList li").textContent(), `${jahat} - 90`);
  assert.equal(await page.evaluate(() => window.kena), undefined);
  await context.close();
});

test("papan skor: data rusak tidak membuat halaman macet", async () => {
  const { page, context, galat } = await buka("highscores.html");
  for (const rusak of ["{bukan json", '{"a":1}', "[null]"]) {
    await page.evaluate((r) => localStorage.setItem("highScores", r), rusak);
    await page.reload();
    assert.ok(await page.locator("#kosong").isVisible(), rusak);
  }
  assert.deepEqual(galat, []);
  await context.close();
});

test("navigasi bisa dipakai dengan keyboard", async () => {
  const { page, context } = await buka("index.html");
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Lewati ke isi");
  await page.keyboard.press("Enter");
  assert.ok(page.url().endsWith("#isi"));
  await context.close();
});
