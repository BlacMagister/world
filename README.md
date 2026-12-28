# Satu Perahu

[Main di GitHub Pages](https://blacmagister.github.io/world/) · 2 pemain · 1 atau 2 layar

Oyen dan Mochi mendayung untuk mengambil tiga perahu kertas. Di telaga ini bebek bisa kirim surat protes, kodok punya paduan suara dan Oyen mengukur porsi makan pakai gigitan. Surat terakhir bisa berubah sesuai perjalanan kalian.

## Main di dua perangkat

1. Pemain pertama memilih **Main Online → Buat Ruang** dan menjadi Oyen. Salin atau bagikan tautan ke pasangan, lalu biarkan halaman ruang terbuka.
2. Pemain kedua membuka tautan atau memindai QR dan menekan **Gabung** sebagai Mochi. Tautan juga bisa ditempel lewat **Main Online → Gabung Ruang**.
3. Tekan **Aku Siap** di kedua layar. Setiap pemain memegang satu dayung. Tahan bersama untuk maju.
4. Tekan tombol mikrofon jika ingin mengobrol. Izin mikrofon baru diminta saat tombol ditekan. Pakai headphone jika suara bergema.

Mic mulai dalam keadaan mati. Tombol headset mengatur suara pasangan, sedangkan tombol speaker mengatur musik dan efek. Musik mengecil saat mic dipakai. Mic berhenti jika dimatikan, halaman disembunyikan, pemain keluar, atau koneksi dinyatakan putus.

Tautan undangan bersifat pribadi. Siapa pun yang memegangnya dapat mencoba mengisi kursi kedua. Ruang menerima satu pasangan dan undangan kosong kedaluwarsa setelah sekitar 10 menit. Untuk bermain lagi setelah terputus, buat ruang baru.

## Cara mendayung

Di satu perangkat, pilih **Satu Layar** lalu gunakan dua jari atau satu keyboard. Di mode online, spasi juga menggerakkan dayung milikmu.

| Kontrol | Gerakan |
| --- | --- |
| Tahan A atau Oyen | Belok kanan |
| Tahan L atau Mochi | Belok kiri |
| Tahan keduanya | Maju |
| Lepas keduanya | Melambat sampai berhenti |
| Esc atau tombol jeda | Jeda bersama |

Saat perahu merapat, ikuti petunjuk **Lepas** dan **Tahan** di atas dayung. Untuk surat ketiga, lepas keduanya, lalu tahan berdua sampai hati penuh. Surat langsung terbuka. Di mode online, kedua pemain perlu menekan **Lanjut** sebelum perahu bergerak lagi.

- Buka **Kotak Surat** di menu untuk membaca semua 15 surat kapan saja. Gunakan panah untuk membalik halaman.
- Ketuk penghitung surat di telaga untuk membaca ulang surat yang sudah ditemukan. Masing-masing pemain bisa membalik halamannya sendiri.
- Coba saling membalas tombol hati atau mengetuk stempel di surat dalam waktu berdekatan.

## Koneksi dan privasi

Permainan berjalan di browser tanpa akun. Mode **Satu Layar** dan kotak surat tidak memerlukan koneksi ke layanan multiplayer. Hanya preferensi musik dan efek yang disimpan di penyimpanan lokal.

- Gunakan browser modern melalui HTTPS atau localhost. QR dibuat di perangkat. Tautan menyimpan kunci ruang acak di bagian setelah tanda `#`. Browser menghapus bagian itu dari alamat setelah undangan dibuka.
- Pembuatan ruang memerlukan [Piping Server](https://github.com/nwtgck/piping-server) di `ppng.io` untuk meneruskan pesan pembuka yang dienkripsi di browser dengan Web Crypto. WebRTC mencoba menghubungkan perangkat secara langsung dengan bantuan STUN Cloudflare dan Google.
- Saat koneksi langsung tersedia, WebRTC membawa permainan dan suara. Jika jaringan mencegahnya, pesan dan potongan audio mono 16 kHz diteruskan dalam paket terenkripsi melalui HTTPS di `ppng.io`. Jalur cadangan ini bisa menambah jeda. Ketersediaan layanan publik dan kondisi jaringan memengaruhi koneksi.
- Layanan jaringan dapat melihat metadata koneksi seperti waktu dan alamat IP. Koneksi langsung juga bisa memperlihatkan alamat IP kepada pasangan. Game tidak menyimpan rekaman suara. Gunakan tautan hanya dengan orang yang dipercaya.
- Perangkat Oyen menjalankan simulasi dan menentukan urutan surat. Perangkat Mochi mengirim aksi dan menampilkan posisi yang disesuaikan dengan ukuran layarnya. Ganti tab saat bermain akan menjeda permainan jika browser sempat mengirim pesan sebelum menangguhkan tab.

## Menjalankan dan menguji

Dari root repo, jalankan server statis dengan Python 3.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

Buka <http://localhost:3000/>. Untuk uji dua pemain, buka undangan di perangkat lain pada versi HTTPS atau di dua profil browser lokal. Gunakan Node.js 24 untuk menjalankan tes tanpa menginstal dependensi.

```sh
node --test
```

Tes otomatis mencakup fisika perahu, sinkronisasi dua pemain, surat, undangan, format paket dan izin mic. Tes menggunakan pengganti layanan jaringan dan mikrofon. Saat menguji di browser, pastikan kedua layar dapat saling mendengar, berhenti berbagi suara saat dimatikan, membaca surat yang sama dan memulai ulang bersama.

## Publikasi

[Workflow GitHub Pages](.github/workflows/pages.yml) menjalankan tes pada push ke `main` lalu menerbitkan isi `public/` jika lulus.

Untuk Cloudflare Pages, sambungkan repo ini dengan pengaturan berikut atau gunakan Direct Upload untuk isi folder `public/`.

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Root directory | Root repo |
| Build command | Kosongkan |
| Build output directory | `public` |

Semua aset lokal memakai jalur relatif. Publikasi di Cloudflare Pages memakai layanan koneksi yang sama dengan versi GitHub Pages.

## Aset

Sprite dan lettering pixel dibuat untuk permainan ini. Ilustrasi latar dibuat dengan bantuan AI. Musik dan efek suara dihasilkan lewat Web Audio. Font [Jersey 10](public/font/jersey-10-LICENSE.txt) dan [Pixelify Sans](public/font/pixelify-sans-LICENSE.txt) disertakan dengan lisensi SIL Open Font License. Pembuatan QR menggunakan [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) dengan [lisensi MIT](public/vendor/qrcode-LICENSE.txt).
