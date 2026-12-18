import { useEffect, useRef, useState } from "react"
import { CalendarDays, ExternalLink, GitFork, Github, Star } from "lucide-react"
import { basePath, Dialog, Group, Icon, SectionHeading } from "../../dashboard/xp"
import type { Project } from "@/types/project_type"

type Props = {
  projects: Project[]
  loading: boolean
  listView: boolean
  searchRequest: number
}

function Preview({ project }: { project: Project }) {
  return (
    <span className="xp-preview">
      {project.image
        ? <img src={`${basePath}${project.image}`} alt={`${project.name} preview`} loading="lazy" />
        : <Icon name="folder" size={90} />}
    </span>
  )
}

function ProjectLinks({ project, full = false }: { project: Project; full?: boolean }) {
  return (
    <>
      {project.github && <a href={project.github} target="_blank" rel="noreferrer">
        <Github size={14} />{full ? "View source" : "Code"}
      </a>}
      {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">
        <ExternalLink size={14} />{full ? "Live demo" : "Demo"}
      </a>}
      {full && project.github && <a href={`${project.github}/commits`} target="_blank" rel="noreferrer">
        <CalendarDays size={14} />Timeline
      </a>}
    </>
  )
}

function Properties({ project, close }: { project: Project; close: () => void }) {
  return (
    <Dialog icon="folder" title={`${project.name} Properties`} close={close}>
      <fieldset className="xp-properties">
        <legend>General</legend>
        {project.image && <Preview project={project} />}
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        <dl>
          <dt>Category</dt><dd>{project.category}</dd>
          <dt>Language</dt><dd>{project.language || "—"}</dd>
          <dt>Status</dt><dd>{project.status}</dd>
          <dt>Updated</dt><dd>{project.lastUpdate}</dd>
          <dt>Statistics</dt><dd>{project.stars} stars, {project.forks} forks</dd>
          {!!project.tags.length && <><dt>Technologies</dt><dd>{project.tags.join(", ")}</dd></>}
          <dt>Project ID</dt><dd>{project.id}</dd>
        </dl>
        {!!project.features.length && <>
          <h3>Key features</h3>
          <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
        </>}
      </fieldset>
      <div className="xp-actions">
        <ProjectLinks project={project} full />
        <button className="xp-button" onClick={close}>OK</button>
      </div>
    </Dialog>
  )
}

function ProjectItem({ project, open }: { project: Project; open: () => void }) {
  return (
    <article className="xp-project">
      <button className="xp-project-open" onClick={open} aria-label={`Open ${project.name}`} title={project.description || project.name}>
        <Preview project={project} />
        <strong><Icon name="folder" size={19} />{project.name}</strong>
        <span className="xp-project-description">{project.description || project.tags.join(", ")}</span>
      </button>
      <div className="xp-project-meta">
        <span>{project.language || project.category}</span>
        <span title="Stars"><Star size={13} fill="#ffce46" color="#b8871c" />{project.stars}</span>
        <span title="Forks"><GitFork size={13} />{project.forks}</span>
      </div>
      <div className="xp-project-links"><ProjectLinks project={project} /></div>
    </article>
  )
}

function tagName(tag: string) {
  return tag.replace(/^#/, "").toLowerCase()
}

export default function ProjectsPage({ projects, loading, listView, searchRequest }: Props) {
  const [search, setSearch] = useState("")
  const [tag, setTag] = useState("")
  const [selected, setSelected] = useState<Project | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchRequest) {
      input.current?.focus()
      input.current?.select()
    }
  }, [searchRequest])

  const tags = new Map<string, string>()
  for (const project of projects) {
    for (const value of project.tags) {
      if (!tags.has(tagName(value))) tags.set(tagName(value), value.replace(/^#/, ""))
    }
  }
  const query = search.toLowerCase().trim()
  const results = projects.filter(project =>
    (!tag || project.tags.some(value => tagName(value) === tag)) &&
    [project.name, project.description, project.language, ...project.tags].some(value => value?.toLowerCase().includes(query))
  ).sort((a, b) =>
    Number(b.name.toLowerCase() === "komanda") - Number(a.name.toLowerCase() === "komanda") ||
    Number(!!b.image) - Number(!!a.image) || b.lastUpdate.localeCompare(a.lastUpdate)
  )
  const groups = [
    { title: "Collaborative projects", items: results.filter(p => p.category === "Collaborative") },
    { title: "Personal projects", items: results.filter(p => p.category !== "Collaborative") },
  ]

  return (
    <>
      <SectionHeading section="projects">
        <div className="xp-filters">
          <label>
            <span className="xp-loupe" />
            <input ref={input} type="search" aria-label="Search projects" placeholder="Search projects…" value={search}
              onChange={event => setSearch(event.target.value)} />
          </label>
          <select value={tag} aria-label="Filter by technology" onChange={event => setTag(event.target.value)}>
            <option value="">All technologies</option>
            {[...tags].sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) =>
              <option key={key} value={key}>{value}</option>
            )}
          </select>
        </div>
      </SectionHeading>

      {groups.map(group => group.items.length > 0 && (
        <Group title={group.title} key={group.title}>
          <div className={listView ? "xp-project-list" : "xp-project-grid"}>
            {group.items.map(project => <ProjectItem key={project.id} project={project} open={() => setSelected(project)} />)}
          </div>
        </Group>
      ))}
      {loading && <p role="status" className="xp-note">Loading GitHub projects…</p>}
      {!loading && !results.length && <div className="xp-note" role="status">
        No projects match your search. <button className="xp-button" onClick={() => { setTag(""); setSearch("") }}>Clear filters</button>
      </div>}
      {selected && <Properties project={selected} close={() => setSelected(null)} />}
    </>
  )
}
