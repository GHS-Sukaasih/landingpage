# PROJECT: Portal Warga & Kas RT — Griya Hasanah Sukaasih (GHS)

**ID Proyek:** landingpage
**Tipe:** Public Landing Portal & Transparansi Warga
**Status:** PRODUKSI AKTIF

---

## 🏗️ Spesifikasi Arsitektur

- **Teknologi**: Situs statis (HTML + CSS + JS vanilla). Tidak ada build step.
- **Berkas utama**: `index.html`, `css/style.css`, `js/script.js`, `ad-art.html`.
- **Data publik** (dihasilkan skrip, **bukan** diketik manual):
  | Berkas | Generator | Isi |
  |---|---|---|
  | `data/finance_summary.json` + `js/finance_data.js` | `workspace/ghs-keuangan/scripts/export_public_finance.py` | Ringkasan kas RT, kategori belanja, mutasi terbaru |
  | `data/population_stats.json` + `js/population_data.js` | `workspace/ghs-keuangan/scripts/export_population_stats.py` | Statistik kependudukan **agregat** |
- **Shared Storage**: `storage/reports/`, `storage/admin_data/`
- **Sumber data**: basis data `GHS Keuangan Engine` (`workspace/ghs-keuangan/storage/ghs_keuangan.db`)
- **Quality Gate**: gate `frontend_detect` (aturan anti-AI slop) + verifikasi `browser_screenshot`.

## 🛡️ Batasan & Invariant Proyek

1. Tampilan visual wajib mempertahankan identitas resmi **Griya Hasanah Sukaasih**.
2. Setiap pembaruan tata letak wajib diverifikasi dengan screenshot browser
   (desktop + mobile, cek overflow horizontal dan error konsol).
3. **Larangan PII di halaman publik**: halaman tidak boleh memuat nama pribadi,
   NIK, nomor KK, nomor HP, atau alamat rumah. Hanya angka **agregat**.
   `export_public_finance.py` dan `export_population_stats.py` menyensor
   NIK/nomor HP sebelum menulis; jangan melemahkan penyaringan ini.
4. Angka statistik harus berasal dari **satu sumber** (DB GHS) via skrip di atas —
   dilarang menulis angka statis di HTML/JS.
5. Statistik kependudukan hanya menghitung baris dengan data demografi nyata
   (tanggal lahir terisi); baris seed tanpa data dilaporkan sebagai
   `baris_placeholder`, bukan dihitung sebagai penduduk.

## 🔄 Regenerasi Data

```bash
cd /home/aseps/MCP
.venv/bin/python workspace/ghs-keuangan/scripts/export_public_finance.py
.venv/bin/python workspace/ghs-keuangan/scripts/export_population_stats.py
```

## 🔌 Port

Terdaftar resmi di `config/port-registry.json`:
- **8088**: Backend API FastAPI & Web Hub (aplikasi hidup)
- **3008**: Frontend Vite Dev Server
- **3001**: WhatsApp Gateway (Baileys)

---

*Akta Kelahiran Terstandarisasi The Factory Architecture*
