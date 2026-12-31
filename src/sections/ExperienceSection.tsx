import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { type ReactNode } from "react";
import { experiences } from "../data/portfolio";
import { hardwareSpring } from "../utils/projectHelpers";

interface ExperienceSectionProps {
  chapterLabel: ReactNode;
  expandedQuest: number | null;
  onToggleQuest: (index: number | null) => void;
}

export function ExperienceSection({
  chapterLabel,
  expandedQuest,
  onToggleQuest,
}: ExperienceSectionProps) {
  return (
    <section id="experience" className="slide">
      <div className="slide-scroll" data-chapter-scroll>
        <div className="slide-inner editorial-inner">
          {chapterLabel}
          <div className="section-heading">
            <span>02 / PENGALAMAN</span>
            <h2>Pengalaman kerja</h2>
            <p>Riwayat profesional, diurutkan dari yang terbaru.</p>
          </div>

          <div className="quest-log" data-inspect-label="KOMPONEN: QUEST_LOG / STATUS: TERVERIFIKASI">
            {experiences.map((experience, index) => {
              const expanded = index === expandedQuest;
              return (
                <motion.article
                  className={`quest-card ${expanded ? "expanded" : ""}`}
                  key={experience.id}
                  layout
                  transition={hardwareSpring}
                >
                  <button
                    type="button"
                    className="quest-trigger"
                    onClick={() => onToggleQuest(expanded ? null : index)}
                    aria-expanded={expanded}
                  >
                    <span className="quest-number">MISI 0{index + 1}</span>
                    <span className="quest-title">
                      <strong>{experience.company}</strong>
                      <small>
                        {experience.position} • {experience.period}
                      </small>
                    </span>
                    <span className="quest-result">{experience.inspectionStatus}</span>
                    <motion.span
                      className="quest-chevron"
                      animate={{ rotate: expanded ? 180 : 0 }}
                      transition={hardwareSpring}
                    >
                      <ChevronDown size={17} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        className="quest-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={hardwareSpring}
                      >
                        <p>{experience.highlight}</p>
                        <div className="quest-columns">
                          <ul className="quest-checklist">
                            {experience.responsibilities.map((task) => (
                              <li key={task}>
                                <CheckCircle2 size={15} />
                                <span>{task}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="quest-badges">
                            <span>KEAHLIAN TERVERIFIKASI</span>
                            <div>
                              {experience.techBadges.map((badge) => (
                                <em key={badge}>{badge}</em>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
