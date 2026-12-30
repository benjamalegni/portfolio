import { useDesktopSelection } from "./desktop-selection"
import { basePath, Icon, resumeUrl, sections, type Navigate, type SectionId } from "@/app/dashboard/xp"

const shortcuts: SectionId[] = ["overview", "projects", "skills", "experience", "contact"]

export function DashboardBackground({ navigate }: { navigate: Navigate }) {
  const { handlers, rectangle, shortcutProps } = useDesktopSelection()

  return (
    <nav aria-label="Desktop shortcuts" className="xp-shortcuts" {...handlers}>
      {shortcuts.map(id => (
        <button key={id} {...shortcutProps(id)} onClick={() => navigate(id)}>
          <Icon name={sections[id].icon} size={48} />
          <span>{id === "overview" ? "My Computer" : sections[id].label}</span>
        </button>
      ))}
      <a {...shortcutProps("resume")} href={resumeUrl} target="_blank" rel="noreferrer"><Icon name="resume" size={48} /><span>Resume.pdf</span></a>
      <a {...shortcutProps("globe")} href={`${basePath}/`}><Icon name="earth" size={48} /><span>3D Globe</span></a>
      {rectangle}
    </nav>
  )
}
