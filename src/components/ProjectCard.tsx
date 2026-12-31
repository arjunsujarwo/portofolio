import { motion } from "framer-motion";
import { Clock3, Code2, GitFork, Star } from "lucide-react";
import { formatRepoMonth, hardwareSpring, type ProjectCardData } from "../utils/projectHelpers";

interface ProjectCardProps {
  project: ProjectCardData;
  onOpen: (project: ProjectCardData, trigger: HTMLButtonElement) => void;
}

export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  const sourceLabel = project.repo ? "SRC: GITHUB_API" : "SRC: KURASI";
  const updatedLabel = project.repo?.updated_at.slice(0, 7) ?? project.period;
  const visibleTags = (
    project.kind === "featured"
      ? project.stack
      : [project.repo?.language, ...project.stack].filter((tag): tag is string => Boolean(tag))
  ).slice(0, 5);

  return (
    <motion.article
      className={`project-card ${project.kind === "featured" ? "featured-project-card" : "repository-card"}`}
      layout="position"
      data-inspect-label={`${sourceLabel} • DIPERBARUI: ${updatedLabel}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 5 }}
      transition={hardwareSpring}
    >
      <button
        type="button"
        className="project-card-trigger"
        onClick={(event) => onOpen(project, event.currentTarget)}
      >
        <span className="project-card-cover">
          {project.image ? (
            <img
              src={project.image}
              alt={project.imageAlt ?? `Pratinjau ${project.title}`}
              loading="lazy"
              decoding="async"
            />
          ) : project.repo ? (
            <span className="repo-card-glyph" aria-hidden="true">
              <Code2 size={34} />
              <small>{project.repo.language ?? "REPOSITORY PUBLIK"}</small>
            </span>
          ) : (
            <span className="thumb-diagram" aria-hidden="true">
              {project.flow.slice(0, 3).map((step, index) => (
                <span key={step}>
                  {String(index + 1).padStart(2, "0")} / {step}
                </span>
              ))}
            </span>
          )}
          <span className="project-card-number">
            {project.kind === "featured" ? `UNGGULAN / ${project.number}` : "GITHUB / REPO"}
          </span>
          {project.badges.length > 0 && (
            <span className="project-card-stamps">
              {project.badges.slice(0, 2).map((badge) => (
                <span className="project-card-stamp" key={badge}>
                  {badge}
                </span>
              ))}
            </span>
          )}
        </span>

        <span className="project-card-content">
          <span className="project-card-meta">
            <span>
              {project.role} • {project.period}
            </span>
            {project.repo && (
              <span className="project-card-stats" aria-label={`${project.repo.stargazers_count} bintang, ${project.repo.forks_count} fork`}>
                <Star size={12} /> {project.repo.stargazers_count}
                <GitFork size={12} /> {project.repo.forks_count}
              </span>
            )}
          </span>
          <strong className="project-card-title">{project.title}</strong>
          <span className="project-card-description">{project.summary}</span>
          {visibleTags.length > 0 && (
            <span className="project-card-tags">
              {visibleTags.map((tag) => (
                <em key={tag}>{tag}</em>
              ))}
            </span>
          )}
          <span className="project-card-footer">
            <span>{project.repo?.language ?? project.badge}</span>
            {project.repo && (
              <span>
                <Clock3 size={12} /> {formatRepoMonth(project.repo.updated_at)}
              </span>
            )}
            {project.kind === "featured" && <span className="project-card-cta">DETAIL →</span>}
          </span>
        </span>
      </button>
    </motion.article>
  );
}
