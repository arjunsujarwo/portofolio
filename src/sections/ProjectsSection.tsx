import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, RefreshCw, RotateCcw, Search } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { ProjectCard } from "../components/ProjectCard";
import { FEATURED_PROJECTS, projectVerification } from "../data/portfolio";
import { type GitHubRepository, type RepoSource } from "../lib/github";
import {
  hardwareSpring,
  makeFeaturedCard,
  makeRepositoryCard,
  sortProjectCards,
  type ProjectCardData,
  type ProjectCategory,
  type ProjectSort,
} from "../utils/projectHelpers";

interface ProjectsSectionProps {
  chapterLabel: ReactNode;
  repositories: GitHubRepository[];
  repoSource: RepoSource | "loading";
  isRepoSyncing: boolean;
  onRefreshRepos: () => void;
  onOpenProject: (project: ProjectCardData, trigger: HTMLButtonElement) => void;
}

const CATEGORY_TABS: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "SEMUA" },
  { id: "featured", label: `UNGGULAN (${FEATURED_PROJECTS.length})` },
  { id: "repos", label: "REPO GITHUB" },
];

export function ProjectsSection({
  chapterLabel,
  repositories,
  repoSource,
  isRepoSyncing,
  onRefreshRepos,
  onOpenProject,
}: ProjectsSectionProps) {
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>("all");
  const [languageFilter, setLanguageFilter] = useState("Semua");
  const [projectQuery, setProjectQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [projectSort, setProjectSort] = useState<ProjectSort>("featured");
  const [showMoreRepos, setShowMoreRepos] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(projectQuery.trim().toLowerCase()), 150);
    return () => window.clearTimeout(timeout);
  }, [projectQuery]);

  const languages = useMemo(
    () =>
      [
        ...new Set(
          repositories
            .map((repo) => repo.language)
            .filter((language): language is string => Boolean(language)),
        ),
      ].sort((a, b) => a.localeCompare(b)),
    [repositories],
  );

  // If language list shrinks after refresh and the active filter no longer exists, fall back cleanly
  const effectiveLanguage =
    languageFilter === "Semua" || languages.includes(languageFilter) ? languageFilter : "Semua";

  const { filteredFeaturedCards, filteredRepositoryCards } = useMemo(() => {
    const featured = FEATURED_PROJECTS.map((project, index) =>
      makeFeaturedCard(project, index, repositories),
    );
    const additional = repositories
      .filter(
        (repo) =>
          !FEATURED_PROJECTS.some((project) =>
            project.repoMatch.some((match) => repo.name.toLowerCase().includes(match.toLowerCase())),
          ),
      )
      .map(makeRepositoryCard);

    const matchesFilter = (project: ProjectCardData) => {
      if (effectiveLanguage !== "Semua" && project.repo?.language !== effectiveLanguage) return false;
      if (!debouncedQuery) return true;
      const searchable = [
        project.title,
        project.repo?.name,
        project.summary,
        project.description,
        ...project.stack,
        ...(project.repo?.topics ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(debouncedQuery);
    };

    const effectiveSort: ProjectSort =
      projectCategory === "repos" && projectSort === "featured" ? "updated" : projectSort;

    return {
      filteredFeaturedCards: sortProjectCards(featured.filter(matchesFilter), effectiveSort),
      filteredRepositoryCards: sortProjectCards(additional.filter(matchesFilter), effectiveSort),
    };
  }, [debouncedQuery, effectiveLanguage, projectCategory, projectSort, repositories]);

  const visibleRepositoryCards = showMoreRepos
    ? filteredRepositoryCards
    : filteredRepositoryCards.slice(0, 6);
  const hiddenRepositoryCount = Math.max(
    0,
    filteredRepositoryCards.length - visibleRepositoryCards.length,
  );
  const hasActiveFilters =
    effectiveLanguage !== "Semua" || projectQuery.trim().length > 0 || projectCategory !== "all";

  const resetFilters = () => {
    setProjectCategory("all");
    setLanguageFilter("Semua");
    setProjectQuery("");
    setDebouncedQuery("");
    setProjectSort("featured");
    setShowMoreRepos(false);
  };

  const handleCategoryKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const nextIndex = (index + (event.key === "ArrowRight" ? 1 : -1) + CATEGORY_TABS.length) % CATEGORY_TABS.length;
      setProjectCategory(CATEGORY_TABS[nextIndex].id);
      setShowMoreRepos(false);
    }
  };

  const repoStatusLabel =
    repoSource === "live"
      ? "SINKRON LIVE"
      : repoSource === "cached"
        ? "DATA CACHE"
        : repoSource === "rate-limited"
          ? "BATAS API GITHUB"
          : repoSource === "offline"
            ? "MODE OFFLINE"
            : "MENYINKRONKAN";

  const emptyRepoMessage =
    repoSource === "rate-limited"
      ? "Batas permintaan GitHub API tercapai (maks. 60/jam). Coba lagi beberapa saat atau lihat proyek unggulan."
      : repoSource === "offline"
        ? "GitHub sedang tidak tersedia; proyek unggulan tetap dapat dijelajahi."
        : "Tidak ada repository yang cocok dengan filter ini.";

  const displayedSortValue: ProjectSort =
    projectCategory === "repos" && projectSort === "featured" ? "updated" : projectSort;

  return (
    <section id="projects" className="slide">
      <div className="slide-scroll" data-chapter-scroll>
        <div className="slide-inner editorial-inner">
          {chapterLabel}
          <div className="section-heading">
            <span>04 / KARYA TERPILIH</span>
            <h2>Proyek terpilih</h2>
            <p>Studi kasus proyek, fokus pemeriksaan sistem, dan repository publik.</p>
          </div>

          <div
            className="project-explorer"
            data-inspect-label="KOMPONEN: HYBRID_PROJECT_INDEX / KURASI + GITHUB_API"
          >
            <div className="project-sync-row">
              <div className={`repo-sync-badge repo-sync-${repoSource}`} aria-live="polite">
                <span className="repo-sync-indicator" />
                <strong>
                  {repoStatusLabel} • {repositories.length} REPO
                </strong>
              </div>
              <button
                type="button"
                className="repo-refresh"
                onClick={onRefreshRepos}
                disabled={isRepoSyncing}
                aria-label="Muat ulang repository GitHub"
              >
                <RefreshCw size={14} className={isRepoSyncing ? "repo-refreshing" : ""} /> MUAT ULANG
              </button>
              <span className="repo-cache-note">API PUBLIK / CACHE 60 MENIT</span>
            </div>

            <div className="project-category-tabs" role="tablist" aria-label="Kategori proyek">
              {CATEGORY_TABS.map((tab, index) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={projectCategory === tab.id}
                  className={projectCategory === tab.id ? "active" : ""}
                  onClick={() => {
                    setProjectCategory(tab.id);
                    setShowMoreRepos(false);
                  }}
                  onKeyDown={(event) => handleCategoryKeyDown(event, index)}
                >
                  {tab.label}
                  {projectCategory === tab.id && (
                    <motion.i layoutId="project-category-indicator" transition={hardwareSpring} />
                  )}
                </button>
              ))}
            </div>

            <div className="project-filter-row">
              <div className="project-language-tabs" aria-label="Filter berdasarkan bahasa pemrograman">
                {["Semua", ...languages].map((language) => (
                  <button
                    key={language}
                    type="button"
                    className={effectiveLanguage === language ? "active" : ""}
                    aria-pressed={effectiveLanguage === language}
                    onClick={() => {
                      setLanguageFilter(language);
                      setShowMoreRepos(false);
                    }}
                  >
                    {language}
                  </button>
                ))}
              </div>

              <div className="project-search-sort">
                <label className="project-search">
                  <Search size={14} />
                  <input
                    type="search"
                    value={projectQuery}
                    onChange={(event) => {
                      setProjectQuery(event.target.value);
                      setShowMoreRepos(false);
                    }}
                    placeholder="Cari proyek..."
                    aria-label="Cari nama proyek, deskripsi, teknologi, dan topik"
                  />
                </label>
                <label className="project-sort">
                  URUTKAN
                  <select
                    value={displayedSortValue}
                    onChange={(event) => setProjectSort(event.target.value as ProjectSort)}
                    aria-label="Urutkan proyek"
                  >
                    {projectCategory !== "repos" && (
                      <option value="featured">Unggulan Dulu</option>
                    )}
                    <option value="updated">Terbaru Diperbarui</option>
                    <option value="stars">Bintang Terbanyak</option>
                  </select>
                </label>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="project-active-filter-bar">
                <span>Filter aktif diterapkan</span>
                <button type="button" className="reset-filter-btn" onClick={resetFilters}>
                  <RotateCcw size={12} /> Reset Filter
                </button>
              </div>
            )}

            {projectCategory !== "repos" && (
              <section className="project-result-section" aria-labelledby="featured-heading">
                <div className="project-result-heading">
                  <h3 id="featured-heading">01 / PROYEK UNGGULAN</h3>
                  <span>{filteredFeaturedCards.length} DITAMPILKAN</span>
                </div>
                {filteredFeaturedCards.length > 0 ? (
                  <div className="project-grid">
                    <AnimatePresence initial={false} mode="popLayout">
                      {filteredFeaturedCards.map((project) => (
                        <ProjectCard key={project.id} project={project} onOpen={onOpenProject} />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="repo-empty-state">
                    <p>Tidak ada proyek unggulan yang cocok dengan filter ini.</p>
                    <button type="button" className="reset-filter-btn" onClick={resetFilters}>
                      <RotateCcw size={12} /> Reset Filter
                    </button>
                  </div>
                )}
              </section>
            )}

            {projectCategory !== "featured" && (
              <section className="project-result-section" aria-labelledby="github-repos-heading">
                <div className="project-result-heading">
                  <h3 id="github-repos-heading">02 / REPOSITORY GITHUB</h3>
                  <span>{filteredRepositoryCards.length} TAMBAHAN</span>
                </div>
                {isRepoSyncing && repositories.length === 0 ? (
                  <div
                    className="project-grid repo-skeleton-grid"
                    aria-label="Memuat repository GitHub"
                    aria-busy="true"
                  >
                    {[0, 1, 2].map((item) => (
                      <div className="repo-skeleton" key={item}>
                        <span />
                        <i />
                        <i />
                        <i />
                      </div>
                    ))}
                  </div>
                ) : visibleRepositoryCards.length > 0 ? (
                  <div className="project-grid">
                    <AnimatePresence initial={false} mode="popLayout">
                      {visibleRepositoryCards.map((project) => (
                        <ProjectCard key={project.id} project={project} onOpen={onOpenProject} />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="repo-empty-state">
                    <p>{emptyRepoMessage}</p>
                    {hasActiveFilters && (
                      <button type="button" className="reset-filter-btn" onClick={resetFilters}>
                        <RotateCcw size={12} /> Reset Filter
                      </button>
                    )}
                  </div>
                )}

                {filteredRepositoryCards.length > 6 && (
                  <div className="repo-pagination-actions">
                    {hiddenRepositoryCount > 0 ? (
                      <button
                        type="button"
                        className="show-more-repos"
                        onClick={() => setShowMoreRepos(true)}
                      >
                        TAMPILKAN LEBIH BANYAK (+{hiddenRepositoryCount})
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="show-more-repos"
                        onClick={() => setShowMoreRepos(false)}
                      >
                        SEMBUNYIKAN REPO TAMBAHAN
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>

          <div className="work-verification">
            <span>VERIFIKASI / HKI</span>
            <strong>{projectVerification.number}</strong>
            <a href={projectVerification.documentUrl} target="_blank" rel="noreferrer">
              PDF <ExternalLink size={13} />
            </a>
            <a href={projectVerification.verifyUrl} target="_blank" rel="noreferrer">
              VERIFIKASI <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
