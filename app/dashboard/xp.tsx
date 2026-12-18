import { useEffect, useId, useRef, type ReactNode } from "react"
import { githubUsername } from "@/lib/github"
import { resume } from "@/data/resume"

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ""
export const username = githubUsername
export const github = `https://github.com/${username}`
export const resumeUrl = `${basePath}/resume.pdf`

export const sections = {
  projects: { label: "My Projects", icon: "folder" },
  skills: { label: "Skills & Stats", icon: "stats" },
  overview: { label: "Dashboard", icon: "computer" },
  experience: { label: "Experience", icon: "case" },
  contact: { label: "Contact Me", icon: "mail" },
} as const
export type SectionId = keyof typeof sections
export const sectionIds = Object.keys(sections) as SectionId[]
export type Navigate = (section: SectionId) => void
export const places = [
  { label: "GitHub", href: github, icon: "internet" },
  { label: "LinkedIn", href: resume.contact.linkedin, icon: "user" },
  { label: "Resume.pdf", href: resumeUrl, icon: "resume" },
  { label: "3D Globe", href: `${basePath}/`, icon: "earth" },
] as const

type IconName = (typeof sections)[SectionId]["icon"] | (typeof places)[number]["icon"] | "luka"

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <img className="xp-icon" src={`${basePath}/assets/xp/${name}.webp`} width={size} height={size} alt="" draggable={false} />
}

export function Flag() {
  return (
    <svg aria-hidden="true" width="24" height="22" viewBox="0 0 28 25">
      <path fill="#ff5020" d="M5 4Q11 1 16 3L14 12Q9 10 3 13Z" />
      <path fill="#86cf23" d="M17 3.5Q23 6 28 3L26 12Q21 15 15 12.5Z" />
      <path fill="#24a6fa" d="M2.8 14Q9 11 13.8 13L11.6 22.3Q6 20 0.6 23Z" />
      <path fill="#ffca0b" d="M14.8 13.5Q20 16 25.8 13L23.6 22.3Q18 25 12.6 22.8Z" />
    </svg>
  )
}

export function SectionLinks({ active, navigate }: { active: SectionId; navigate: Navigate }) {
  return sectionIds.map(id => (
    <button key={id} aria-current={active === id ? "page" : undefined} onClick={() => navigate(id)}>
      <Icon name={sections[id].icon} />{sections[id].label}
    </button>
  ))
}

export function PlaceLinks() {
  return places.map(place => (
    <a key={place.href} href={place.href} target={place.icon === "earth" ? undefined : "_blank"} rel="noreferrer">
      <Icon name={place.icon} />{place.label}
    </a>
  ))
}

export function WindowButton({ action, onClick }: {
  action: "Close" | "Minimize" | "Maximize" | "Restore"
  onClick: () => void
}) {
  return (
    <button type="button" title={action} aria-label={action} className={`xp-control xp-${action.toLowerCase()}`} onClick={onClick}>
      <span />
    </button>
  )
}

export function Dialog({ title, icon, children, close }: {
  title: string; icon: IconName; children: ReactNode; close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={titleId} className="xp-frame xp-dialog" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="xp-titlebar">
        <Icon name={icon} /><strong id={titleId}>{title}</strong>
        <WindowButton action="Close" onClick={close} />
      </div>
      <div className="xp-dialog-content">{children}</div>
    </dialog>
  )
}

export function SectionHeading({ section, children }: { section: SectionId; children?: ReactNode }) {
  return (
    <header className="xp-heading">
      <h1><Icon name={sections[section].icon} size={38} />{sections[section].label}</h1>
      {children}
    </header>
  )
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return <section className="xp-group"><h2>{title}</h2>{children}</section>
}
