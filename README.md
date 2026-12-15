# Sela 3D

[Buka Sela 3D di browser](https://sela3d.vercel.app). Editor model 3D ini juga bisa dipakai offline di Windows x64 dan Android landscape. Mesin mesh ditulis dengan Rust dan dikompilasi ke WebAssembly. Three.js menampilkan viewport WebGL 2. Windows memakai jendela Rust (Tao dan Wry) dengan WebView2, Android memakai Activity Java dan Android System WebView.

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

## Pengeditan

1. Pilih objek dengan ketukan. Aktifkan geser, rotasi, atau skala lalu tarik sumbu. Pada desktop gunakan G, R, S dan F untuk fokus.
2. Dalam mode **Mesh**, pilih titik, sisi, segitiga, atau ekstrusi. Ketuk bagian objek, tentukan jarak lokal, lalu pilih sumbu. Ekstrusi mengikuti normal segitiga. Posisi berimpit bergerak bersama, dan normal dihitung ulang setelah edit.
3. Di panel kanan, ganti nama, warna, tekstur gambar, kekasaran dan kekuatan cahaya. Gunakan Ctrl+Z atau Ctrl+Shift+Z untuk urungkan dan ulangi. Riwayat menyimpan 36 langkah.
4. Untuk animasi, pilih objek dan tekan berlian pada frame 0. Pindah ke frame 60, ubah pose, lalu tekan berlian lagi. Putar animasi dengan spasi. Tekan berlian pada keyframe yang ada untuk menghapusnya. Timeline 0–120 menggunakan 24 fps.
5. Simpan dengan Ctrl+S atau tombol disket. File .sela menyimpan mesh, nama, properti material, tekstur, visibilitas, dan keyframe transformasi. Simpan sebelum menutup. Cadangan lokal terakhir bergantung pada ruang penyimpanan WebView.

## Format dan batas versi awal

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
