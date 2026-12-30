// Kuis: 10 soal acak dari questions.json. Kemajuan disimpan di sessionStorage
// supaya muat ulang tidak mengulang kuis atau membuka kesempatan menjawab lagi.
(() => {
  const BONUS = 10;
  const JUMLAH = 10;
  const KUNCI = "kuisBerjalan";
  const HURUF = "ABCDE";
  const el = (id) => document.getElementById(id);

  let soal = [];
  let keadaan = null;

  const acak = (daftar) => {
    const hasil = [...daftar];
    for (let i = hasil.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
    }
    return hasil;
  };

  const simpan = () => {
    try { sessionStorage.setItem(KUNCI, JSON.stringify(keadaan)); } catch { /* mode privat: lanjut tanpa simpan */ }
  };

  // Keadaan tersimpan hanya dipakai bila masih cocok dengan bank soal.
  const muatKeadaan = () => {
    try {
      const k = JSON.parse(sessionStorage.getItem(KUNCI));
      const cocok = k && Array.isArray(k.urutan) && k.urutan.length > 0 &&
        k.urutan.every((u) => soal[u.id] && soal[u.id].question === u.teks && u.opsi.length === 5) &&
        k.urutan[k.nomor];
      return cocok ? k : null;
    } catch { return null; }
  };

  const baru = () => ({
    nomor: 0,
    skor: 0,
    dipilih: null,
    urutan: acak(soal.map((_, i) => i)).slice(0, JUMLAH)
      .map((id) => ({ id, teks: soal[id].question, opsi: acak([1, 2, 3, 4, 5]) })),
  });

  const tampil = () => {
    const { id, opsi } = keadaan.urutan[keadaan.nomor];
    const s = soal[id];
    el("nomor").textContent = `Soal ${keadaan.nomor + 1} dari ${keadaan.urutan.length}`;
    el("kemajuan").max = keadaan.urutan.length;
    el("kemajuan").value = keadaan.nomor + 1;
    el("skor").textContent = keadaan.skor;
    el("soal").textContent = s.question;
    el("umpan").textContent = "";
    el("lanjut").hidden = true;
    el("pilihan").replaceChildren(...opsi.map((n, i) => {
      const li = document.createElement("li");
      const tombol = document.createElement("button");
      tombol.type = "button";
      tombol.dataset.number = n;
      const huruf = document.createElement("span");
      huruf.className = "huruf";
      huruf.textContent = HURUF[i];
      const teks = document.createElement("span");
      teks.textContent = s["choice" + n];
      tombol.append(huruf, teks);
      tombol.addEventListener("click", () => jawab(n));
      li.append(tombol);
      return li;
    }));
    if (keadaan.dipilih !== null) tandai();
  };

  const tandai = () => {
    const s = soal[keadaan.urutan[keadaan.nomor].id];
    for (const tombol of el("pilihan").querySelectorAll("button")) {
      const n = Number(tombol.dataset.number);
      tombol.setAttribute("aria-disabled", "true");
      if (n !== s.answer && n !== keadaan.dipilih) continue;
      tombol.classList.add(n === s.answer ? "benar" : "salah");
      const tanda = document.createElement("span");
      tanda.className = "tanda";
      tanda.textContent = n === s.answer ? "✓ benar" : "✗ salah";
      tombol.append(tanda);
    }
    const betul = keadaan.dipilih === s.answer;
    el("umpan").textContent = `${betul ? "Benar." : "Belum tepat."} ${s.explanation || ""}`;
    el("lanjut").textContent = keadaan.nomor + 1 < keadaan.urutan.length ? "Soal berikutnya" : "Lihat hasil";
    el("lanjut").hidden = false;
  };

  const jawab = (n) => {
    if (keadaan.dipilih !== null) return; // satu soal, satu jawaban
    keadaan.dipilih = n;
    if (n === soal[keadaan.urutan[keadaan.nomor].id].answer) keadaan.skor += BONUS;
    el("skor").textContent = keadaan.skor;
    simpan();
    tandai();
  };

  el("lanjut").addEventListener("click", () => {
    if (keadaan.dipilih === null) return;
    if (keadaan.nomor + 1 >= keadaan.urutan.length) {
      try {
        localStorage.setItem("mostRecentScore", keadaan.skor);
        sessionStorage.removeItem(KUNCI);
      } catch { /* penyimpanan diblokir: halaman hasil akan memberi tahu */ }
      window.location.assign("end.html");
      return;
    }
    keadaan.nomor += 1;
    keadaan.dipilih = null;
    simpan();
    tampil();
    el("soal").focus();
  });

  const mulai = async () => {
    el("gagal").hidden = true;
    el("memuat").hidden = false;
    try {
      const res = await fetch("questions.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      soal = await res.json();
      if (!Array.isArray(soal) || soal.length === 0) throw new Error("bank soal kosong");
      keadaan = muatKeadaan() || baru();
      simpan();
      tampil();
      el("kuis").hidden = false;
    } catch (err) {
      console.warn("questions.json gagal dimuat:", err);
      el("gagal").hidden = false;
    }
    el("memuat").hidden = true;
  };

  el("ulang").addEventListener("click", mulai);
  mulai();
})();
