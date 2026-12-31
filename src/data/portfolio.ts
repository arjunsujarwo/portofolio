export type SlideId = "overview" | "experience" | "skills" | "projects" | "credentials" | "contact";

export const slides: { id: SlideId; label: string }[] = [
  { id: "overview", label: "Beranda" },
  { id: "experience", label: "Pengalaman" },
  { id: "skills", label: "Kompetensi" },
  { id: "projects", label: "Proyek" },
  { id: "credentials", label: "Kredensial" },
  { id: "contact", label: "Kontak" },
];

export const profile = {
  name: "Arjun Sujarwo",
  headline: "QA Tester & System Analyst",
  subheadline: "Mahasiswa S1 Sistem Informasi",
  description:
    "Mahasiswa aktif Semester 5 S1 Sistem Informasi kelas malam UBSI (IPK 3,86/4,00; target lulus 2028) dan System Analyst & QA Intern di Sudin Kominfotik Jakarta Timur. Fokus pada pengujian fungsional, UAT, pemetaan alur bisnis (UML/BPMN), dan SQL.",
  availability: "Magang Hybrid/WFO 3–6 bulan mulai Februari 2027",
};

export const overviewSpecs = [
  ["AKADEMIK", "IPK 3,86 / 4,00"],
  ["HAK CIPTA", "HKI 001389342"],
  ["PRESTASI", "JUARA 2 BOOTCAMP"],
  ["DOMISILI", "DEPOK / JABODETABEK"],
];

export const education = {
  institution: "Universitas Bina Sarana Informatika",
  period: "Sep 2024 – Sekarang",
  graduationTarget: "2028",
  program: "S1 Sistem Informasi",
  schedule: "Kelas Malam",
  semester: "Semester 5",
  gpa: "3,86",
  courses: ["Analisis Sistem Informasi", "Manajemen Basis Data", "Pengembangan Perangkat Lunak", "Manajemen Proyek"],
  organizations: [
    { name: "HIMSI (Himpunan Mahasiswa Sistem Informasi) UBSI", period: "Anggota • Sep 2026 – Sekarang" },
    { name: "UBSI Young Researchers Community", period: "Anggota • Jul 2026 – Sekarang" },
  ],
};

export const hkiVerificationUrl = "https://hakcipta.dgip.go.id/legal/c/MDAxMzg5MzQy";

export const credentials = [
  {
    marker: "2026 / HKI",
    title: "Surat Pencatatan Ciptaan — Smart Eco Bank",
    details: "DJKI • 001389342",
    status: "TERCATAT",
    documentUrl: "/documents/hki/smart-eco-bank-hki.pdf",
    verifyUrl: hkiVerificationUrl,
  },
  {
    marker: "DATA / 96",
    title: "MySkill — Data Analysis Intensive Bootcamp",
    details: "Predikat Distinction • 96/100",
    score: "96",
  },
  {
    marker: "DB / 82,1",
    title: "G2Academy — Database Competency",
    details: "SQL, Desain Basis Data, ETL • 82,1/100",
    score: "82",
  },
];

export const contact = {
  email: "xitlas105arjunsujarwo@gmail.com",
  phone: "+62 895-3847-96125",
  phoneHref: "+62895384796125",
  whatsapp: "https://wa.me/62895384796125",
  linkedin: "https://linkedin.com/in/arjunsujarwo",
  linkedinLabel: "linkedin.com/in/arjunsujarwo",
  github: "https://github.com/arjunsujarwo",
  githubLabel: "github.com/arjunsujarwo",
  location: "Depok, Jawa Barat, Indonesia",
  message:
    "Terbuka untuk magang Hybrid/WFO (3–6 bulan mulai Februari 2027), kolaborasi proyek, serta diskusi QA Testing dan System Analysis.",
};

export const workflow = ["Pahami", "Analisis", "Uji", "Verifikasi"];

export const playerAttributes = [
  { name: "Manual Test", value: 92, note: "Menyusun test case, checklist, dan retesting." },
  { name: "Analisis", value: 88, note: "Memetakan kebutuhan serta alur bisnis." },
  { name: "SQL", value: 90, note: "Mengelola dan memeriksa data relasional." },
  { name: "UAT", value: 95, note: "Meninjau kebutuhan pengguna dan alur penerimaan." },
  { name: "Otomasi", value: 82, note: "Mengembangkan solusi otomasi barcode dan HR." },
];

