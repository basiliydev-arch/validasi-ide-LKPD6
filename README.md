# Validasi Ide — KIK LKPD 6

Aplikasi web sederhana untuk menilai 10 ide dari LKPD 5 menggunakan matriks Feasibility vs. Impact.

## Teknologi
- HTML
- CSS
- JavaScript
- Chart.js (CDN)
- LocalStorage

## Cara menjalankan
1. Ekstrak folder `validasi-ide`.
2. Buka foldernya di VS Code.
3. Jalankan `index.html` di Chrome atau Edge. Live Server juga bisa digunakan.
4. Pastikan perangkat tersambung ke internet agar Chart.js dari CDN dapat dimuat.

## Fitur
- Sepuluh ide awal dari LKPD 5
- Skor Feasibility dan Impact 1–5
- Total skor otomatis
- Klasifikasi kuadran: Prioritas Utama, Potensi, Pertimbangkan, Tunda
- Grafik scatter Feasibility vs. Impact
- Grafik total skor
- Rekomendasi ide prioritas
- Penyimpanan data dengan LocalStorage
- Ekspor CSV dan cetak/simpan laporan sebagai PDF melalui dialog print browser
- Reset skor ke data awal

## Aturan penilaian
- Total Score = Feasibility + Impact
- 4–5 = Tinggi
- 1–3 = Rendah
- Tinggi + Tinggi = Prioritas Utama
- Rendah + Tinggi = Potensi
- Tinggi + Rendah = Pertimbangkan
- Rendah + Rendah = Tunda

## Catatan
Data awal adalah skor yang disalin dari LKPD 5, dengan total dihitung ulang menggunakan rumus LKPD 6. Data tersebut merupakan penilaian awal, bukan hasil survei langsung terhadap responden. Jika tugas meminta validasi empiris, kumpulkan skor dari calon pengguna dan jelaskan metode surveinya.
