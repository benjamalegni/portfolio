import type { Project } from "@/types/project_type"

const GITHUB_API_BASE = "https://api.github.com"
export const githubUsername = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "benjamalegni"

function normalizeWorkerBase(): string | null {
  const base = process.env.NEXT_PUBLIC_PORTFOLIO_WORKER_URL
  if (!base) return null
  const trimmed = base.trim()
  if (!trimmed) return null
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed
}

const WORKER_BASE_URL = normalizeWorkerBase()

// The static export keeps a snapshot in case the browser cannot reach the worker.
function readWorker(url: URL) {
  return fetch(url, {
    cache: typeof window === "undefined" ? "force-cache" : "no-store",
    signal: AbortSignal.timeout(10000),
  })
}

async function fetchWorkerRepositories(username: string): Promise<Project[] | null> {
  if (!WORKER_BASE_URL) return null

  try {
    const url = new URL(`${WORKER_BASE_URL}/repos`)
    url.searchParams.set("username", username)
    const res = await readWorker(url)
    if (!res.ok) return null
    const data = (await res.json().catch(() => null)) as { projects?: Project[] } | null
    const projects = Array.isArray(data?.projects) ? (data!.projects as Project[]) : null
    if (!projects) return null
    return projects.map((project) => ({
      ...project,
      features: Array.isArray(project.features) ? project.features : [],
    }))
  } catch {
    return null
  }
}


export async function fetchUserRepos(username: string, _token?: string): Promise<Project[]> {
  const workerProjects = await fetchWorkerRepositories(username)
  if (workerProjects) return workerProjects
  throw new Error("Worker URL not configured or worker failed")
}

export type SimplifiedEvent = {
  type: string
  repoName: string
  repoUrl: string
  branch: string | null
  commits: number
  createdAt: string
}

export type WeeklyCommitActivity = {
  day: string
  date: string
  commits: number
}

export type CommitsResponse = {
  username: string
  totalCommits: number
  weeklyActivity?: WeeklyCommitActivity[]
  yearlyActivity?: Array<{ month: string; date: string; commits: number }>
  period?: 'week' | 'year'
}

// Fetch commits from worker (preferred, authenticated & accurate)
export async function fetchCommitsFromWorker(username: string, period: 'week' | 'year' = 'week'): Promise<CommitsResponse | null> {
  if (!WORKER_BASE_URL) {
    console.warn(`[GitHub Worker] WORKER_BASE_URL not configured`)
    return null
  }

  try {
    const url = new URL(`${WORKER_BASE_URL}/commits/${period}`)
    url.searchParams.set("username", username)
    const res = await readWorker(url)
    if (!res.ok) {
      console.warn(`[GitHub Worker] /commits/${period} returned ${res.status}`)
      return null
    }
    const data = (await res.json().catch(() => null)) as CommitsResponse | null
    if (!data || typeof data.totalCommits !== 'number') {
      console.warn(`[GitHub Worker] Invalid response format:`, data)
      return null
    }
    
    // Validate based on period
    if (period === 'week' && !Array.isArray(data.weeklyActivity)) {
      console.warn(`[GitHub Worker] Missing weeklyActivity in response`)
      return null
    }
    if (period === 'year' && !Array.isArray(data.yearlyActivity)) {
      console.warn(`[GitHub Worker] Missing yearlyActivity in response`)
      return null
    }
    
    console.log(`[GitHub Worker] Fetched commits (${period}): total=${data.totalCommits}`)
    return data
  } catch (err) {
    console.warn(`[GitHub Worker] Failed to fetch commits:`, err)
    return null
  }
}

export async function fetchUserEvents(username: string): Promise<SimplifiedEvent[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  }

  // Fetch multiple pages to get more events (last 300 events to ensure we cover 7 days)
  const allEvents: any[] = []
  
  for (let page = 1; page <= 3; page++) {
    const url = `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/events?per_page=100&page=${page}`
    const res = await fetch(url, { headers, cache: "no-store" })

    if (!res.ok) {
      if (res.status === 403) {
        // Throw a special error for rate limiting
        const error: any = new Error(`GitHub API rate limit exceeded (403)`)
        error.status = 403
        throw error
      }
      console.error(`[GitHub] Failed to fetch user events page ${page} (status ${res.status})`)
      break
    }

    const events = (await res.json()) as any[]
    console.log(`[GitHub] Fetched events page ${page}: ${events.length} items`)
    if (events.length === 0) break
    
    allEvents.push(...events)
    
    // If we have events older than 7 days, we can stop
    const oldestEvent = events[events.length - 1]
    const oldestDate = new Date(oldestEvent.created_at)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    if (oldestDate < sevenDaysAgo) break
  }

  const simplified = allEvents.map((e: any) => {
    const type: string = e.type
    const repoName: string = e.repo?.name || ""
    const repoUrl: string = repoName ? `https://github.com/${repoName}` : ""
    let branch: string | null = null
    let commits = 0
    if (type === "PushEvent") {
      branch = e.payload?.ref ? String(e.payload.ref).replace("refs/heads/", "") : null
      // Prefer GitHub numeric counters; fall back to commits array length
      const distinctSize = Number(e.payload?.distinct_size) || 0
      const totalSize = Number(e.payload?.size) || 0
      const commitsArrayLen = Array.isArray(e.payload?.commits) ? e.payload.commits.length : 0
      commits = distinctSize || totalSize || commitsArrayLen
    }
    return {
      type,
      repoName,
      repoUrl,
      branch,
      commits,
      createdAt: e.created_at || new Date().toISOString(),
    }
  })

  try {
    const pushCount = simplified.filter(e => e.type === "PushEvent").length
    const pushCommits = simplified.filter(e => e.type === "PushEvent").reduce((s, e) => s + (e.commits || 0), 0)
    console.log(`[GitHub] Total events: ${simplified.length}, push events: ${pushCount}, push commits (raw sum): ${pushCommits}`)
  } catch {}

  return simplified
}

//  function for top languages dashboard
export async function aggregateTopLanguages(
  username: string,
  repos: { name: string; owner?: { login?: string } }[],
): Promise<{ name: string; bytes: number }[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  }

  const totals: Record<string, number> = {}

  await Promise.all(
    repos.map(async (repo: any) => {
      const owner = repo.owner?.login || username
      try {
        const res = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo.name}/languages`, {
          headers,
          cache: "no-store",
        })
        if (!res.ok) return
        const data = (await res.json()) as Record<string, number>
        Object.entries<number>(data).forEach(([lang, bytes]) => {
          totals[lang] = (totals[lang] || 0) + bytes
        })
      } catch {
        // ignore
      }
    })
  )

  const out = Object.entries(totals)
    .map(([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes)
  return out
}

export function formatTimeAgo(isoDate: string): string {
  const d = new Date(isoDate)
  const diffMs = Date.now() - d.getTime()
  const minutes = Math.floor(diffMs / (60 * 1000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hours ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} days ago`
  const weeks = Math.floor(days / 7)
  return `${weeks} weeks ago`
} 
