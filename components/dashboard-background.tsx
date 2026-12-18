import { basePath, Icon, resumeUrl, sections, type Navigate, type SectionId } from "@/app/dashboard/xp"

const shortcuts: SectionId[] = ["overview", "projects", "skills", "experience", "contact"]

export function DashboardBackground({ navigate }: { navigate: Navigate }) {
  return (
    <nav aria-label="Desktop shortcuts" className="xp-shortcuts">
      {shortcuts.map(id => (
        <button key={id} onClick={() => navigate(id)}>
          <Icon name={sections[id].icon} size={48} />
          <span>{id === "overview" ? "My Computer" : sections[id].label}</span>
        </button>
      ))}
      <a href={resumeUrl} target="_blank" rel="noreferrer"><Icon name="resume" size={48} /><span>Resume.pdf</span></a>
      <a href={`${basePath}/`}><Icon name="earth" size={48} /><span>3D Globe</span></a>
    </nav>
  )
}
