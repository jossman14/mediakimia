# ChemCool: media pembelajaran kimia

Situs statis untuk siswa SMA tentang reaksi redoks dan tata nama senyawa. HTML, satu berkas CSS, dan JavaScript biasa. Tidak ada langkah build dan tidak ada server aplikasi.

Sebelum dipakai di kelas, baca `ralat.html`: daftar salah tulis kimia di materi asli.

## Menjalankan

Kuis memuat `questions.json` lewat `fetch`, jadi sajikan lewat server web, bukan dibuka sebagai berkas:

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000/`.

## Isi

| Bagian | Berkas |
|---|---|
| Beranda | `index.html` |
| Halaman materi dan LKPD | `bahanAjar*.html`, `lks*.html`, `powerpoint.html`, `video.html`, `pengayaan.html` |
| Lembar hasil konversi PDF | `bahan_ajar*.html`, `bahanredoks.html`, `pdf*.html`, gambarnya di `img/pdf/` |
| Flipbook (ekspor Flip PDF Professional, jangan disunting tangan) | `bahanAjarRedoks/`, `bahanAjarTata/`, `LKPDRedoks/`, `LKPDTata/`, `LKDPRedoksII/`, `PraktikumRedoks/`, `TataNamaSenyawaII/` |
| Kuis | `quiz.html`, `game.html` + `game.js`, `end.html` + `end.js`, `highscores.html` + `highscores.js`, `questions.json` |
| Ralat | `ralat.html` |
| Gaya | `css/site.css` |

## Mengubah soal kuis

Tiap butir `questions.json` berisi `topic`, `question`, `choice1` sampai `choice5`, `answer` (1 sampai 5), dan `explanation`. Tambahkan `reaksi` (persamaan yang harus setara) dan `biloks` (`[rumus, unsur, bilangan oksidasi]`) supaya tes bisa memeriksa hitungannya. Satu sesi mengambil 10 soal acak.

## Tes

Butuh Node 20 atau lebih baru.

```bash
npm ci
npx playwright install chromium   # atau CHROMIUM=/path/ke/browser
npm test
```

- `tests/soal.test.js`: struktur soal, kesetaraan reaksi, bilangan oksidasi.
- `tests/tautan.test.js`: tautan dan berkas lokal, URL lama.
- `tests/situs.test.js`: semua halaman di browser (galat, tata letak, axe, CSP) dan alur kuis. Layanan pihak ketiga diblokir, jadi Google Slides dan Forms tidak ikut diuji.

CI (`.github/workflows/ci.yml`) menjalankan tes yang sama dan tidak melakukan deploy.

## Yang belum berfungsi

- Formulir pretest dan posttest (Google Forms) menjawab 404. Pemilik perlu membuat ulang atau memulihkannya.
- LKPD Praktikum I: tautan lamanya ke pdfFiller sudah kedaluwarsa dan tidak ada salinan lokal.
- Tiga dari empat video YouTube yang dulu dipakai sudah privat atau dihapus.
- Video di dalam flipbook belum punya takarir (WCAG 1.2.2).
- RPP dan silabus belum dipublikasikan.

## Riset dan keamanan

- [docs/RESEARCH.md](docs/RESEARCH.md)
- [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md)

## Kredit

Pengembang materi: Brigitta Elga Kusuma Dewi, Universitas Negeri Semarang. Desain awal situs memakai templat [Colorlib](https://colorlib.com); atribusinya dipertahankan di kaki halaman. Alur kuis berasal dari [tutorial James Q Quick](https://github.com/jamesqquick/Build-A-Quiz-App-With-HTML-CSS-and-JavaScript) (MIT). Repositori ini sendiri belum mencantumkan lisensi.