export const overviewMetrics = [
  ["3,86", "IPK S1 Sistem Informasi", "Sem. 5 Kelas Malam"],
  ["HKI • 001389342", "Surat Pencatatan Ciptaan", "DJKI"],
  ["Juara 2", "UBSI IT Bootcamp 2026", "PilahPoint"],
  ["3–6 Bulan", "Siap Magang", "Mulai Feb 2027"],
];

export const projectVerification = {
  number: "001389342",
  documentUrl: "/documents/hki/smart-eco-bank-hki.pdf",
  verifyUrl: hkiVerificationUrl,
};

export const experiences = [
  {
    id: "sudin",
    company: "Sudin Kominfotik Jakarta Timur",
    position: "System Analyst & QA Intern",
    period: "Sep 2026 – Sekarang",
    inspectionStatus: "CAKUPAN: UAT + MANUAL",
    highlight:
      "Pengujian fungsional manual & peninjauan alur bisnis pada aplikasi web klasifikasi kode nomor surat (KLASE) dan sistem pelaporan PJLP.",
    responsibilities: [
      "Melaksanakan pengujian fungsional manual dan peninjauan kesesuaian alur bisnis pada pengembangan aplikasi web klasifikasi kode nomor surat (KLASE) serta sistem pelaporan PJLP.",
      "Menyusun skenario uji, test case, checklist UAT, dan dokumentasi temuan bug secara terstruktur untuk mendukung perbaikan fitur, kontrol hak akses (role access), dan ekspor laporan PDF.",
      "Berkoordinasi dengan tim pengembang dalam peninjauan perbaikan serta pengujian ulang (retesting) sebelum fitur dirilis.",
    ],
    techBadges: ["UAT", "Manual Testing", "Bug Reporting", "Retesting"],
  },
  {
    id: "smkn20",
    company: "SMKN 20 Jakarta",
    position: "RPL Teaching Intern",
    period: "Jul – Sep 2026",
    inspectionStatus: "MENTORING / TROUBLESHOOTING",
    highlight:
      "Menyusun modul & studi kasus basis data kelas XI–XII serta membimbing praktik Flutter, SQLite, Supabase, dan Git/GitHub.",
    responsibilities: [
      "Menyusun modul praktis dan studi kasus basis data untuk siswa kelas XI–XII serta membimbing praktik Flutter, SQLite, Supabase, dan Git/GitHub.",
      "Melakukan troubleshooting kode dan struktur database selama sesi pengembangan proyek siswa.",
    ],
    techBadges: ["Flutter", "SQLite", "Supabase", "Git/GitHub"],
  },
  {
    id: "lucky",
    company: "PT Lucky Indah Keramik",
    position: "Maintenance Operator",
    period: "Okt 2023 – Jul 2026",
    inspectionStatus: "OPERASIONAL / PEMELIHARAAN",
    highlight:
      "Pemantauan operasional, troubleshooting mesin produksi, serta pencatatan inventaris & dokumentasi pemeliharaan.",
    responsibilities: [
      "Menjalankan pemantauan operasional, identifikasi kendala, dan troubleshooting mesin produksi secara sistematis untuk meminimalkan downtime.",
      "Mengelola pencatatan inventaris dan dokumentasi pemeliharaan secara akurat bersama tim internal.",
    ],
    techBadges: ["Troubleshooting", "Inventaris", "Maintenance"],
  },
  {
    id: "andalan",
    company: "PT Andalan Arthalestari",
    position: "Cash Processing Center Staff",
    period: "Jan 2022 – Jun 2023",
    inspectionStatus: "AKURASI REKONSILIASI 100%",
    highlight:
      "Rekonsiliasi data transaksi fisik terhadap sistem internal dengan tingkat akurasi 100% tanpa selisih keuangan.",
    responsibilities: [
      "Melakukan pemeriksaan dan rekonsiliasi data transaksi fisik terhadap sistem internal dengan tingkat akurasi 100% tanpa selisih keuangan.",
    ],
    techBadges: ["Rekonsiliasi", "Akurasi 100%"],
  },
];

