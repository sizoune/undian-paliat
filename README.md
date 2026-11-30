# Undian Web App

Aplikasi ini adalah aplikasi web untuk melakukan undian digital, khususnya untuk acara "Undian Kupon Makan Paliat Besamaan". Aplikasi ini memungkinkan panitia untuk mengundi nomor pemenang dari rentang nomor kupon yang telah ditentukan secara adil dan transparan.

## Fitur Utama

- **Kustomisasi Undian**: Pengguna dapat mengatur nomor awal, nomor akhir, dan total jumlah pemenang yang akan diundi.
- **Animasi Interaktif**: Tampilan animasi saat proses pengundian berlangsung untuk meningkatkan ketegangan dan keseruan.
- **Daftar Pemenang**: Menampilkan secara langsung nomor-nomor yang telah terpilih sebagai pemenang.
- **Daftar Pemenang**: Menampilkan secara langsung nomor-nomor yang telah terpilih sebagai pemenang.
- **Desain Responsif**: Antarmuka yang ramah pengguna dan responsif dengan nuansa tema Tabalong.

## Undian dengan Data Peserta (Excel)

Di dialog awal, pilih file `.xlsx` pada **Data Peserta Excel**. Aplikasi mencari baris judul kolom yang memuat **Nomor Kupon** dan **Nama** (baris judul/keterangan di atasnya dilewati); kolom **Instansi** dan **Wilayah** opsional. Peserta ke-N mendapat nomor urut N, dan layar menampilkan nomor kupon, nama, instansi, dan wilayah pemenang.

- Pengecualian bisa diisi nomor urut atau nomor kupon, contoh: `PGRI26-A9907AE3, 15`.
- Data peserta disimpan di browser (localStorage) dan tetap ada setelah **Reset**; hapus lewat tombol **Hapus data peserta**.
- Nomor kupon ganda ditolak supaya tidak ada peserta dengan peluang dobel.
- File peserta berisi data pribadi, jadi jangan di-commit (`*.xlsx` sudah ada di `.gitignore`).

## Hotkeys

Aplikasi ini mendukung penggunaan keyboard untuk memudahkan operator:
- **Spasi**: Memulai undian (jika dialog tertutup dan sedang tidak mengundi).
- **R**: Mengundi ulang (menghanguskan nomor terakhir dan langsung mengundi nomor baru).
- **F**: Masuk/Keluar mode layar penuh (Fullscreen).

## Metode Pengundian (Transparansi)

Aplikasi ini menjamin keadilan dalam setiap undian dengan menggunakan metode pengacaakan murni:

1. **Random Generator**: Menggunakan fungsi `Math.random()` bawaan JavaScript yang merupakan standar industri untuk pengacaakan di sisi klien.
2. **Tanpa Manipulasi**: Tidak ada bobot atau prioritas pada nomor tertentu. Setiap nomor yang belum terpilih memiliki probabilitas matematika yang persis sama (1/n) untuk terpilih.
3. **Proses**:
   - Sistem mengumpulkan semua nomor yang valid (masuk range dan belum menang).
   - Sistem memilih satu indeks secara acak dari kumpulan tersebut.
   - Nomor yang terpilih langsung ditandai dan dihapus dari kumpulan nomor yang tersedia untuk undian berikutnya.

## Tampilan Aplikasi

Berikut adalah tangkapan layar dari aplikasi:

### Halaman Awal (Dialog)
![Halaman Awal](screenshots/initial-dialog.png)

### Halaman Utama
![Halaman Utama](screenshots/main-screen.png)

## Cara Menjalankan

Ikuti langkah-langkah berikut untuk menjalankan aplikasi di komputer lokal Anda:

1. **Instalasi Dependensi**
   Jalankan perintah berikut di terminal untuk mengunduh semua pustaka yang diperlukan:
   ```bash
   bun install
   ```

2. **Menjalankan Server Development**
   Setelah instalasi selesai, jalankan aplikasi dengan perintah:
   ```bash
   bun dev
   ```
   Buka tautan yang muncul di terminal (biasanya `http://localhost:5173`) untuk melihat aplikasi.

## Lisensi

Proyek ini dilisensikan di bawah [Lisensi MIT](LICENSE).