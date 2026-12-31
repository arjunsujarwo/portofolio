# Portofolio Arjun Sujarwo

Website portofolio interaktif **Arjun Sujarwo** — *QA Tester & System Analyst*, mahasiswa S1 Sistem Informasi Universitas Bina Sarana Informatika (UBSI).

## Fitur Utama

- **Navigasi Dual-Mode**: Tampilan *slide deck* horizontal pada desktop (`≥ 1024×760`) dengan *keyboard* (`←/→`), *wheel*, dan `ResizeObserver` untuk presisi lebar layar, serta tampilan *scroll* vertikal pada tablet/mobile.
- **Mode Terang & Gelap + Mode Inspeksi QA**: Mendukung tema terang/gelap dengan token kontras tinggi (`--arcade-ink`), serta mode **INSPEKSI** yang menampilkan grid layout, label komponen, FPS, dan latensi input.
- **Mini-Game Interaktif — Arjuna: Pemburu Bug**: Game platformer bergaya retro menggunakan sprite karakter **Arjuna** (bisa bergerak kiri/kanan, melompat, menyundul blok `?`, mengumpulkan koin, dan **memanah musuh Bug/Error**!). Skor tertinggi dan total koin tersimpan di `localStorage`, dilengkapi kontrol keyboard & sentuh serta efek suara Web Audio.
- **Diagram Radar Kompetensi**: Label teks dan persentase statis di setiap sudut sehingga langsung terbaca di desktop maupun perangkat sentuh.
- **Katalog Proyek Hibrida (Kurasi + GitHub API)**: Sinkronisasi repository publik GitHub dengan cache 60 menit, deteksi *rate limit* (`403`/`429`), *offline fallback*, pencarian, filter bahasa, pengurutan cerdas, tombol *Reset Filter*, dan pagination *Tampilkan Lebih Banyak / Sembunyikan*.
- **Drawer Studi Kasus**: Dilengkapi *focus trap*, navigasi tab dengan keyboard, alur sistem, fokus pengujian QA, tautan PDF HKI, serta verifikasi DJKI.

## Teknologi

- **React 19** + **TypeScript**
- **Vite 8**
- **Framer Motion**
- **Lucide React**
- **Custom CSS** (design tokens light/dark, tanpa overhead framework CSS)
- **Web Audio API** & **HTML5 Canvas**

## Struktur Folder

```text
public/
  audio/            # Audio perkenalan
  cv/               # CV (PDF)
  documents/hki/    # Surat Pencatatan Ciptaan (PDF)
  images/
    education/      # Logo UBSI (WebP)
    game/           # Sprite transparan karakter Arjuna (WebP)
    profile/        # Avatar profil & gambar Open Graph (WebP/JPG)
    projects/       # Pratinjau proyek unggulan (WebP)
src/
  components/       # Topbar, SkillRadar, BonusGame, ProjectCard, ProjectDrawer
  data/             # Data terpusat portofolio (portfolio.ts)
  hooks/            # useMediaQuery, useViewport, useFrameRate, useUiSound
  lib/              # Integrasi GitHub REST API + caching
  sections/         # Overview, Experience, Skills, Projects, Credentials, Contact
  utils/            # Helper & sorting proyek
```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build & Quality Check

```bash
npm run lint
npm run build
npm run preview
```

## Catatan

- Untuk mengecualikan repository GitHub tertentu dari daftar proyek, tambahkan nama repo ke `EXCLUDE_REPOS` di `src/lib/github.ts`.
- Gambar pratinjau proyek *Automated Barcode Attendance* saat ini menggunakan ilustrasi mockup UI yang dapat diganti dengan screenshot aplikasi asli kapan saja.
