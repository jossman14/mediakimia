// Tautan dan aset lokal. Memakai `git ls-files` supaya jalan juga di sparse checkout.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const akar = path.join(__dirname, "..");
const berkas = new Set(
  execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: akar, maxBuffer: 1 << 24 })
    .toString().split("\n").filter(Boolean),
);
const halaman = fs.readdirSync(akar).filter((f) => f.endsWith(".html")).sort();
const baca = (f) => fs.readFileSync(path.join(akar, f), "utf8");
// Lembar hasil konversi PDF dan ekspor flipbook bukan halaman buatan tangan.
const KONVERSI = /^(bahan_ajar\d|bahanredoks|bahanAjarRedoks|pdf\d)\.html$/;
const cangkang = halaman.filter((f) => !KONVERSI.test(f));

const tautan = (isi) =>
  [...isi.replace(/data:[^"')]+/g, "").matchAll(/(?<=[\s<])(?:href|src|xlink:href)="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));

test("semua tautan lokal menunjuk berkas yang ada", () => {
  const rusak = [];
  for (const f of halaman.filter((f) => f !== "bahanAjarRedoks.html")) {
    for (const t of tautan(baca(f))) {
      if (/^(https?:|mailto:|#|data:)/.test(t) || t === "") continue;
      if (f === "pdf4.html" && t.startsWith("#")) continue;
      const [jalur, jangkar] = t.split("#");
      const nama = decodeURIComponent(jalur.split("?")[0]);
      if (!berkas.has(nama)) rusak.push(`${f} -> ${t}`);
      else if (jangkar && nama.endsWith(".html") && !baca(nama).includes(`id="${jangkar}"`)) rusak.push(`${f} -> ${t} (jangkar)`);
    }
  }
  assert.deepEqual(rusak, []);
});

test("tidak ada tautan mati yang sudah diketahui", () => {
  for (const f of cangkang) {
    for (const t of tautan(baca(f))) {
      assert.doesNotMatch(t, /pdf\.ac|pdffiller|^hhttp|bahan _ajar/, `${f}: ${t}`);
    }
  }
});

test("tidak ada sisa isian templat", () => {
  for (const f of cangkang) {
    assert.doesNotMatch(baca(f), /isi konten gan|Lorem ipsum|08123456789|Cinque Terre/i, f);
  }
});

test("navigasi sama di semua halaman", () => {
  const nav = (f) => baca(f).match(/<header class="kop">[\s\S]*?<\/header>/)?.[0].replace(/ aria-current="\w+"/g, "");
  const acuan = nav("index.html");
  assert.ok(acuan);
  for (const f of cangkang) assert.equal(nav(f), acuan, f);
});

test("setiap halaman punya bahasa, viewport, dan judul", () => {
  for (const f of halaman.filter((f) => f !== "bahanAjarRedoks.html")) {
    const isi = baca(f);
    assert.match(isi, /<html[^>]*\slang="id"/, f);
    assert.match(isi, /name="viewport"/, f);
    assert.match(isi, /<title>[^<]+<\/title>/, f);
  }
});

test("URL lama tetap ada", () => {
  const lama = ["index", "bahanAjar", "bahanAjar1", "bahanAjarRedoks", "bahan_ajar2", "bahan_ajar3", "bahanredoks",
    "end", "game", "highscores", "lks", "lks1", "lksredoks2", "lkspraktikum1", "lkspraktikum2", "lkstata1",
    "pdf2", "pdf3", "pdf4", "pengayaan", "posttest", "powerpoint", "pretest", "quiz", "rpp", "silabus",
    "tutorial", "video"];
  for (const n of lama) assert.ok(berkas.has(`${n}.html`), n);
});
