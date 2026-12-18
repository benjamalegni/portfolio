import { fetchUserRepos, fetchUserEvents, fetchCommitsFromWorker, aggregateTopLanguages, formatTimeAgo } from "@/lib/github"
import type { Project } from "@/types/project_type"

export type GithubSummary = {
  username: string
  totals: { totalRepos: number; totalStars: number }
  recentProjects: Array<{ name: string; description: string | null; tags: string[]; stars: number; language: string | null; lastUpdate: string }>
  weeklyActivity: Array<{ day: string; date: string; commits: number }>
  developmentActivity: Array<{ time: string; action: string; repo: string; branch: string | null; url: string }>
  topLanguages: Array<{ name: string; percentage: number }>
  streak: { current: number; longest: number }
  eventsError?: { status: number; message: string }
}

const PROGRAMMING_LANGUAGES = new Set([
  "Assembly",
  "Bash",
  "C",
  "C#",
  "C++",
  "Clojure",
  "Dart",
  "Elixir",
  "Erlang",
  "F#",
  "Go",
  "Groovy",
  "Haskell",
  "Java",
  "JavaScript",
  "Julia",
  "Kotlin",
  "Lua",
  "Objective-C",
  "Pascal",
  "Perl",
  "PHP",
  "PLpgSQL",
  "PowerShell",
  "Python",
  "R",
  "Ruby",
  "Rust",
  "Scala",
  "Shell",
  "SQL",
  "Swift",
  "TypeScript",
  "VHDL",
  "Visual Basic .NET",
  "Zig",
])

function isProgrammingLanguage(name: string | null | undefined) {
  return Boolean(name && PROGRAMMING_LANGUAGES.has(name))
}

export type YearlyCommitsData = {
  username: string
  period: 'year'
  totalCommits: number
  yearlyActivity: Array<{ month: string; date: string; commits: number }>
}

function toLocalYmd(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function buildLast7Days() {
  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const today = new Date()
  const days: Array<{ ymd: string; label: string }> = []

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
    days.push({ ymd: toLocalYmd(date), label: weekdayLabels[date.getDay()] })
  }

  return days
}

function normalizeWeeklyActivity(
  weeklyActivity: Array<{ day: string; date?: string; commits: number }> | undefined
) {
  if (!weeklyActivity || weeklyActivity.length === 0) {
    return [] as Array<{ day: string; date: string; commits: number }>
  }

  const commitsByDate = new Map<string, number>()

  for (const entry of weeklyActivity) {
    if (!entry?.date) continue
    commitsByDate.set(entry.date, (commitsByDate.get(entry.date) || 0) + (entry.commits || 0))
  }

  const last7Days = buildLast7Days()

  if (commitsByDate.size > 0) {
    return last7Days.map(({ ymd, label }) => ({
      day: label,
      date: ymd,
      commits: commitsByDate.get(ymd) || 0,
    }))
  }

  return weeklyActivity.slice(-7).map((entry) => ({
    day: entry.day,
    date: entry.date || "",
    commits: entry.commits || 0,
  }))
}

// Fetch yearly commits data from worker
export async function fetchYearlyCommits(username: string): Promise<YearlyCommitsData | null> {
  try {
    const data = await fetchCommitsFromWorker(username, 'year')
    if (!data) {
      console.warn(`[Summary] fetchCommitsFromWorker returned null for year`)
      return null
    }
    if (!data.yearlyActivity || !Array.isArray(data.yearlyActivity)) {
      console.warn(`[Summary] Missing or invalid yearlyActivity:`, data)
      return null
    }
    console.log(`[Summary] fetchYearlyCommits success: ${data.totalCommits} commits`)
    return {
      username: data.username,
      period: 'year',
      totalCommits: data.totalCommits,
      yearlyActivity: data.yearlyActivity
    }
  } catch (err) {
    console.warn(`[Summary] Failed to fetch yearly commits:`, err)
    return null
  }
}

