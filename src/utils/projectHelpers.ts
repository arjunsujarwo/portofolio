import { type FeaturedProject } from "../data/portfolio";
import { type GitHubRepository } from "../lib/github";

export type ProjectCategory = "all" | "featured" | "repos";
export type ProjectSort = "featured" | "updated" | "stars";
export type DrawerTab = "overview" | "notes";

export interface ProjectCardData {
  id: string;
  number: string;
  kind: "featured" | "repo";
  title: string;
  role: string;
  period: string;
  sortDate: number;
  badge: string;
  badges: string[];
  summary: string;
  description: string;
  stack: string[];
  features: string[];
  flow: string[];
  qaFocus: string[];
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  repo: GitHubRepository | null;
  featured: FeaturedProject | null;
  fallbackRepoUrl?: string;
  fallbackDemoUrl?: string;
}

export const hardwareSpring = {
  type: "spring" as const,
  stiffness: 300,
  damping: 28,
  mass: 0.8,
};

const repositoryPlaceholderDescription = "Repository publik GitHub tanpa deskripsi.";

export function matchesFeaturedProject(repo: GitHubRepository, project: FeaturedProject) {
  const normalizedName = repo.name.toLowerCase();
  return project.repoMatch.some((match) => normalizedName.includes(match.toLowerCase()));
}

export function formatRepoMonth(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" }).format(parsed);
}

export function formatRepoTitle(name: string) {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

export function makeFeaturedCard(
  project: FeaturedProject,
  index: number,
  repos: GitHubRepository[],
): ProjectCardData {
  const repo = repos.find((candidate) => matchesFeaturedProject(candidate, project)) ?? null;
  const repoUpdated = Date.parse(repo?.updated_at ?? "");
  const fallbackUpdated = Date.parse(project.sortDate);
  return {
    id: project.id,
    number: String(index + 1).padStart(2, "0"),
    kind: "featured",
    title: project.title,
    role: project.role,
    period: project.date,
    sortDate: Number.isFinite(repoUpdated) ? repoUpdated : Number.isFinite(fallbackUpdated) ? fallbackUpdated : 0,
    badge: project.badge,
    badges: project.badges,
    summary: project.summary,
    description: project.description,
    stack: project.stack,
    features: project.features,
    flow: project.flow,
    qaFocus: project.qaFocus,
    image: project.image,
    imageAlt: project.imageAlt,
    imageCaption: project.imageCaption,
    repo,
    featured: project,
    fallbackRepoUrl: project.repoUrl ?? project.github,
    fallbackDemoUrl: project.demo,
  };
}

export function makeRepositoryCard(repo: GitHubRepository): ProjectCardData {
  const description = repo.description?.trim() || repositoryPlaceholderDescription;
  return {
    id: `repo-${repo.id}`,
    number: "GH",
    kind: "repo",
    title: formatRepoTitle(repo.name),
    role: "Repository GitHub",
    period: formatRepoMonth(repo.updated_at),
    sortDate: Date.parse(repo.updated_at) || 0,
    badge: repo.language ?? "GitHub",
    badges: repo.language ? [repo.language] : ["Repository"],
    summary: description,
    description,
    stack: repo.topics,
    features: [],
    flow: [],
    qaFocus: [],
    repo,
    featured: null,
  };
}

export function sortProjectCards(items: ProjectCardData[], sortBy: ProjectSort) {
  return [...items].sort((a, b) => {
    if (sortBy === "updated") {
      return b.sortDate - a.sortDate;
    }
    if (sortBy === "stars") {
      const starsA = a.repo?.stargazers_count ?? 0;
      const starsB = b.repo?.stargazers_count ?? 0;
      if (starsA !== starsB) return starsB - starsA;
      return b.sortDate - a.sortDate;
    }
    if (a.kind !== b.kind) return a.kind === "featured" ? -1 : 1;
    return 0;
  });
}
