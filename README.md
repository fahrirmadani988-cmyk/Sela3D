# Sela 3D V3

[Buka Sela 3D di browser](https://sela3d.vercel.app). Editor model 3D ini juga bisa dipakai offline di Windows x64 dan Android landscape. Mesin mesh ditulis dengan Rust dan dikompilasi ke WebAssembly. Three.js menampilkan viewport WebGL 2. Windows memakai jendela Rust (Tao dan Wry) dengan WebView2, Android memakai Activity Java dan Android System WebView.

[Unduh versi Android dan Windows di GitHub](https://github.com/fahrirmadani988-cmyk/Sela3D/releases/tag/v3.0.0)

## Coba animasi pertama

Tekan **Putar** saat editor terbuka untuk melihat Kibo menyapa. Untuk mulai dari nol, buka menu folder dan pilih **Buat proyek kosong**.

1. Pilih **Blok** dan ketuk lantai. Tekan sisi atau bagian atas blok untuk menyambungnya. Gunakan pilihan ukuran 0,5×, 1×, atau 2×. Kuas dan penghapus hanya mengubah blok. Pilih **Objek** untuk kembali memilih benda.
2. Geser joystick untuk menggerakkan kamera. Tekan label **Kamera** di bawahnya untuk beralih ke **Objek**. Gunakan panah untuk naik atau turun. Di keyboard gunakan WASD, Q untuk turun dan E untuk naik. Tombol joystick di kanan atas menyembunyikan kontrol sentuh.
3. Pilih objek. Buka **Animasi** untuk mencoba Putar, Lompat, Apung atau Ayun. Gerakan instan mengganti keyframe objek itu. Tekan Urungkan untuk memulihkannya. Panel ini juga menyediakan salin dan tempel pose.
4. Untuk animasi manual, tekan berlian di frame awal. Aktifkan **Auto**, pindah ke frame lain, lalu ubah posisi objek dengan joystick, sumbu atau input angka. Saat gerak selesai, pose di frame itu tersimpan sebagai keyframe. Panah di sebelah tombol Putar melompat antar-keyframe.
5. Pilih **Ekspor → Video animasi (.webm)** untuk merekam satu putaran dari sudut saat ini tanpa garis bantu. Kecepatan rekaman bergantung pada perangkat dan dukungan WebM. Biarkan editor terbuka saat merekam. Untuk menyunting lagi, simpan file .sela.

## Mulai

- **Android** — gunakan APK uji di Android 8 atau lebih baru. Perbarui Android System WebView dan pastikan perangkat mendukung WebGL 2. Layar memakai `sensorLandscape`, jadi HP bisa diputar ke kedua sisi horizontal.
- **Windows** — buka ZIP, ekstrak semua isinya ke satu folder, lalu jalankan `Sela3D.exe`. Untuk build GNU, biarkan `WebView2Loader.dll` di samping EXE. Windows 10/11 membutuhkan [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). Program belum ditandatangani dengan sertifikat Windows.
- **Browser** — buka `Sela3D.html` di Chromium modern yang mengizinkan file lokal. Alternatif untuk pengembangan, layani folder dist dengan `python3 -m http.server 8080 -d dist`.

Contoh robot Kibo memiliki 31 bagian yang dapat diedit terpisah. Buka menu folder untuk membuat proyek kosong. Tekan **+** untuk kubus, bola, silinder, kerucut, torus, atau bidang. Seret latar untuk orbit. Gunakan dua jari untuk menggeser atau mencubit. Pada HP tekan ikon panel kanan untuk hierarki dan properti.

## Pengaturan dan akun

Semua alat bisa dipakai sebagai tamu. Klik ikon pengaturan di sebelah akun, lalu pilih tema Batu, Pasir atau Arang. Warna aksen, latar viewport, grid, bayangan, resolusi dan kecepatan orbit bisa diubah kapan saja. Pilih Hemat dan matikan bayangan jika HP terasa lambat.

Di tab Akun, tombol **Masuk dengan Google** membuka browser. Setelah login, kembali ke editor dalam tiga menit. Preferensi dan cadangan terakhir disimpan per profil di perangkat yang sama. Login tidak menyinkronkan file. Proyek yang sedang dibuka tetap terlihat saat berganti profil. Simpan file .sela sebelum menutup editor.

## MCP di Vercel

Hubungkan klien MCP ke `https://sela3d.vercel.app/mcp` dengan transport Streamable HTTP tanpa autentikasi. Contoh permintaan untuk asisten yang sudah terhubung

> Gunakan get_palette dengan nama hutan, lalu buat rumah kecil dari kubus dan kerucut dengan create_scene. Berikan tautan hasilnya.

Buka tautan tersebut di browser atau tempel di **Pengaturan → MCP**. Simpan proyek lama dahulu. Tautan memuat susunan hingga 36 objek dasar. Siapa pun yang menerima tautan bisa melihat adegan itu. Alat inspect_scene membaca susunan dari tautan. Server tidak mengakses file lokal.

Tekan **MCP → Uji koneksi** untuk melihat waktu, nama operasi, status, dan durasi respons server. **Demo animasi** memakai create_animation dan membuka contoh baru yang bisa diurungkan. Alat ini menerima hingga 12 trek, setiap trek berisi 2–16 keyframe berurutan pada frame 0–120. Indeks objek dimulai dari nol. Rotasi memakai derajat.

Panel log menyimpan maksimal 30 aktivitas selama 30 menit di cache sementara Vercel. Catatan bisa hilang jika cache dihapus atau permintaan bersamaan menimpa rekaman. Log hanya mencakup permintaan yang menyertakan kode perangkat. Untuk klien eksternal, buka **Hubungkan log klien lain**, salin kode dan gunakan sebagai header HTTP `X-Sela-Log`. Simpan kode secara pribadi karena pemegangnya dapat melihat aktivitas itu. Aplikasi tidak menaruh argumen, kode perangkat atau isi adegan di entri log.

## Pengeditan

1. Pilih objek dengan ketukan. Aktifkan geser, rotasi, atau skala lalu tarik sumbu. Pada desktop gunakan G untuk geser, R untuk rotasi, T untuk skala dan F untuk fokus.
2. Dalam mode **Mesh**, pilih titik, sisi, segitiga, atau ekstrusi. Ketuk bagian objek, tentukan jarak lokal, lalu pilih sumbu. Ekstrusi mengikuti normal segitiga. Posisi berimpit bergerak bersama, dan normal dihitung ulang setelah edit.
3. Di panel kanan, ganti nama, warna, tekstur gambar, kekasaran dan kekuatan cahaya. Gunakan Ctrl+Z atau Ctrl+Shift+Z untuk urungkan dan ulangi. Riwayat menyimpan 36 langkah.
4. Untuk animasi, pilih objek dan tekan berlian pada frame 0. Pindah ke frame 60, ubah pose, lalu tekan berlian lagi. Putar animasi dengan spasi. Tekan berlian pada keyframe yang ada untuk menghapusnya. Timeline awal 0–120 menggunakan 24 fps. Di panel Animasi, atur frame akhir hingga 1.200, kecepatan 12, 24, 30 atau 60 fps dan transisi halus atau linear.
5. Simpan dengan Ctrl+S atau tombol disket. File .sela menyimpan mesh, nama, properti material, tekstur, visibilitas, dan keyframe transformasi. Simpan sebelum menutup. Cadangan lokal terakhir bergantung pada ruang penyimpanan WebView.

## Format dan batas

Impor geometri OBJ dan GLB statis dengan data tertanam. Hierarki impor diratakan, rig, animasi masuk, material kompleks dan UV asli tidak dipertahankan. Gambar material memakai proyeksi kotak sederhana hingga 1024 piksel. Ekspor GLB menyertakan animasi objek yang mempunyai minimal dua keyframe, OBJ menyimpan geometri pada frame saat ini, dan PNG menyimpan tampilan dengan latar transparan. Batas ukuran impor dan ekspor Android adalah 24 MB. Model impor dibatasi 600.000 vertex dan 400 mesh.

Versi ini ditujukan untuk pemodelan ringan dan animasi objek. Belum mendukung file .blend, sculpting, rigging tulang, simulasi fisika, atau render path tracing.

## Build

Pasang Rust stable, Node.js 22, dan Python 3. Jalankan dari root repositori.

```sh
rustup target add wasm32-unknown-unknown
npm ci
npm test
npm run build
```

Untuk Vercel, `npm run build:web` menggunakan salinan mesin Rust di web/kernel.wasm. Setelah mengubah mesin, jalankan `npm run build` lalu salin target/wasm32-unknown-unknown/release/sela_kernel.wasm ke web/kernel.wasm. Deploy dari root repo dengan pengaturan vercel.json.

Untuk mengaktifkan login, buat OAuth Client ID jenis **Web application** di [Google Auth Platform](https://console.cloud.google.com/auth/clients). Tambahkan `https://sela3d.vercel.app` ke Authorized JavaScript origins. Atur variabel produksi `GOOGLE_CLIENT_ID` di Vercel dan deploy ulang. Client secret tidak diperlukan. Jika aplikasi Google masih dalam mode pengujian, daftarkan akun penguji.

Untuk Windows, jalankan `cargo build --release --locked --manifest-path windows/Cargo.toml` dengan toolchain MSVC. EXE berada di windows/target/release. Untuk cross-compile Linux gunakan target x86_64-pc-windows-gnu dan MinGW-w64, lalu sertakan WebView2Loader.dll x64 dari webview2-com-sys.

Untuk Android gunakan Linux, JDK 21, SDK Platform 35 dan Build Tools 35.0.0. Atur ANDROID_HOME lalu jalankan `bash tools/android.sh`. APK uji tersimpan di build/Sela3D.apk. Skrip memakai kunci debug lokal. Kunci ini tidak untuk publikasi Play Store. Jika kunci berubah, simpan dahulu proyek ke file terpisah sebelum memasang ulang.

Pengujian interaksi memakai `pip install playwright`, Chromium dan `python3 tests/smoke.py` sesudah build. Workflow .github/workflows/build.yml membuat artefak Android dan Windows di GitHub Actions setelah push.

Daftar lisensi dependensi UI disertakan di HTML hasil build. Three.js memakai MIT, Lucide ISC/MIT, dan Inter SIL Open Font License.