export async function buildGithubSummary(username: string, repositories?: Project[]): Promise<GithubSummary> {
  console.log(`[Summary] Building GitHub summary for username='${username}'`)
  
  let reposAll: Project[] = []
  try {
    reposAll = repositories ?? await fetchUserRepos(username)
  } catch (err) {
    console.warn(`[Summary] fetchUserRepos failed, continuing without repos: ${(err as any)?.message || err}`)
  }
  
  const repos: Project[] = (reposAll || []).filter((r) => !r.isFork && r.status !== "archived")
  const totalRepos = repos.length
  const totalStars = repos.reduce((sum, r) => sum + (r.stars || 0), 0)

  const recentProjects = [...repos]
    .sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate))
    .slice(0, 3)
    .map((p) => ({
      name: p.name,
      description: p.description,
      tags: p.tags.slice(0, 3),
      stars: p.stars,
      language: p.language,
      lastUpdate: formatTimeAgo(`${p.lastUpdate}T00:00:00Z`),
    }))

  // Try to fetch commits from worker first (more accurate - uses /commits/week)
  const commitsData = await fetchCommitsFromWorker(username, 'week')
  let events: Array<{ type: string; createdAt: string; repoName: string; repoUrl: string; branch: string | null; commits: number }> = []
  let eventsError: { status: number; message: string } | undefined = undefined
  try {
    events = await fetchUserEvents(username)
  } catch (err: any) {
    if (err?.status === 403) {
      eventsError = { status: 403, message: "GitHub API rate limit exceeded. Please try again later." }
    } else {
      console.warn(`[Summary] fetchUserEvents failed, continuing without events:`, err)
    }
    events = []
  }

  // Use worker commits data if available, otherwise fall back to events
  let weeklyActivity: Array<{ day: string; date: string; commits: number }>
  
  if (commitsData && commitsData.weeklyActivity && commitsData.weeklyActivity.length > 0) {
    // Use worker data (more accurate, directly from commits API), but normalize it
    // to the last 7 calendar days so the chart order and empty days are correct.
    weeklyActivity = normalizeWeeklyActivity(commitsData.weeklyActivity)
    console.log(`[Summary] Using worker commits data: total=${commitsData.totalCommits}`, weeklyActivity)
  } else {
    // Fall back to events-based calculation
    console.log(`[Summary] Worker commits not available, falling back to events`)
    const last7Days = buildLast7Days()

    weeklyActivity = last7Days.map(({ ymd, label }) => {
      let commitsForDay = 0
      for (const ev of events) {
        if (ev.type !== "PushEvent") continue
        const evDate = new Date(ev.createdAt)
        if (toLocalYmd(evDate) !== ymd) continue
        commitsForDay += ev.commits
      }
      return { day: label, date: ymd, commits: commitsForDay }
    })

    const totalWeekly = weeklyActivity.reduce((s, d) => s + d.commits, 0)
    console.log(`[Summary] WeeklyActivity (from events) totalCommits=${totalWeekly}`, weeklyActivity)
  }

  let langAgg = await aggregateTopLanguages(username, repos.map((r) => ({ name: r.name })))
  langAgg = langAgg.filter((language) => isProgrammingLanguage(language.name))

  if (!langAgg || langAgg.length === 0) {
    const counts: Record<string, number> = {}
    for (const r of repos) {
      if (isProgrammingLanguage(r.language)) {
        counts[r.language!] = (counts[r.language!] || 0) + 1
      }
    }
    const total = Object.values(counts).reduce((s, n) => s + n, 0) || 1
    langAgg = Object.entries(counts).map(([name, n]) => ({ name, bytes: (n / total) * 100 }))
  }
  const totalBytes = langAgg.reduce((s, l) => s + l.bytes, 0) || 1
  const topLanguages = langAgg
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 5)
    .map((l) => ({ name: l.name, percentage: Math.round((l.bytes / totalBytes) * 100) }))

  const developmentActivity = events
    .filter((ev) => ev && ev.type && ev.createdAt && ev.repoName)
    .slice(0, 10)
    .map((ev) => {
      let action = ev.type
      if (ev.type === "PushEvent") action = "pushed commits to"
      else if (ev.type === "PullRequestEvent") action = "opened pull request in"
      else if (ev.type === "CreateEvent") action = "created"
      else if (ev.type === "WatchEvent") action = "starred"
      return {
        time: formatTimeAgo(ev.createdAt),
        action,
        repo: ev.repoName.split("/")[1] || ev.repoName,
        branch: ev.branch || null,
        url: ev.repoUrl || "#",
      }
    })

  const streak = calculateStreak(events, username)

  return {
    username,
    totals: { totalRepos, totalStars },
    recentProjects,
    weeklyActivity,
    developmentActivity,
    topLanguages,
    streak,
    eventsError,
  }
}

function calculateStreak(events: Array<{ type: string; createdAt: string; repoName: string }>, username: string): { current: number; longest: number } {
  const ownRepoPrefix = `${username}/`
  
  // Get unique days with push events to own repos
  const uniqueDays = new Set<string>()
  for (const ev of events) {
    if (ev.type === "PushEvent" && ev.repoName.startsWith(ownRepoPrefix)) {
      const date = new Date(ev.createdAt)
      const ymd = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
      uniqueDays.add(ymd)
    }
  }
  
  // Convert to sorted array of Date objects
  const sortedDays = Array.from(uniqueDays)
    .map(ymd => new Date(ymd))
    .sort((a, b) => b.getTime() - a.getTime()) // Most recent first
  
  if (sortedDays.length === 0) {
    return { current: 0, longest: 0 }
  }
  
  // Calculate current streak
  let currentStreak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  
  let checkDate = new Date(today)
  
  // Check if there's activity today or yesterday to start the streak
  const mostRecentDay = sortedDays[0]
  mostRecentDay.setHours(0, 0, 0, 0)
  
  if (mostRecentDay.getTime() === today.getTime() || mostRecentDay.getTime() === yesterday.getTime()) {
    currentStreak = 1
    checkDate = new Date(mostRecentDay)
    checkDate.setDate(checkDate.getDate() - 1)
    
    // Count consecutive days backwards
    for (let i = 1; i < sortedDays.length; i++) {
      const day = sortedDays[i]
      day.setHours(0, 0, 0, 0)
      
      if (day.getTime() === checkDate.getTime()) {
        currentStreak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }
  }
  
  // Calculate longest streak
  let longestStreak = 0
  let tempStreak = 1
  
  for (let i = 0; i < sortedDays.length - 1; i++) {
    const current = new Date(sortedDays[i])
    current.setHours(0, 0, 0, 0)
    const next = new Date(sortedDays[i + 1])
    next.setHours(0, 0, 0, 0)
    
    const diffDays = Math.round((current.getTime() - next.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) {
      tempStreak++
    } else {
      longestStreak = Math.max(longestStreak, tempStreak)
      tempStreak = 1
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak)
  
  return { current: currentStreak, longest: longestStreak }
} 
