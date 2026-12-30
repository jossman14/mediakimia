// Pemeriksa questions.json: struktur, persamaan setara, dan bilangan oksidasi.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const soal = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "questions.json"), "utf8"));
const ANGKA = "₀₁₂₃₄₅₆₇₈₉";
const polos = (s) => s.replace(/[₀-₉]/g, (c) => ANGKA.indexOf(c));
const muatanDari = (s) => {
  const m = s.match(/([²³⁴]?)([⁺⁻])$/);
  if (!m) return { rumus: s, muatan: 0 };
  const besar = m[1] ? "²³⁴".indexOf(m[1]) + 2 : 1;
  return { rumus: s.slice(0, m.index), muatan: m[2] === "⁺" ? besar : -besar };
};

// "Fe₂(SO₄)₃" -> { Fe: 2, S: 3, O: 12 }
function atom(rumus) {
  const tumpukan = [{}];
  const token = polos(rumus).match(/[A-Z][a-z]?|\(|\)|\d+/g) || [];
  assert.equal(token.join(""), polos(rumus), `rumus tidak terbaca: ${rumus}`);
  for (let i = 0; i < token.length; i++) {
    const t = token[i];
    const kali = /^\d+$/.test(token[i + 1] || "") ? Number(token[i + 1]) : 1;
    if (t === "(") { tumpukan.push({}); continue; }
    const bagian = t === ")" ? tumpukan.pop() : { [t]: 1 };
    const atas = tumpukan[tumpukan.length - 1];
    for (const [u, n] of Object.entries(bagian)) atas[u] = (atas[u] || 0) + n * kali;
    if (kali !== 1 || /^\d+$/.test(token[i + 1] || "")) i++;
  }
  return tumpukan[0];
}

function ruas(teks) {
  const total = {};
  for (const suku of teks.split(" + ")) {
    const [, koef, rumus] = suku.trim().match(/^(\d*)(.+)$/);
    for (const [u, n] of Object.entries(atom(rumus))) total[u] = (total[u] || 0) + n * Number(koef || 1);
  }
  return total;
}

// Aturan bilangan oksidasi tingkat SMA; hanya satu unsur yang boleh belum diketahui.
function biloks(rumusBermuatan, unsur) {
  const { rumus, muatan } = muatanDari(rumusBermuatan);
  const isi = atom(rumus);
  if (Object.keys(isi).length === 1) return muatan / isi[unsur];
  const tetap = { Li: 1, Na: 1, K: 1, Mg: 2, Ca: 2, Ba: 2, Al: 3, F: -1 };
  if (unsur !== "O") tetap.O = polos(rumus) === "H2O2" ? -1 : -2;
  if (unsur !== "H") tetap.H = 1;
  if (!isi.O) Object.assign(tetap, { Cl: -1, I: -1 });
  // Ion poliatom yang muncul bersama logam yang dicari.
  if (/NO3/.test(polos(rumus)) && unsur !== "N") tetap.N = 5;
  if (/SO4/.test(polos(rumus)) && unsur !== "S") tetap.S = 6;
  delete tetap[unsur];
  let sisa = muatan;
  for (const [u, n] of Object.entries(isi)) {
    if (u === unsur) continue;
    assert.ok(u in tetap, `biloks ${u} tidak diketahui dalam ${rumus}`);
    sisa -= tetap[u] * n;
  }
  return sisa / isi[unsur];
}

test("bank soal cukup dan strukturnya benar", () => {
  assert.ok(soal.length >= 20, "minimal dua kali jumlah soal per sesi");
  const teks = soal.map((s) => s.question.trim().toLowerCase());
  assert.equal(new Set(teks).size, teks.length, "ada soal ganda");
  for (const s of soal) {
    const pilihan = [1, 2, 3, 4, 5].map((n) => s["choice" + n]);
    assert.ok(pilihan.every((p) => typeof p === "string" && p.trim()), s.question);
    assert.equal(new Set(pilihan.map((p) => p.trim().toLowerCase())).size, 5, `pilihan ganda: ${s.question}`);
    assert.ok(Number.isInteger(s.answer) && s.answer >= 1 && s.answer <= 5, s.question);
    assert.ok(s.explanation && s.explanation.length > 15, `tanpa pembahasan: ${s.question}`);
    assert.ok(["redoks", "biloks", "tata-nama"].includes(s.topic), s.question);
  }
});

test("semua persamaan reaksi setara", () => {
  for (const s of soal) {
    for (const r of s.reaksi || []) {
      const [kiri, kanan] = r.split(" → ");
      assert.deepEqual(ruas(kiri), ruas(kanan), `tidak setara: ${r}`);
    }
  }
});

test("bilangan oksidasi di pembahasan benar", () => {
  for (const s of soal) {
    for (const [rumus, unsur, nilai] of s.biloks || []) {
      assert.equal(biloks(rumus, unsur), nilai, `${unsur} dalam ${rumus}`);
    }
  }
});

test("pemeriksa menolak persamaan yang keliru", () => {
  assert.notDeepEqual(ruas("I₂ + Br₂ + H₂O"), ruas("HIO₃ + HBr"));
  assert.equal(biloks("K₂Cr₂O₇", "Cr"), 6);
  assert.notEqual(biloks("K₂CrO₇", "Cr"), 6);
});
