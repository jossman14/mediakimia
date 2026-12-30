(() => {
  const el = (id) => document.getElementById(id);
  let daftar = [];
  try { daftar = JSON.parse(localStorage.getItem("highScores")) || []; } catch { /* data rusak dianggap kosong */ }
  if (!Array.isArray(daftar)) daftar = [];
  daftar = daftar.filter((d) => d && Number.isFinite(d.score)).slice(0, 5);

  el("kosong").hidden = daftar.length > 0;
  el("hapus").hidden = daftar.length === 0;
  // Nama diketik pengguna: selalu lewat textContent, jangan innerHTML.
  el("highScoresList").replaceChildren(...daftar.map((d) => {
    const li = document.createElement("li");
    li.textContent = `${d.name} - ${d.score}`;
    return li;
  }));

  el("hapus").addEventListener("click", () => {
    if (!window.confirm("Hapus semua skor di perangkat ini?")) return;
    localStorage.removeItem("highScores");
    window.location.reload();
  });
})();
