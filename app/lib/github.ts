const API = "https://api.github.com";
const HEADERS = { Accept: "application/vnd.github+json" };

export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  followers: number;
  following: number;
  location: string | null;
  created_at: string;
  public_repos: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  topics: string[];
  html_url: string;
  fork: boolean;
  owner: { login: string };
}

export async function fetchUser(username: string): Promise<GitHubUser> {
  const res = await fetch(`${API}/users/${username}`, { headers: HEADERS });
  if (!res.ok)
    throw new Error(res.status === 404 ? `User "${username}" not found` : "GitHub API error");
  return res.json();
}

export async function fetchUserRepos(username: string, page: number): Promise<GitHubRepo[]> {
  const res = await fetch(
    `${API}/users/${username}/repos?per_page=10&page=${page}&sort=updated&direction=desc`,
    { headers: HEADERS }
  );
  if (!res.ok) throw new Error("Failed to fetch repositories");
  return res.json();
}

export async function fetchRepo(owner: string, name: string): Promise<GitHubRepo> {
  const res = await fetch(`${API}/repos/${owner}/${name}`, { headers: HEADERS });
  if (!res.ok) throw new Error("Repository not found");
  return res.json();
}

export async function fetchRepoReadme(owner: string, name: string): Promise<string> {
  const res = await fetch(`${API}/repos/${owner}/${name}/readme`, {
    headers: { ...HEADERS, Accept: "application/vnd.github.raw+json" },
  });
  if (!res.ok) return "";
  return res.text();
}

export function formatUpdatedAt(dateString: string): string {
  const days = Math.floor((Date.now() - new Date(dateString).getTime()) / 86_400_000);
  if (days === 0) return "Updated today";
  if (days === 1) return "Updated yesterday";
  if (days < 7) return `Updated ${days} days ago`;
  if (days < 14) return "Updated last week";
  if (days < 30) return `Updated ${Math.floor(days / 7)} weeks ago`;
  if (days < 60) return "Updated last month";
  return `Updated ${Math.floor(days / 30)} months ago`;
}

export function getInitials(name: string | null, login: string): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name[0].toUpperCase();
  }
  return login.slice(0, 2).toUpperCase();
}

export function formatJoinDate(dateString: string): string {
  return (
    "Joined " +
    new Date(dateString).toLocaleDateString("en-US", { month: "long", year: "numeric" })
  );
}
