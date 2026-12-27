# Satu Perahu

[Main di GitHub Pages](https://blacmagister.github.io/world/) · 2 pemain · 1 layar

Oyen dan Mochi mendayung di telaga saat senja. Ambil tiga perahu kertas untuk menyusun satu surat cinta. Kalau kalian sempat menabrak tepi telaga, si penulis surat mungkin punya pengakuan kecil.

## Cara main

Pakai satu keyboard atau sentuh dua tombol di layar yang sama.

| Kontrol | Gerakan |
| --- | --- |
| Tahan A atau Oyen | Belok kanan |
| Tahan L atau Mochi | Belok kiri |
| Tahan keduanya | Maju |
| Lepas keduanya | Melambat sampai berhenti |
| Esc atau tombol jeda | Jeda atau lanjutkan |

Saat mendekati perahu kertas, ikuti petunjuk **Lepas** dan **Tahan** di atas masing-masing tombol. Oyen dan Mochi bergantian meraih surat. Untuk membuka surat terakhir, lepas kedua dayung lalu tahan berdua sampai hati penuh.

Tahap 1 berisi satu ronde yang bisa diulang dengan rute berbeda. Permainan berjalan sepenuhnya di browser tanpa akun atau server multiplayer. Hanya pengaturan suara yang disimpan di perangkat.

## Menjalankan dan menguji

Dari root repo, jalankan server statis dengan Python 3.

```sh
python3 -m http.server 3000 --directory public
```

Buka <http://localhost:3000/>. Gunakan Node.js 24 untuk menjalankan uji logika permainan tanpa memasang paket.

```sh
node --test
```

## Publikasi

GitHub Pages memakai [workflow Pages](.github/workflows/pages.yml). Setiap push ke `main` menjalankan tes, lalu menerbitkan isi `public/` jika tes lulus.

Untuk Cloudflare Pages, sambungkan repo ini dan pakai pengaturan berikut.

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Root directory | Root repo |
| Build command | Kosongkan |
| Build output directory | `public` |

Semua tautan aset bersifat relatif sehingga versi yang sama bisa dijalankan di `/world/` maupun `/`. Alternatifnya, unggah isi folder `public/` lewat Direct Upload.

## Aset

Sprite dan lettering pixel dibuat untuk permainan ini. Ilustrasi latar dibuat dengan bantuan AI. Musik dan efek suara dihasilkan lewat Web Audio. Font [Jersey 10](public/font/jersey-10-LICENSE.txt) dan [Pixelify Sans](public/font/pixelify-sans-LICENSE.txt) disertakan dengan lisensi SIL Open Font License.
