# Sela 3D

Editor model 3D offline untuk Windows x64 dan Android landscape. Mesin mesh ditulis dengan Rust dan dikompilasi ke WebAssembly. Three.js menampilkan viewport WebGL 2. Windows memakai jendela Rust (Tao dan Wry) dengan WebView2, Android memakai Activity Java dan Android System WebView.

## Mulai

- **Android** — gunakan APK uji di Android 8 atau lebih baru. Perbarui Android System WebView dan pastikan perangkat mendukung WebGL 2. Layar memakai `sensorLandscape`, jadi HP bisa diputar ke kedua sisi horizontal.
- **Windows** — buka ZIP, ekstrak semua isinya ke satu folder, lalu jalankan `Sela3D.exe`. Untuk build GNU, biarkan `WebView2Loader.dll` di samping EXE. Windows 10/11 membutuhkan [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). Program belum ditandatangani dengan sertifikat Windows.
- **Browser** — buka `Sela3D.html` di Chromium modern yang mengizinkan file lokal. Alternatif untuk pengembangan, layani folder dist dengan `python3 -m http.server 8080 -d dist`.

Contoh robot Kibo memiliki 31 bagian yang dapat diedit terpisah. Buka menu folder untuk membuat proyek kosong. Tekan **+** untuk kubus, bola, silinder, kerucut, torus, atau bidang. Seret latar untuk orbit. Gunakan dua jari untuk menggeser atau mencubit. Pada HP tekan ikon panel kanan untuk hierarki dan properti.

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

Untuk Windows, jalankan `cargo build --release --locked --manifest-path windows/Cargo.toml` dengan toolchain MSVC. EXE berada di windows/target/release. Untuk cross-compile Linux gunakan target x86_64-pc-windows-gnu dan MinGW-w64, lalu sertakan WebView2Loader.dll x64 dari webview2-com-sys.

Untuk Android gunakan Linux, JDK 21, SDK Platform 35 dan Build Tools 35.0.0. Atur ANDROID_HOME lalu jalankan `bash tools/android.sh`. APK uji tersimpan di build/Sela3D.apk. Skrip memakai kunci debug lokal. Kunci ini tidak untuk publikasi Play Store. Jika kunci berubah, simpan dahulu proyek ke file terpisah sebelum memasang ulang.

Pengujian interaksi memakai `pip install playwright`, Chromium dan `python3 tests/smoke.py` sesudah build. Workflow .github/workflows/build.yml membuat artefak Android dan Windows di GitHub Actions setelah push.

Daftar lisensi dependensi UI disertakan di HTML hasil build. Three.js memakai MIT, Lucide ISC/MIT, dan Inter SIL Open Font License.
