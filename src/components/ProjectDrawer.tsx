import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock3, Code2, ExternalLink, GitFork, Star, X } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef } from "react";
import { validHomepage } from "../lib/github";
import {
  formatRepoMonth,
  hardwareSpring,
  type DrawerTab,
  type ProjectCardData,
} from "../utils/projectHelpers";

interface ProjectDrawerProps {
  project: ProjectCardData | null;
  activeTab: DrawerTab;
  onChangeTab: (tab: DrawerTab) => void;
  onClose: () => void;
  triggerRef: React.MutableRefObject<HTMLButtonElement | null>;
}

const DRAWER_TABS: { id: DrawerTab; label: string }[] = [
  { id: "overview", label: "RINGKASAN & STACK" },
  { id: "notes", label: "QA & CATATAN" },
];

export function ProjectDrawer({
  project,
  activeTab,
  onChangeTab,
  onClose,
  triggerRef,
}: ProjectDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const previousOverflow = document.body.style.overflow;
    const drawer = drawerRef.current;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !drawer) return;

      const focusable = [
        ...drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        drawer.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    const triggerEl = triggerRef.current;
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      if (triggerEl?.isConnected) triggerEl.focus();
    };
  }, [onClose, project, triggerRef]);

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const nextIndex = (index + (event.key === "ArrowRight" ? 1 : -1) + DRAWER_TABS.length) % DRAWER_TABS.length;
      onChangeTab(DRAWER_TABS[nextIndex].id);
    }
  };

  const activeHomepage = validHomepage(project?.repo?.homepage ?? null);
  const activeRepoUrl = project?.repo?.html_url ?? project?.fallbackRepoUrl;
  const activeDemoUrl = activeHomepage ?? project?.fallbackDemoUrl;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.aside
            ref={drawerRef}
            className="case-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease: [0.19, 1, 0.22, 1] }}
          >
            <button
              ref={closeButtonRef}
              type="button"
              className="drawer-close"
              onClick={onClose}
              aria-label="Tutup detail studi kasus"
            >
              <X size={18} />
            </button>

            <div className="drawer-heading">
              <span>
                {project.kind === "featured" ? `UNGGULAN / ${project.number}` : "REPOSITORY GITHUB"}
              </span>
              <em>{project.repo ? "METADATA LIVE GITHUB" : "DATA KURASI"}</em>
            </div>

            <h2 id="case-title">{project.title}</h2>
            <p className="drawer-summary">
              {project.role} • {project.period} • {project.badges.join(" • ")}
            </p>

            <div className="drawer-tabs" role="tablist" aria-label="Detail studi kasus">
              {DRAWER_TABS.map((tab, index) => (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? "active" : ""}
                  onClick={() => onChangeTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${project.id}-${activeTab}`}
                className="drawer-tab-content"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                transition={hardwareSpring}
              >
                {activeTab === "overview" ? (
                  <>
                    <p>{project.description}</p>
                    {project.image && (
                      <figure className="drawer-figure">
                        <div className="drawer-preview">
                          <img src={project.image} alt={project.imageAlt ?? `Pratinjau ${project.title}`} />
                        </div>
                        {project.imageCaption && <figcaption>{project.imageCaption}</figcaption>}
                      </figure>
                    )}

                    {project.repo && (
                      <div className="repo-metrics">
                        <div>
                          <Star size={14} />
                          <strong>{project.repo.stargazers_count}</strong>
                          <span>BINTANG</span>
                        </div>
                        <div>
                          <GitFork size={14} />
                          <strong>{project.repo.forks_count}</strong>
                          <span>FORK</span>
                        </div>
                        <div>
                          <Code2 size={14} />
                          <strong>{project.repo.language ?? "—"}</strong>
                          <span>BAHASA</span>
                        </div>
                        <div>
                          <Clock3 size={14} />
                          <strong>{formatRepoMonth(project.repo.updated_at)}</strong>
                          <span>UPDATE</span>
                        </div>
                      </div>
                    )}

                    {project.stack.length > 0 && (
                      <>
                        <h3>Teknologi</h3>
                        <div className="drawer-tags">
                          {project.stack.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                      </>
                    )}

                    {project.repo && project.repo.topics.length > 0 && (
                      <>
                        <h3>Topik GitHub</h3>
                        <div className="drawer-tags">
                          {project.repo.topics.map((topic) => (
                            <span key={topic}>{topic}</span>
                          ))}
                        </div>
                      </>
                    )}

                    {project.featured && (
                      <>
                        <h3>Fitur utama</h3>
                        <ul className="feature-list">
                          {project.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    {project.featured?.hkiUrl && project.featured.verifyUrl && (
                      <div className="drawer-links">
                        <a href={project.featured.hkiUrl} target="_blank" rel="noreferrer">
                          SERTIFIKAT PDF <ExternalLink size={13} />
                        </a>
                        <a href={project.featured.verifyUrl} target="_blank" rel="noreferrer">
                          VERIFIKASI HKI {project.featured.hkiNumber ?? ""} <ExternalLink size={13} />
                        </a>
                      </div>
                    )}

                    {(activeRepoUrl || activeDemoUrl) && (
                      <div className="drawer-links">
                        {activeRepoUrl && (
                          <a href={activeRepoUrl} target="_blank" rel="noreferrer">
                            BUKA DI GITHUB <ExternalLink size={13} />
                          </a>
                        )}
                        {activeDemoUrl && (
                          <a href={activeDemoUrl} target="_blank" rel="noreferrer">
                            {activeHomepage ? "DEMO LANGSUNG" : "RILIS / DEMO"} <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {project.featured ? (
                      <>
                        <p className="flow-caption">ALUR SISTEM / LENSA PENGUJIAN QA</p>
                        <div className="flow-diagram">
                          {project.flow.map((step, index) => (
                            <div className="flow-step" key={step}>
                              <span>0{index + 1}</span>
                              <strong>{step}</strong>
                              {index < project.flow.length - 1 && <i />}
                            </div>
                          ))}
                        </div>
                        <h3>Fokus pengujian QA</h3>
                        <ul className="qa-list">
                          {project.qaFocus.map((item) => (
                            <li key={item}>
                              <Check size={14} />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="analysis-note">
                          Fokus pemeriksaan disajikan sebagai lensa analisis dan skenario uji yang relevan dengan alur proyek.
                        </p>
                      </>
                    ) : project.repo ? (
                      <>
                        <p className="flow-caption">METADATA REPOSITORY / PUBLIC API</p>
                        <div className="repo-metadata-list">
                          <div>
                            <span>REPOSITORY</span>
                            <strong>{project.repo.full_name}</strong>
                          </div>
                          <div>
                            <span>BRANCH UTAMA</span>
                            <strong>{project.repo.default_branch}</strong>
                          </div>
                          <div>
                            <span>LISENSI</span>
                            <strong>{project.repo.license?.name ?? "Tidak dicantumkan"}</strong>
                          </div>
                          <div>
                            <span>DIPERBARUI</span>
                            <strong>
                              {project.repo.updated_at.slice(0, 10)} • {formatRepoMonth(project.repo.updated_at)}
                            </strong>
                          </div>
                          <div>
                            <span>URL LIVE</span>
                            <strong>{validHomepage(project.repo.homepage) ? "Tersedia" : "Belum tersedia"}</strong>
                          </div>
                        </div>
                        <h3>Topik</h3>
                        <div className="drawer-tags">
                          {project.repo.topics.length ? (
                            project.repo.topics.map((topic) => <span key={topic}>{topic}</span>)
                          ) : (
                            <span>Belum ada topik</span>
                          )}
                        </div>
                      </>
                    ) : (
                      <p className="analysis-note">
                        Metadata repository belum tersedia. Informasi unggulan menggunakan data kurasi.
                      </p>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
