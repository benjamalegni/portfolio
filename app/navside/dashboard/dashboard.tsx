import type { GithubSummary } from "@/lib/github-summary"
import { github, Group, Icon, SectionHeading } from "../../dashboard/xp"

export default function DashboardPage({ summary }: { summary?: GithubSummary | null }) {
  if (!summary) return <>
    <SectionHeading section="overview" />
    <p className="xp-note" role="status">{summary === undefined ? "Loading GitHub activity…" : "GitHub activity unavailable."}</p>
  </>

  const { totals, weeklyActivity, recentProjects, developmentActivity, streak, eventsError } = summary
  const max = Math.max(...weeklyActivity.map(day => day.commits), 1)
  const week = weeklyActivity.reduce((sum, day) => sum + day.commits, 0)

  return (
    <>
      <SectionHeading section="overview">
        <a className="xp-button" href={github} target="_blank" rel="noreferrer"><Icon name="internet" />View GitHub</a>
      </SectionHeading>
      <Group title="GitHub activity">
        <dl className="xp-totals">
          <div><dt>Repositories</dt><dd>{totals.totalRepos}</dd></div>
          <div><dt>Total stars</dt><dd>{totals.totalStars}</dd></div>
          <div><dt>Commits this week</dt><dd>{week}</dd></div>
          <div><dt>Current streak</dt><dd>{streak.current} {streak.current === 1 ? "day" : "days"}</dd></div>
        </dl>
      </Group>
      <Group title="Weekly commit activity">
        <div className="xp-graph">
          {weeklyActivity.map(day => (
            <div key={day.date || day.day} title={`${day.date} · ${day.commits} commits`}>
              <div className="xp-bar" style={{ height: `${day.commits / max * 100}%` }}><b>{day.commits}</b></div>
              <span>{day.day}</span>
            </div>
          ))}
        </div>
      </Group>
      <Group title="Recent projects">
        {recentProjects.length === 0 && <p className="xp-note">No recent projects available.</p>}
        {recentProjects.map(project =>
          <article className="xp-record" key={project.name}>
            <Icon name="folder" size={30} />
            <div>
              <h3><a href={`${github}/${project.name}`} target="_blank" rel="noreferrer">{project.name}</a></h3>
              <p>{project.description}</p>
              <small>{[project.language, ...project.tags, `★ ${project.stars}`, project.lastUpdate].filter(Boolean).join(" · ")}</small>
            </div>
          </article>
        )}
      </Group>
      <Group title="Development activity">
        {eventsError ? <p className="xp-note">{eventsError.message}</p> :
          developmentActivity.length === 0 && <p className="xp-note">No recent activity available.</p>}
        {developmentActivity.map((event, index) =>
          <p className="xp-event" key={index}>
            <small>{event.time}</small>
            <span>{event.action} <a href={event.url} target="_blank" rel="noreferrer">{event.repo}</a>
              {event.branch && ` on ${event.branch}`}</span>
          </p>
        )}
      </Group>
    </>
  )
}
