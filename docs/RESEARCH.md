# Riset repositori pembanding

Dicek 30 Desember 2026 lewat GitHub API: lisensi (SPDX) dari metadata repositori, temuan dari berkas yang disebut. "NOASSERTION" berarti GitHub tidak bisa mengenali lisensinya otomatis. Tidak ada kode yang disalin dari repositori mana pun.

| Repositori | Lisensi | Berkas dibaca dan temuan | Keputusan |
|---|---|---|---|
| https://github.com/jamesqquick/Build-A-Quiz-App-With-HTML-CSS-and-JavaScript | MIT | `10. Fetch Questions from Local JSON File/questions.json` dan `end.js`, `9. .../highscores.js`: kuis lama situs ini berasal dari tutorial ini, termasuk soal JavaScript contoh yang belum diganti, `mostRecentScore`, `highScores`, dan `innerHTML` pada daftar skor. | Alur dan kunci `localStorage` dipertahankan; soal diganti dan `innerHTML` dibuang. |
| https://github.com/MuzaPro/Organic-Chemistry-Quiz-JS | MIT | `scripts/check-questions.js`: bank soal diperiksa skrip (medan wajib, id ganda, berkas gambar dengan huruf besar/kecil persis). | Ide dipakai: `tests/soal.test.js`. |
| https://github.com/amerkarim996/Amer-Karim-Oxidation-Numbers | MIT | `lib.js` (`knownMap`): menangani pengecualian peroksida, OF2, dan hidrida logam; menolak rumus yang tidak cukup untuk menentukan biloks. | Ide dipakai: pemeriksa soal menghitung ulang biloks dengan pengecualian yang sama. |
| https://github.com/cepGH1/oxidationNumbers | tidak ada | `oxidationNumbers.js`: soal latihan biloks dibangun dengan `innerHTML`. | Tidak dipakai: tanpa lisensi. |
| https://github.com/Hiwen-STEM/OxidationNumberCalculator | MIT | `OxidationNumberCalculator/OxidationNumber.py`: bergantung pada `mendeleev`, peroksida harus diberi tahu pemanggil. | Tidak dipakai: Python, situs ini tanpa server. |
| https://github.com/phuyalgaurav/chemistry_quiz | tidak ada | `main.py`: kuis unsur baris perintah. | Tidak dipakai: beda materi dan tanpa lisensi. |
| https://github.com/blx/gnomenclature | tidak ada | `gnne.js`: latihan tata nama anorganik memakai server Express. | Tidak dipakai: butuh server. |
| https://github.com/Ali-Marandi/chembalance | MIT | `chembalance.py`: penyetaraan dengan matriks pecahan eksak termasuk muatan. | Ide saja: kesetaraan atom dan muatan diuji di `tests/soal.test.js`. |
| https://github.com/kongnet/chem | MIT | `chem_test.js`: daftar persamaan beserta hasil setaranya sebagai kasus uji. | Ide saja: soal reaksi menyimpan medan `reaksi` yang diuji. |
| https://github.com/Bowserinator/Periodic-Table-JSON | NOASSERTION (berkas LICENSE.md: CC BY-SA 3.0) | `PeriodicTableJSON.json`: data unsur lengkap. | Tidak dipakai: pemeriksa hanya butuh daftar kecil golongan logam. |
| https://github.com/mhchem/mhchemParser | NOASSERTION | `README.md`: mengubah `\ce{}` ke TeX untuk MathJax/KaTeX. | Tidak dipakai: subskrip Unicode cukup dan tanpa dependensi. |
| https://github.com/mhchem/MathJax-mhchem | Apache-2.0 | `README.md`: ekstensi MathJax untuk persamaan kimia. | Tidak dipakai: alasan sama. |
| https://github.com/KaTeX/KaTeX | MIT | `contrib/mhchem/`: mhchem untuk KaTeX. | Tidak dipakai: menambah skrip dan font untuk rumus pendek. |
| https://github.com/phetsims/balancing-chemical-equations | tidak terdeteksi | `doc/model.md`: persamaan setara bila koefisien adalah kelipatan bilangan bulat yang sama dari koefisien terkecil. | Ide saja. |
| https://github.com/openstax/osbooks-chemistry-bundle | NOASSERTION (LICENSE: CC BY-NC-SA 4.0) | `LICENSE` dan `collections/chemistry-2e.collection.xml`: buku rujukan terbuka. | Dipakai sebagai rujukan ralat (tautan), teks tidak disalin. |
| https://github.com/pdf2htmlEX/pdf2htmlEX | NOASSERTION (LICENSE: GPLv3+) | `LICENSE`: pembuat `pdf4.html`. | Ide saja. Keluaran lama dipertahankan, hanya diberi skala layar kecil. |
| https://github.com/mozilla/pdf.js | Apache-2.0 | `README.md`: penampil PDF berbasis HTML5. | Tidak dipakai: PDF sumber tidak ada di repositori. |
| https://github.com/erayakartuna/pdf-flipbook | MIT | `pdf-flip.js`: balik halaman dengan tombol panah. | Tidak dipakai: flipbook lama tidak diubah. |
| https://github.com/dearhive/dearflip-js-flipbook | NOASSERTION (README: CC BY-NC-ND 4.0) | `README.md`: versi gratis hanya non-komersial. | Tidak dipakai: lisensi membatasi. |
| https://github.com/untitaker/hyperlink | MIT | `README.md`: pemeriksa tautan situs statis, memetakan galat ke berkas sumber. | Ide saja: `tests/tautan.test.js` cukup dengan Node bawaan. |
| https://github.com/lycheeverse/lychee-action | Apache-2.0 | `action.yml`: `fail: true` secara bawaan, memeriksa tautan luar juga. | Tidak dipakai di CI: tautan luar pihak ketiga membuat CI tidak stabil. |
| https://github.com/dequelabs/axe-core | MPL-2.0 | `lib/rules/target-size.json`, `video-caption.json`: aturan WCAG 2.5.8 dan 1.2.2. | Dipakai sebagai devDependency di `tests/situs.test.js`. |
| https://github.com/abhinaba-ghosh/axe-playwright | MIT | `src/index.ts`: membaca `axe.min.js` lalu menjalankannya di halaman. | Ide dipakai tanpa paketnya. |
| https://github.com/pa11y/pa11y-ci | LGPL-3.0 | `README.md`: audit dari daftar URL atau sitemap. | Tidak dipakai: browser kedua hanya untuk hal yang sama. |
| https://github.com/GoogleChrome/lighthouse-ci | Apache-2.0 | `docs/configuration.md`: asersi anggaran kinerja. | Tidak dipakai: berat untuk situs tanpa build. |
| https://github.com/microsoft/playwright | Apache-2.0 | `docs/src/accessibility-testing-js.md`: pemindaian axe dengan tag WCAG. | Dipakai: pustaka `playwright` untuk tes. |
| https://github.com/w3c/aria-practices | NOASSERTION | `content/patterns/radio/` (daftar berkas): pola radio butuh pengelolaan fokus sendiri. | Ide saja: pilihan jawaban memakai `<button>` asli, bukan peran radio buatan. |
| https://github.com/alphagov/govuk-frontend | MIT | daftar `src/govuk/components/`: ada `skip-link`, `details`, `error-summary`, `warning-text`. | Ide saja: tautan lewati, `<details>` untuk formulir, kotak peringatan. |
| https://github.com/picocss/pico | MIT | `css/pico.css`: tema gelap lewat `:root:not([data-theme=dark])`. Repositori diarsipkan. | Tidak dipakai: diarsipkan; satu `site.css` kecil cukup. |
| https://github.com/andybrewer/mvp | MIT | `mvp.css`: variabel di `:root` dan satu blok `prefers-color-scheme: dark`. | Ide dipakai untuk susunan token warna. |
| https://github.com/h5bp/html5-boilerplate | MIT | `dist/index.html`: `lang`, viewport, dan meta Open Graph. | Sebagian dipakai: `lang` dan viewport. Meta OG menunggu gambarnya ada. |
| https://github.com/cure53/DOMPurify | Apache-2.0 | `README.md`: sanitasi diperlukan bila HTML ditulis lewat `innerHTML`. | Tidak dipakai: nama cukup ditulis dengan `textContent`. |
| https://github.com/actions/checkout | MIT | `README.md`, `action.yml`: `persist-credentials`. | Dipakai, dipin ke SHA, `persist-credentials: false`. |
| https://github.com/actions/setup-node | MIT | `README.md`: perubahan cache otomatis di v6/v7. | Dipakai, dipin ke SHA. |
