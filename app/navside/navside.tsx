import { useEffect, useState } from "react"
import { fetchYearlyCommits } from "@/lib/github-summary"
import { PlaceLinks, SectionLinks, username, type Navigate, type SectionId } from "../dashboard/xp"
import { Profile } from "./dialog-comment"

type Props = {
  active: SectionId
  navigate: Navigate
  activeProjects: number | null
  initialCommits?: number
}

export function NavSide({ active, navigate, activeProjects, initialCommits }: Props) {
  const [commits, setCommits] = useState<number | null | undefined>(initialCommits)
  useEffect(() => {
    fetchYearlyCommits(username).then(data => setCommits(data?.totalCommits ?? initialCommits ?? null))
  }, [initialCommits])

  return (
    <aside className="xp-sidebar">
      <details open>
        <summary>Portfolio</summary>
        <nav aria-label="Portfolio"><SectionLinks active={active} navigate={navigate} /></nav>
      </details>
      <details open>
        <summary>Other Places</summary>
        <nav aria-label="Other places"><PlaceLinks /></nav>
      </details>
      <details open>
        <summary>Details</summary>
        <div className="xp-profile-panel">
          <Profile />
          <p>Active projects <b>{activeProjects ?? "…"}</b></p>
          <p>Commits this year <b>{commits === undefined ? "…" : commits?.toLocaleString("en-US") ?? "—"}</b></p>
        </div>
      </details>
    </aside>
  )
}
