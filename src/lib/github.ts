export const GITHUB_REPOS_ENDPOINT =
  "https://api.github.com/users/arjunsujarwo/repos?sort=updated&per_page=100";
export const GITHUB_REPOS_CACHE_KEY = "arjun_gh_repos_v1";
export const GITHUB_REPOS_CACHE_TTL = 60 * 60 * 1000;
export const EXCLUDE_REPOS: string[] = ["portofolio"];

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  homepage: string | null;
  updated_at: string;
  default_branch: string;
  license: { name: string; spdx_id: string | null } | null;
}

export type RepoSource = "live" | "cached" | "rate-limited" | "offline";

export interface GitHubReposResult {
  repos: GitHubRepository[];
  source: RepoSource;
}

interface RepositoryCache {
  savedAt: number;
  repos: GitHubRepository[];
}

function isGitHubRepository(value: unknown): value is GitHubRepository {
  if (typeof value !== "object" || value === null) return false;
  const repo = value as Partial<GitHubRepository>;
  return (
    typeof repo.id === "number" &&
    typeof repo.name === "string" &&
    typeof repo.full_name === "string" &&
    typeof repo.html_url === "string" &&
    (repo.description === null || typeof repo.description === "string") &&
    typeof repo.fork === "boolean" &&
    typeof repo.archived === "boolean" &&
    typeof repo.stargazers_count === "number" &&
    typeof repo.forks_count === "number" &&
    (repo.language === null || typeof repo.language === "string") &&
    Array.isArray(repo.topics) &&
    (repo.homepage === null || typeof repo.homepage === "string") &&
    typeof repo.updated_at === "string" &&
    typeof repo.default_branch === "string"
  );
}

function normalizeRepoName(name: string) {
  return name.trim().toLowerCase();
}

export function filterPublicRepositories(repos: GitHubRepository[]) {
  const excluded = new Set(EXCLUDE_REPOS.map(normalizeRepoName));
  return repos.filter(
    (repo) =>
      !repo.fork &&
      !repo.archived &&
      normalizeRepoName(repo.name) !== "arjunsujarwo" &&
      !excluded.has(normalizeRepoName(repo.name)),
  );
}

function readCache(): RepositoryCache | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(GITHUB_REPOS_CACHE_KEY);
    if (!stored) return null;
    const cached: unknown = JSON.parse(stored);
    if (typeof cached !== "object" || cached === null) return null;
    const record = cached as Partial<RepositoryCache>;
    const savedAt = record.savedAt;
    if (typeof savedAt !== "number" || !Number.isFinite(savedAt) || !Array.isArray(record.repos)) {
      return null;
    }
    const repos = record.repos.filter(isGitHubRepository);
    return { savedAt, repos: filterPublicRepositories(repos) };
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) return null;
    throw error;
  }
}

function writeCache(repos: GitHubRepository[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GITHUB_REPOS_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), repos }),
    );
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
  }
}

function fallbackResult(cache: RepositoryCache | null, sourceOverride?: RepoSource): GitHubReposResult {
  if (sourceOverride === "rate-limited") {
    return { repos: cache?.repos ?? [], source: "rate-limited" };
  }
  return cache?.repos.length
    ? { repos: cache.repos, source: "cached" }
    : { repos: [], source: "offline" };
}

export async function fetchGitHubRepositories(forceRefresh = false): Promise<GitHubReposResult> {
  const cached = readCache();
  if (!forceRefresh && cached && Date.now() - cached.savedAt < GITHUB_REPOS_CACHE_TTL) {
    return { repos: cached.repos, source: "cached" };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(GITHUB_REPOS_ENDPOINT, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
    if (!response.ok) {
      const isRateLimited =
        response.status === 429 ||
        (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0");
      return fallbackResult(cached, isRateLimited ? "rate-limited" : undefined);
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return fallbackResult(cached);
    const repos = filterPublicRepositories(payload.filter(isGitHubRepository));
    writeCache(repos);
    return { repos, source: "live" };
  } catch (error) {
    if (error instanceof TypeError || error instanceof DOMException || error instanceof SyntaxError) {
      return fallbackResult(cached);
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function validHomepage(homepage: string | null) {
  if (!homepage) return null;
  try {
    const url = new URL(homepage);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}
