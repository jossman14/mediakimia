(() => {
  const el = (id) => document.getElementById(id);
  const baca = (kunci) => { try { return localStorage.getItem(kunci); } catch { return null; } };

  const mentah = baca("mostRecentScore");
  const skor = Number(mentah);
  if (mentah === null || !Number.isFinite(skor)) {
    el("kosong").hidden = false;
    return;
  }
  el("hasil").hidden = false;
  el("finalScore").textContent = skor;

  const nama = el("username");
  const tombol = el("saveScoreBtn");
  const periksa = () => { tombol.disabled = !nama.value.trim(); };
  nama.addEventListener("input", periksa);
  periksa();

  el("simpan").addEventListener("submit", (e) => {
    e.preventDefault();
    const bersih = nama.value.trim().slice(0, 20);
    if (!bersih) return;
    let daftar = [];
    try { daftar = JSON.parse(baca("highScores")) || []; } catch { /* data rusak: mulai dari kosong */ }
    if (!Array.isArray(daftar)) daftar = [];
    daftar = [...daftar, { score: Math.floor(skor), name: bersih }]
      .filter((d) => d && Number.isFinite(d.score))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    try {
      localStorage.setItem("highScores", JSON.stringify(daftar));
      localStorage.removeItem("mostRecentScore"); // satu skor hanya bisa disimpan sekali
    } catch {
      el("pesan").textContent = "Skor tidak bisa disimpan: penyimpanan browser diblokir.";
      return;
    }
    window.location.assign("highscores.html");
  });
})();