export const skillCategories = [
  {
    title: "QA & Pengujian",
    items: [
      "Manual & Functional Testing",
      "Exploratory Testing",
      "Test Scenario & Test Case",
      "UAT Checklist",
      "Bug Reporting & Retesting",
      "Troubleshooting",
    ],
  },
  {
    title: "Analisis Sistem & Data",
    items: [
      "Analisis Kebutuhan",
      "Pemetaan Proses Bisnis",
      "SDLC",
      "UML / BPMN",
      "Flowchart",
      "Analisis Data",
      "Power BI",
      "Microsoft Excel",
    ],
  },
  {
    title: "Teknologi & Tools",
    items: [
      "SQL (MySQL, PostgreSQL, SQLite)",
      "Python",
      "Laravel",
      "Flutter / Dart",
      "Supabase",
      "React JS",
      "Git / GitHub",
      "Figma",
      "Draw.io",
    ],
  },
];

export interface FeaturedProject {
  id: string;
  title: string;
  role: string;
  period: string;
  date: string;
  sortDate: string;
  badge: string;
  inspectionStatus: string;
  badges: string[];
  summary: string;
  description: string;
  tags: string[];
  stack: string[];
  features: string[];
  flow: string[];
  qaFocus: string[];
  repoMatch: string[];
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  hkiNumber?: string;
  hkiUrl?: string;
  verifyUrl?: string;
  github?: string;
  repoUrl?: string;
  demo?: string;
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: "pilahpoint",
    title: "PilahPoint (Smart Eco Bank)",
    role: "Project Manager",
    period: "Mei 2026",
    date: "Mei 2026",
    sortDate: "2026-05-20",
    badge: "Juara 2 UBSI IT Bootcamp 2026",
    badges: ["Juara 2 Bootcamp", "HKI • 001389342"],
    inspectionStatus: "TERVERIFIKASI • HKI 001389342",
    summary: "Solusi pengelolaan sampah berbasis AI; menerjemahkan kebutuhan bisnis menjadi fitur dan meninjau dokumentasi TI.",
    description: "Platform pengelolaan sampah berbasis AI yang mendukung digitalisasi bank sampah dan circular economy.",
    image: "/images/projects/project-01/pilahpoint-smart-eco-bank.webp",
    imageAlt: "Pratinjau antarmuka PilahPoint (Smart Eco Bank)",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Laravel", "PHP", "MySQL/MariaDB", "MapLibre GL", "QR Code", "Laravel Reverb", "Laravel Echo", "Pusher"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Laravel", "MySQL/MariaDB", "MapLibre GL", "QR Code", "Laravel Reverb", "Pusher"],
    repoMatch: ["pilahpoint", "smart-eco", "eco-bank", "ecobank"],
    features: [
      "Klasifikasi Sampah AI",
      "Transaksi Sampah Digital",
      "Pencari Lokasi Bank Sampah",
      "Verifikasi QR Code",
      "Sistem Poin & Reward",
      "Notifikasi Real-time",
      "Chat Pengguna & Admin",
      "Dashboard Admin",
    ],
    flow: ["Kebutuhan bank sampah", "Klasifikasi & transaksi", "Verifikasi QR", "Pelaporan"],
    qaFocus: [
      "Validasi klasifikasi dan konsistensi data transaksi sampah.",
      "Verifikasi QR memastikan transaksi dan pengguna yang tepat.",
      "Periksa perubahan status serta pembaruan poin dan laporan.",
      "Pastikan akses dan pembaruan data real-time konsisten.",
    ],
    hkiNumber: "001389342",
    hkiUrl: "/documents/hki/smart-eco-bank-hki.pdf",
    verifyUrl: hkiVerificationUrl,
  },
  {
    id: "barcode",
    title: "Automated Barcode Attendance & HR Management",
    role: "Developer",
    period: "Mei 2026",
    date: "Mei 2026",
    sortDate: "2026-05-12",
    badge: "Otomasi",
    badges: ["Otomasi"],
    inspectionStatus: "ALUR BARCODE / DATA HR",
    summary: "Aplikasi desktop otomatisasi pencatatan absensi dan manajemen data HR dengan logika validasi state-machine.",
    description: "Aplikasi desktop otomatisasi pencatatan absensi dan manajemen data HR dengan logika validasi state-machine (FSM) untuk mencegah duplikasi scan dan menjaga integritas log kehadiran.",
    image: "/images/projects/project-03/barcode-attendance-preview.webp",
    imageAlt: "Ilustrasi antarmuka aplikasi Automated Barcode Attendance & HR Management",
    imageCaption: "Ilustrasi mockup UI berdasarkan arsitektur modul Python Tkinter, OpenCV, dan logika FSM.",
    features: ["Absensi Barcode Otomatis", "Manajemen Data Pegawai", "Validasi State-Machine (FSM)", "Ekspor Spreadsheet Excel"],
    flow: ["Registrasi pegawai", "Pindai barcode", "Validasi kehadiran", "Ekspor data HR"],
    qaFocus: [
      "Periksa hasil pindai untuk kode valid, tidak dikenal, dan berulang.",
      "Validasi aturan waktu masuk serta konsistensi catatan kehadiran.",
      "Uji data pegawai hilang atau tidak valid sebelum disimpan.",
      "Periksa akurasi kolom dan baris hasil ekspor spreadsheet.",
    ],
    tags: ["Python", "Tkinter", "OpenCV", "PyZbar", "OpenPyXL"],
    stack: ["Python", "Tkinter", "OpenCV", "PyZbar", "OpenPyXL"],
    repoMatch: ["barcode-attendance-system-fsm", "barcode", "attendance"],
    repoUrl: "https://github.com/arjunsujarwo/barcode-attendance-system-fsm",
    github: "https://github.com/arjunsujarwo/barcode-attendance-system-fsm",
  },
  {
    id: "pos",
    title: "POS UMKM Offline & Electronic Store Management",
    role: "Mobile Developer",
    period: "Mei 2026",
    date: "Mei 2026",
    sortDate: "2026-05-15",
    badge: "Offline-First",
    badges: ["Offline-First"],
    inspectionStatus: "OFFLINE-FIRST",
    summary: "Aplikasi kasir dan manajemen penjualan lintas platform dengan SQLite dan sinkronisasi Supabase.",
    description: "Point of Sale lintas platform untuk operasional toko offline, katalog produk, stok, transaksi, laporan, dan cetak struk.",
    image: "/images/projects/project-02/pos-umkm-dashboard.webp",
    imageAlt: "Pratinjau dashboard POS UMKM Offline",
    features: [
      "Dashboard penjualan dan produk terlaris",
      "Katalog produk, kategori, foto, dan stok",
      "Pembayaran tunai, QRIS, dan multi-rekening bank",
      "Detail transaksi dan cetak ulang struk",
      "Laporan penjualan Excel",
      "Backup dan restore database lokal",
      "Navigasi responsif untuk desktop dan mobile",
    ],
    flow: ["Katalog & stok", "Keranjang belanja", "Simpan transaksi lokal", "Laporan & ekspor"],
    qaFocus: [
      "Pastikan transaksi tersimpan dan dapat dibaca saat perangkat offline.",
      "Periksa stok berubah konsisten setelah transaksi disimpan.",
      "Uji pemulihan data dan sinkronisasi setelah koneksi tersedia.",
      "Validasi total pembayaran, QRIS, cetak struk, dan ekspor laporan.",
    ],
    tags: ["Flutter", "Dart", "Provider", "SQLite", "Supabase", "QRIS", "PDF & Printing", "Excel Export"],
    stack: ["Flutter", "Dart", "Provider", "SQLite", "Supabase", "QRIS", "PDF & Printing", "Excel Export"],
    repoMatch: ["pos-umkm", "pos-offline", "umkm", "electronic-store"],
    github: "https://github.com/arjunsujarwo/pos-umkm-offline-flutter",
    demo: "https://github.com/arjunsujarwo/pos-umkm-offline-flutter/releases/latest",
  },
];

export const projects = FEATURED_PROJECTS;
