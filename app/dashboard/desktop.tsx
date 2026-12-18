"use client"

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react"
import { DashboardBackground } from "@/components/dashboard-background"
import { fetchUserRepos } from "@/lib/github"
import { buildGithubSummary, type GithubSummary } from "@/lib/github-summary"
import { sharedRepos } from "@/data/sharedRepos"
import type { Project } from "@/types/project_type"
import { TopToolBar } from "../toptoolbar"
import { NavSide } from "../navside/navside"
import DashboardPage from "../navside/dashboard/dashboard"
import ProjectsPage from "../navside/projects/projects"
import SkillsPage from "../navside/skills/skills"
import ExperiencePage from "../navside/experience/experience"
import ContactPage from "../navside/contact/contact"
import { Taskbar } from "./taskbar"
import { basePath, Icon, sections, username, WindowButton, type SectionId } from "./xp"

type WindowState = "open" | "minimized" | "closed"

type DesktopProps = {
  previews: string[]
  initialRepos: Project[]
  initialCommits?: number
}

export default function Desktop({ previews, initialRepos, initialCommits }: DesktopProps) {
  const [history, setHistory] = useState<{ entries: SectionId[]; index: number }>({ entries: ["projects"], index: 0 })
  const active = history.entries[history.index]
  const [windowState, setWindowState] = useState<WindowState>("open")
  const [maximized, setMaximized] = useState(false)
  const [folders, setFolders] = useState(true)
  const [mobileFolders, setMobileFolders] = useState(false)
  const [listView, setListView] = useState(false)
  const [repos, setRepos] = useState(initialRepos)
  const [loading, setLoading] = useState(initialRepos.length === 0)
  const [offline, setOffline] = useState(false)
  const [summary, setSummary] = useState<GithubSummary | null>()
  const [searchRequest, setSearchRequest] = useState(0)
  const frame = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)

  const projects = useMemo(() => {
    const all = new Map(sharedRepos.map(project => [project.id, project]))
    for (const repo of repos) {
      if (repo.status === "archived" || repo.name.toLowerCase() === username.toLowerCase()) continue
      const image = `${repo.name}-preview.png`
      all.set(repo.id, { ...repo, image: previews.includes(image) ? `/${image}` : "" })
    }
    return Array.from(all.values())
  }, [repos, previews])

  useEffect(() => {
    let cancelled = false
    fetchUserRepos(username)
      .then(data => { if (!cancelled) setRepos(data) })
      .catch(() => { if (!cancelled) setOffline(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const showStats = active === "skills" || active === "overview"
  useEffect(() => {
    if (!showStats || loading || summary !== undefined) return
    let cancelled = false
    buildGithubSummary(username, repos)
      .then(data => { if (!cancelled) setSummary(data) })
      .catch(() => { if (!cancelled) setSummary(null) })
    return () => { cancelled = true }
  }, [showStats, summary, loading, repos])

  function resetPosition() {
    frame.current?.style.removeProperty("left")
    frame.current?.style.removeProperty("top")
  }

  useEffect(() => {
    window.addEventListener("resize", resetPosition)
    return () => window.removeEventListener("resize", resetPosition)
  }, [])

  function navigate(id: SectionId) {
    if (id === active && windowState === "open") {
      frame.current?.querySelector(".xp-content")?.scrollTo(0, 0)
    } else if (id !== active) {
      setSearchRequest(0)
      setHistory({ entries: [...history.entries.slice(0, history.index + 1), id], index: history.index + 1 })
    }
    setMobileFolders(false)
    setWindowState("open")
  }

  function travel(delta: number) {
    const index = history.index + delta
    if (history.entries[index]) setHistory({ ...history, index })
    setSearchRequest(0)
    setMobileFolders(false)
  }

  function toggleFolders() {
    if (window.matchMedia("(max-width: 760px)").matches) setMobileFolders(!mobileFolders)
    else setFolders(!folders)
  }

  function toggleMaximize() {
    setMaximized(!maximized)
    setMobileFolders(false)
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (maximized || event.button !== 0 || (event.target as HTMLElement).closest("button") ||
        window.matchMedia("(max-width: 760px)").matches) return
    const bounds = frame.current!.getBoundingClientRect()
    drag.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent<HTMLElement>) {
    const win = frame.current
    if (!drag.current || !win) return
    const area = win.parentElement!
    win.style.left = Math.max(0, Math.min(event.clientX - drag.current.x, area.clientWidth - win.offsetWidth)) + "px"
    win.style.top = Math.max(0, Math.min(event.clientY - drag.current.y, area.clientHeight - win.offsetHeight)) + "px"
  }

  const close = () => {
    setWindowState("closed")
    setMobileFolders(false)
    setMaximized(false)
    resetPosition()
  }
  const minimize = () => { setMobileFolders(false); setWindowState("minimized") }

  return (
    <div lang="en" className="xp-desktop" style={{ backgroundImage: `url("${basePath}/assets/xp/hills.webp")` }}>
      <div className="xp-workspace">
        <DashboardBackground navigate={navigate} />
        <main ref={frame} aria-label="Luka Malegni's portfolio" hidden={windowState !== "open"}
          className={`xp-frame xp-explorer${maximized ? " xp-maximized" : ""}`}>
          <header className="xp-titlebar" onDoubleClick={event => {
            if (!(event.target as HTMLElement).closest("button")) toggleMaximize()
          }} onPointerDown={startDrag} onPointerMove={move} onLostPointerCapture={() => { drag.current = null }}>
            <Icon name={sections[active].icon} size={19} />
            <strong>{sections[active].label} - Luka Malegni</strong>
            <WindowButton action="Minimize" onClick={minimize} />
            <WindowButton action={maximized ? "Restore" : "Maximize"} onClick={toggleMaximize} />
            <WindowButton action="Close" onClick={close} />
          </header>
          <TopToolBar active={active} navigate={navigate} close={close}
            canBack={history.index > 0} canForward={history.index < history.entries.length - 1} travel={travel}
            folders={folders} mobileFolders={mobileFolders} toggleFolders={toggleFolders}
            listView={listView} changeView={list => { navigate("projects"); setListView(list) }}
            search={() => { navigate("projects"); setSearchRequest(n => n + 1) }} />
          <div className={`xp-panes${folders ? "" : " xp-hide-sidebar"}${mobileFolders ? " xp-mobile-sidebar" : ""}`}>
            {mobileFolders && <button className="xp-scrim" aria-label="Dismiss folders" onClick={() => setMobileFolders(false)} />}
            <NavSide active={active} navigate={navigate} initialCommits={initialCommits} activeProjects={loading ? null : projects.filter(p => !p.isFork).length} />
            <div key={active} className="xp-content">
              {active === "projects" && <ProjectsPage projects={projects} loading={loading} listView={listView} searchRequest={searchRequest} />}
              {active === "overview" && <DashboardPage summary={summary} />}
              {active === "skills" && <SkillsPage summary={summary} />}
              {active === "experience" && <ExperiencePage />}
              {active === "contact" && <ContactPage />}
            </div>
          </div>
          <footer className="xp-status">
            <span>{active === "projects" ? loading ? "Looking for projects…" : `${projects.length} objects` : sections[active].label}</span>
            <span>{offline ? "Saved projects" : "Luka Malegni"}</span>
            <span><Icon name="computer" size={16} />My Computer</span>
          </footer>
        </main>
      </div>
      <Taskbar active={active} navigate={navigate} windowState={windowState} minimize={minimize} />
    </div>
  )
}
