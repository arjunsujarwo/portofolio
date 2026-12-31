import { AnimatePresence, MotionConfig, motion, useMotionValue, useScroll, useSpring } from "framer-motion";
import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { ProjectDrawer } from "./components/ProjectDrawer";
import { Topbar } from "./components/Topbar";
import { contact, slides, type SlideId } from "./data/portfolio";
import { useFrameRate } from "./hooks/useFrameRate";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { useUiSound } from "./hooks/useUiSound";
import { useViewport } from "./hooks/useViewport";
import { fetchGitHubRepositories, type GitHubRepository, type RepoSource } from "./lib/github";
import { ContactSection } from "./sections/ContactSection";
import { CredentialsSection } from "./sections/CredentialsSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { OverviewSection } from "./sections/OverviewSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { hardwareSpring, type DrawerTab, type ProjectCardData } from "./utils/projectHelpers";

function AppContent() {
  const isSlideMode = useMediaQuery("(min-width: 1024px) and (min-height: 760px)");
  const viewport = useViewport();
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, slides.findIndex(({ id }) => id === window.location.hash.slice(1))),
  );
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const [inspect, setInspect] = useState(false);
  const fps = useFrameRate(inspect);
  const [expandedQuest, setExpandedQuest] = useState<number | null>(0);
  const [selectedProject, setSelectedProject] = useState<ProjectCardData | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("overview");
  const [gameModalOpen, setGameModalOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [emailCopied, setEmailCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [inputLatency, setInputLatency] = useState(0);
  const [stageWidth, setStageWidth] = useState(() => Math.max(320, window.innerWidth - 54));
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [repoSource, setRepoSource] = useState<RepoSource | "loading">("loading");
  const [isRepoSyncing, setIsRepoSyncing] = useState(true);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const wheelLocked = useRef(false);
  const wheelTimerRef = useRef<number | null>(null);
  const swipeOrigin = useRef<{ x: number; y: number } | null>(null);
  const previousSlideMode = useRef(isSlideMode);
  const initialHash = useRef(window.location.hash.slice(1));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const projectTriggerRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  const pageProgress = useScroll().scrollYProgress;
  const progress = useSpring(useMotionValue(0), { stiffness: 120, damping: 28, mass: 0.4 });
  const playUiSound = useUiSound(sfxEnabled);

  const modalActive = selectedProject !== null || gameModalOpen;

  const showToast = useCallback((message: string, duration = 2200) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast("");
      toastTimerRef.current = null;
    }, duration);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    };
  }, []);

  // Measure actual stage width so horizontal slide transitions never bleed subpixels
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setStageWidth(width);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isSlideMode]);

  const syncPublicRepositories = useCallback(async (forceRefresh = false) => {
    setIsRepoSyncing(true);
    try {
      const result = await fetchGitHubRepositories(forceRefresh);
      setRepositories(result.repos);
      setRepoSource(result.source);
      if (forceRefresh && result.source === "rate-limited") {
        showToast("Batas permintaan GitHub API tercapai. Coba lagi nanti.", 2800);
      }
    } catch (error) {
      console.error("GitHub repositories could not be loaded", error);
      setRepoSource("offline");
    } finally {
      setIsRepoSyncing(false);
    }
  }, [showToast]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void syncPublicRepositories();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [syncPublicRepositories]);

  useEffect(() => {
    const unsubscribe = pageProgress.on("change", (value) => {
      if (!isSlideMode) progress.set(value);
    });
    return unsubscribe;
  }, [isSlideMode, pageProgress, progress]);

  useEffect(() => {
    if (isSlideMode) progress.set(activeIndex / (slides.length - 1));
  }, [activeIndex, isSlideMode, progress]);

  useEffect(() => {
    const index = slides.findIndex(({ id }) => id === initialHash.current);
    if (isSlideMode || index < 0) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(slides[index].id)?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isSlideMode]);

  useEffect(() => {
    if (previousSlideMode.current === isSlideMode) return;
    previousSlideMode.current = isSlideMode;
    if (isSlideMode) {
      window.scrollTo(0, 0);
      document.querySelectorAll<HTMLElement>(".slide-scroll").forEach((panel) => {
        panel.scrollTop = 0;
      });
      return;
    }
    const frame = requestAnimationFrame(() => {
      document.getElementById(slides[activeIndex].id)?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeIndex, isSlideMode]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#0e1a30" : "#f6f5f1");
  }, [dark]);

  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(slides.length - 1, index));
      setActiveIndex(next);
      const id = slides[next].id;
      history.replaceState(null, "", `#${id}`);
      if (!isSlideMode) {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [isSlideMode],
  );

  useEffect(() => {
    if (!isSlideMode) return;
    const onKey = (event: KeyboardEvent) => {
      if (modalActive) return;
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) {
        return;
      }
      if (event.key === "ArrowRight" || event.key === "ArrowDown") goTo(activeIndex + 1);
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") goTo(activeIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, goTo, isSlideMode, modalActive]);

  useEffect(() => {
    if (!isSlideMode) return;
    const onWheel = (event: WheelEvent) => {
      if (modalActive || Math.abs(event.deltaY) < 28 || wheelLocked.current) return;
      const scrollable =
        event.target instanceof Element ? event.target.closest<HTMLElement>(".slide-scroll") : null;
      if (scrollable && scrollable.scrollHeight > scrollable.clientHeight + 1) {
        const atTop = scrollable.scrollTop <= 0;
        const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 2;
        if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) return;
      }
      event.preventDefault();
      wheelLocked.current = true;
      goTo(activeIndex + (event.deltaY > 0 ? 1 : -1));
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        wheelLocked.current = false;
      }, 520);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [activeIndex, goTo, isSlideMode, modalActive]);

  useEffect(() => {
    if (isSlideMode) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const index = slides.findIndex(({ id }) => id === visible?.target.id);
        if (index >= 0) {
          setActiveIndex(index);
          history.replaceState(null, "", `#${slides[index].id}`);
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );
    slides.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [isSlideMode]);

  useEffect(() => {
    const onHash = () => {
      const index = slides.findIndex(({ id }) => id === window.location.hash.slice(1));
      if (index < 0) return;
      setActiveIndex(index);
      if (!isSlideMode) document.getElementById(slides[index].id)?.scrollIntoView({ block: "start" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [isSlideMode]);

  const captureInteraction = () => {
    if (!inspect) return;
    const startedAt = performance.now();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setInputLatency(Math.round(performance.now() - startedAt));
      }),
    );
  };

  const handlePointerOver = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
    const target = event.target.closest("button, a, [data-tactile]");
    if (!target || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return;
    playUiSound("hover");
  };

  const handleSwipeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (modalActive || event.pointerType === "mouse" || !(event.target instanceof Element)) return;
    if (event.target.closest(".fluid-nav, button, a, input, select, [role=tab], .bonus-stage")) return;
    swipeOrigin.current = { x: event.clientX, y: event.clientY };
  };

  const handleSwipeEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!swipeOrigin.current) return;
    const deltaX = event.clientX - swipeOrigin.current.x;
    const deltaY = event.clientY - swipeOrigin.current.y;
    swipeOrigin.current = null;
    if (Math.abs(deltaX) > 72 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      goTo(activeIndex + (deltaX < 0 ? 1 : -1));
    }
  };

  const copyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contact.email);
      } else {
        const helper = document.createElement("textarea");
        helper.value = contact.email;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      setEmailCopied(true);
      showToast("Email berhasil disalin", 2000);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => {
        setEmailCopied(false);
        copiedTimerRef.current = null;
      }, 2200);
    } catch (error) {
      console.error("Email could not be copied", error);
      showToast("Gagal menyalin email", 2400);
    }
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch((error: unknown) => {
        console.error("Introduction audio could not be played", error);
        setIsPlaying(false);
        showToast("Audio gagal diputar. Browser mungkin tidak mendukung format .ogg.", 3200);
      });
  };

  const openProject = useCallback((project: ProjectCardData, trigger: HTMLButtonElement) => {
    projectTriggerRef.current = trigger;
    setSelectedProject(project);
    setDrawerTab("overview");
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const chapterLabel = (id: SlideId, chapter: string) => (
    <div className="inspection-label" aria-hidden="true">
      <span>
        BAG_{chapter} • {id.toUpperCase()} • {isSlideMode ? "SLIDE" : "GULIR"}
      </span>
      {inspect && (
        <span>
          VIEWPORT: {viewport.width}×{viewport.height} • MODE: {isSlideMode ? "SLIDE" : "GULIR"}
        </span>
      )}
    </div>
  );

  return (
    <div
      className={`app-shell ${inspect ? "inspect-mode" : ""} ${isSlideMode ? "slide-mode" : "fluid-mode"}`}
      onPointerOverCapture={handlePointerOver}
      onClickCapture={(event) => {
        captureInteraction();
        if (
          event.target instanceof Element &&
          event.target.closest("button, a, [data-tactile]") &&
          !event.target.closest(".bonus-jump, .game-ctrl-btn")
        ) {
          playUiSound("click");
        }
      }}
    >
      <a className="skip-link" href="#main-content">
        Langsung ke konten utama
      </a>
      <motion.div className="progress-hairline" style={{ scaleX: progress }} />

      <Topbar
        activeIndex={activeIndex}
        isSlideMode={isSlideMode}
        inspect={inspect}
        sfxEnabled={sfxEnabled}
        dark={dark}
        onGoTo={goTo}
        onToggleInspect={() => setInspect((value) => !value)}
        onToggleSfx={() => setSfxEnabled((enabled) => !enabled)}
        onToggleTheme={() => setDark((value) => !value)}
      />

      {inspect && (
        <div className="viewport-strip" data-inspect-label="KOMPONEN: DIAGNOSTICS_BAR / LIVE">
          <span>DIAGNOSTIK: {fps || "—"} FPS</span>
          <span>LATENSI: {inputLatency || "—"}ms</span>
          <span>
            VIEWPORT: {viewport.width} × {viewport.height}
          </span>
          <span>MODE: {isSlideMode ? "SLIDE" : "GULIR"}</span>
          <span>HKI: TERCATAT</span>
        </div>
      )}

      {!isSlideMode && (
        <nav className="fluid-nav" aria-label="Navigasi bagian">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={index === activeIndex ? "active" : ""}
              onClick={() => goTo(index)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {slide.label}
            </button>
          ))}
        </nav>
      )}

      <div className="workspace">
        {isSlideMode && (
          <nav className="index-rail" aria-label="Indeks bagian">
            <span className="rail-caption">INDEKS</span>
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={index === activeIndex ? "active" : ""}
                onClick={() => goTo(index)}
                aria-label={`${String(index + 1).padStart(2, "0")} ${slide.label}`}
              >
                {String(index + 1).padStart(2, "0")}
              </button>
            ))}
            <span className="rail-total">0{slides.length}</span>
          </nav>
        )}

        <div
          ref={stageRef}
          className="stage-window"
          onPointerDownCapture={handleSwipeStart}
          onPointerUpCapture={handleSwipeEnd}
          onPointerCancelCapture={() => {
            swipeOrigin.current = null;
          }}
        >
          <motion.main
            id="main-content"
            className="deck"
            animate={{ x: isSlideMode ? -activeIndex * stageWidth : 0 }}
            transition={hardwareSpring}
          >
            <OverviewSection
              chapterLabel={chapterLabel("overview", "01")}
              dark={dark}
              sfxEnabled={sfxEnabled}
              isPlaying={isPlaying}
              audioRef={audioRef}
              onToggleAudio={toggleAudio}
              onAudioEnded={() => setIsPlaying(false)}
              onToggleSfx={() => setSfxEnabled((enabled) => !enabled)}
              playSound={playUiSound}
              onExploreWork={() => goTo(3)}
              onGameModalChange={setGameModalOpen}
            />

            <ExperienceSection
              chapterLabel={chapterLabel("experience", "02")}
              expandedQuest={expandedQuest}
              onToggleQuest={setExpandedQuest}
            />

            <SkillsSection chapterLabel={chapterLabel("skills", "03")} />

            <ProjectsSection
              chapterLabel={chapterLabel("projects", "04")}
              repositories={repositories}
              repoSource={repoSource}
              isRepoSyncing={isRepoSyncing}
              onRefreshRepos={() => void syncPublicRepositories(true)}
              onOpenProject={openProject}
            />

            <CredentialsSection chapterLabel={chapterLabel("credentials", "05")} />

            <ContactSection
              chapterLabel={chapterLabel("contact", "06")}
              emailCopied={emailCopied}
              onCopyEmail={() => void copyEmail()}
              onBackToCover={() => goTo(0)}
            />
          </motion.main>
        </div>

        {isSlideMode && (
          <div className="stage-controls">
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Bagian sebelumnya"
            >
              <ArrowLeft size={15} />
            </button>
            <span>
              {String(activeIndex + 1).padStart(2, "0")} <i>/</i> 0{slides.length}
            </span>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              disabled={activeIndex === slides.length - 1}
              aria-label="Bagian berikutnya"
            >
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>

      <ProjectDrawer
        project={selectedProject}
        activeTab={drawerTab}
        onChangeTab={setDrawerTab}
        onClose={closeProject}
        triggerRef={projectTriggerRef}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Check size={14} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppContent />
    </MotionConfig>
  );
}
