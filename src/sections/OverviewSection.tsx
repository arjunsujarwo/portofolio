import { motion } from "framer-motion";
import { ArrowRight, AudioLines, Download, Pause } from "lucide-react";
import { type ReactNode } from "react";
import { BonusGame } from "../components/BonusGame";
import { SkillRadar } from "../components/SkillRadar";
import { overviewMetrics, overviewSpecs, profile } from "../data/portfolio";
import { type SoundKind } from "../hooks/useUiSound";
import { hardwareSpring } from "../utils/projectHelpers";

interface OverviewSectionProps {
  chapterLabel: ReactNode;
  dark: boolean;
  sfxEnabled: boolean;
  isPlaying: boolean;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  onToggleAudio: () => void;
  onAudioEnded: () => void;
  onToggleSfx: () => void;
  playSound: (kind: SoundKind) => void;
  onExploreWork: () => void;
  onGameModalChange: (open: boolean) => void;
}

export function OverviewSection({
  chapterLabel,
  dark,
  sfxEnabled,
  isPlaying,
  audioRef,
  onToggleAudio,
  onAudioEnded,
  onToggleSfx,
  playSound,
  onExploreWork,
  onGameModalChange,
}: OverviewSectionProps) {
  return (
    <section id="overview" className="slide overview-slide">
      <div className="slide-scroll">
        <div className="slide-inner overview-layout">
          {chapterLabel}
          <div className="cover-layout" data-inspect-label="KOMPONEN: HERO / UAT: 100%">
            <div className="hero-copy">
              <p className="edition">
                REV. 2026.12 <span>•</span> QA / ANALISIS SISTEM
              </p>
              <div className="masked-title">
                <h1>{profile.name}</h1>
              </div>
              <h2>
                {profile.headline} <span>— S1 Sistem Informasi Semester 5</span>
              </h2>
              <p className="hero-description">{profile.description}</p>
              <div className="hero-actions">
                <button type="button" className="button primary" onClick={onExploreWork}>
                  Lihat Proyek <ArrowRight size={16} />
                </button>
                <a
                  className="button secondary"
                  href="/cv/Arjun-Sujarwo-CV.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Download size={15} /> Unduh CV
                </a>
                <button
                  type="button"
                  className="audio-strip"
                  onClick={onToggleAudio}
                  aria-label={isPlaying ? "Jeda audio perkenalan" : "Putar audio perkenalan"}
                >
                  {isPlaying ? <Pause size={14} /> : <AudioLines size={14} />}
                  <span>{isPlaying ? "JEDA PERKENALAN" : "DENGAR PERKENALAN"}</span>
                  <svg className={`waveform ${isPlaying ? "playing" : ""}`} viewBox="0 0 50 20" aria-hidden="true">
                    {[3, 7, 11, 15, 19, 15, 11, 7, 3].map((height, index) => (
                      <rect
                        key={index}
                        x={index * 5.5}
                        y={(20 - height) / 2}
                        width="2.5"
                        height={height}
                        rx="1"
                      />
                    ))}
                  </svg>
                </button>
                <audio ref={audioRef} src="/audio/micon.ogg" preload="none" onEnded={onAudioEnded} />
              </div>
            </div>

            <motion.aside
              className="player-card"
              data-inspect-label="KOMPONEN: PLAYER_CARD / ATRIBUT: 5"
              whileHover={{ scale: 1.01, y: -2 }}
              transition={hardwareSpring}
            >
              <div className="player-head">
                <img
                  src="/images/profile/profil1.webp"
                  alt="Foto profil Arjun Sujarwo"
                  width={58}
                  height={58}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
                <div>
                  <span>KARTU PROFIL • TAHAP 01</span>
                  <h3>{profile.name}</h3>
                  <p>{profile.headline}</p>
                </div>
                <span className="level-tag">LV. 05</span>
              </div>

              <SkillRadar />

              <div className="player-facts">
                {overviewSpecs.map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="player-status">
                <span>KETERSEDIAAN</span>
                <strong>{profile.availability}</strong>
              </div>

              <BonusGame
                dark={dark}
                sfxEnabled={sfxEnabled}
                onToggleSfx={onToggleSfx}
                playSound={playSound}
                onModalChange={onGameModalChange}
              />
            </motion.aside>
          </div>

          <div className="cover-metrics" data-inspect-label="KOMPONEN: HERO_STATS | UAT: 100%">
            {overviewMetrics.map(([value, label, detail]) => (
              <div key={value}>
                <strong>{value}</strong>
                <span>{label}</span>
                <small>{detail}</small>
              </div>
            ))}
          </div>
          <div className="cover-footline">
            <span>SISTEM INFORMASI • UBSI</span>
            <span>PORTOFOLIO / 2026</span>
          </div>
        </div>
      </div>
    </section>
  );
}
