# Ketika Air Gambut Turun

UAS Sistem Informasi Kehutanan. NIM H243600239. Konsep 9: Cerita Data (Scrollytelling).

## Cara menjalankan

    python3 -m http.server 8000

Buka http://localhost:8000

## Tangkapan layar

(tambahkan gambar di sini)

## Evaluasi imputasi (10% disembunyikan, 100 ulangan)

| Variabel | Metode | RMSE | MAPE (%) |
|---|---|---|---|
| WT | Linier | 0.0330 | 2.03 |
| WT | Rata-rata bergerak | 0.0494 | 4.52 |
| SM | Linier | 2.1055 | 2.29 |
| SM | Rata-rata bergerak | 4.1444 | 5.33 |
| Rf | Linier | 0.0183 | 760.66 |
| Rf | Rata-rata bergerak | 0.0152 | 526.64 |
| T | Linier | 1.3106 | 2.94 |
| T | Rata-rata bergerak | 1.3306 | 3.02 |

## Aturan risiko

- Dasar: Rendah WT >= -0,4 m; Sedang >= -0,6; Tinggi >= -0,85; Ekstrem < -0,85.
- Kelembapan tanah < 40: naik satu kelas. Hujan 7 hari >= 0,1: turun satu kelas. WT < -0,4 m minimal Sedang.

## Keterbatasan

Satu lokasi, tanpa tanggal kalender, aturan belum divalidasi, proyeksi linier tanpa prakiraan cuaca. Bukan alat peringatan resmi.

## Sumber dan pustaka

Data CSV dari dosen; peatfr (github.com/mellygsln/peatfr); Mahdiyasa et al. (2025); Taufik et al. (2022); Syam’ani (2025); PP 57/2016; Chart.js 4.4.1; Google Fonts. Dibuat dengan bantuan AI (Claude).
