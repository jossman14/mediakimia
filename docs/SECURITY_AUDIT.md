# Ringkasan audit keamanan

Tanggal: 30 Desember 2026. Cakupan: berkas di cabang `improve/audit-2026-12`. Situs statis tanpa server, akun, atau basis data.

## Metode

- gitleaks (`--redact`) pada 55 commit: tidak ada rahasia ditemukan.
- osv-scanner pada `package-lock.json` (3 paket, hanya untuk tes): tidak ada kerentanan diketahui.
- semgrep (`p/javascript`, `p/secrets`, `p/github-actions`, `p/security-audit`) pada skrip, halaman, tes, dan alur CI: tidak ada temuan.
- Tinjauan manual: aliran `localStorage` ke DOM, pengalihan, iframe, skrip pihak ketiga, dan data pribadi di berkas.

## Temuan

| Tingkat | Temuan | Status | Tes regresi |
|---|---|---|---|
| Sedang | XSS tersimpan: `highscores.js` menulis nama dari `localStorage` lewat `innerHTML`. Berlaku di perangkat bersama (lab komputer). | Diperbaiki (`textContent`). | `papan skor: nama dari localStorage tidak dieksekusi (XSS)` |
| Rendah | Data skor rusak di `localStorage` membuat papan skor berhenti dengan galat. | Diperbaiki. | `papan skor: data rusak tidak membuat halaman macet` |
| Rendah | Pustaka lama (jQuery 1.12.1 dan 3.3.1 slim, Bootstrap, plugin templat) dimuat di halaman situs. | Dihapus; halaman situs tidak lagi memakai pustaka pihak ketiga (flipbook lihat risiko sisa). | `semua tautan lokal menunjuk berkas yang ada` |
| Rendah | Halaman tanpa CSP; iframe Google tanpa `sandbox`. | CSP ditambahkan ke halaman situs; iframe disandbox. | `halaman situs tidak melanggar CSP sendiri` |

Sebelum: 0 Kritis, 0 Tinggi, 1 Sedang, 3 Rendah. Sesudah: tidak ada temuan terbuka dari daftar di atas. Risiko sisa dicatat di bawah.

## Risiko sisa

- Flipbook (tujuh folder dan `bahanAjarRedoks.html`) adalah ekspor Flip PDF Professional. Isinya jQuery 1.9.1 dan skrip vendor yang diobfuskasi serta membaca parameter URL. Tidak diaudit baris per baris dan tidak diubah. Penggantinya: ekspor ulang dengan alat yang dirawat, atau sajikan sebagai PDF.
- Lembar hasil konversi PDF (`bahan_ajar*.html`, `bahanredoks.html`, `pdf*.html`) tidak diberi CSP. Isinya statis dan tidak membaca masukan pengguna.
- CSP dipasang lewat `<meta>`, sehingga `frame-ancestors` tidak berlaku. Header HTTP hanya bisa diatur di sisi hosting.
- Skor kuis tersimpan di browser dan bisa diubah pengguna. Jangan dipakai sebagai nilai.
- Hak pakai dan data pribadi pada berkas materi lama perlu ditinjau pemilik. Rinciannya disampaikan langsung.
