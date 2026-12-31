import { motion } from "framer-motion";
import { Download, Volume2, VolumeX } from "lucide-react";
import { slides } from "../data/portfolio";

interface TopbarProps {
  activeIndex: number;
  isSlideMode: boolean;
  inspect: boolean;
  sfxEnabled: boolean;
  dark: boolean;
  onGoTo: (index: number) => void;
  onToggleInspect: () => void;
  onToggleSfx: () => void;
  onToggleTheme: () => void;
}

export function Topbar({
  activeIndex,
  isSlideMode,
  inspect,
  sfxEnabled,
  dark,
  onGoTo,
  onToggleInspect,
  onToggleSfx,
  onToggleTheme,
}: TopbarProps) {
  return (
    <header className="topbar" data-inspect-label="KOMPONEN: SYSTEM_NAV / STATUS: SIAP">
      <button className="brand" onClick={() => onGoTo(0)} aria-label="Kembali ke Beranda">
        Arjun Sujarwo<span> / CATATAN 2026</span>
      </button>

      {isSlideMode && (
        <nav className="desktop-nav" aria-label="Navigasi bagian">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              className={index === activeIndex ? "active" : ""}
              onClick={() => onGoTo(index)}
            >
              {slide.label}
              {index === activeIndex && <motion.i layoutId="chapter-indicator" />}
            </button>
          ))}
        </nav>
      )}

      <div className="nav-actions">
        <button
          className={`inspect-toggle ${inspect ? "active" : ""}`}
          onClick={onToggleInspect}
          aria-pressed={inspect}
        >
          {inspect ? "INSPEKSI" : "BACA"}
        </button>
        <button
          className="sound-toggle"
          onClick={onToggleSfx}
          aria-pressed={sfxEnabled}
          aria-label={sfxEnabled ? "Matikan efek suara game" : "Aktifkan efek suara game"}
        >
          {sfxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          <span>SFX {sfxEnabled ? "ON" : "OFF"}</span>
        </button>
        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Ubah ke mode ${dark ? "terang" : "gelap"}`}
        >
          {dark ? "TERANG" : "GELAP"}
        </button>
        <a
          className="download-pill"
          href="/cv/Arjun-Sujarwo-CV.pdf"
          target="_blank"
          rel="noreferrer"
          aria-label="Unduh CV PDF"
        >
          CV <Download size={13} />
        </a>
      </div>
    </header>
  );
}
