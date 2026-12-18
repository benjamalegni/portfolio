import { resume } from "@/data/resume"
import { useState } from "react"
import { Menu } from "./dashboard/menu"
import { Dialog, Flag, Icon, PlaceLinks, resumeUrl, SectionLinks, sectionIds, sections, type Navigate, type SectionId } from "./dashboard/xp"
import { Profile } from "./navside/dialog-comment"

type Props = {
  active: SectionId
  navigate: Navigate
  close: () => void
  travel: (delta: number) => void
  canBack: boolean
  canForward: boolean
  folders: boolean
  mobileFolders: boolean
  toggleFolders: () => void
  listView: boolean
  changeView: (list: boolean) => void
  search: () => void
}

function Arrow({ forward = false }: { forward?: boolean }) {
  return (
    <span aria-hidden="true" className={`xp-arrow${forward ? " xp-forward" : ""}`}>
      <svg width="20" height="20" viewBox="0 0 20 20">
        <path d="M9 3 2 10l7 7v-4.8h8V7.8H9Z" fill="white" />
      </svg>
    </span>
  )
}

function AddressBar({ active, navigate }: Pick<Props, "active" | "navigate">) {
  const path = (id: SectionId) => `C:\\Luka Malegni\\${sections[id].label}`
  const [address, setAddress] = useState(path(active))
  const [invalid, setInvalid] = useState(false)

  function go() {
    const value = address.trim().toLowerCase()
    const id = sectionIds.find(key =>
      [key, sections[key].label, path(key)].some(name => name.toLowerCase() === value)
    )
    if (id) {
      setAddress(path(id))
      navigate(id)
    } else setInvalid(true)
  }

  return (
    <div className="xp-address">
      <label htmlFor="xp-location">Address</label>
      <div className="xp-location">
        <Icon name={sections[active].icon} size={17} />
        <input id="xp-location" value={address} spellCheck={false} autoComplete="off"
          onFocus={event => event.target.select()} onChange={event => setAddress(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") go()
            if (event.key === "Escape") setAddress(path(active))
          }} />
        <Menu label={<><span className="sr-only">Choose a folder</span>⌄</>}>
          <SectionLinks active={active} navigate={id => { setAddress(path(id)); navigate(id) }} />
        </Menu>
      </div>
      <button onClick={go}><Arrow forward />Go</button>
      {invalid && <Dialog title="Address not found" icon="folder" close={() => setInvalid(false)}>
        <p>Cannot find “{address}”. Choose a folder from the address bar or enter a section name.</p>
        <div className="xp-actions">
          <button className="xp-button" onClick={() => { setInvalid(false); setAddress(path(active)) }}>OK</button>
        </div>
      </Dialog>}
    </div>
  )
}

export function TopToolBar({ active, navigate, close, travel, canBack, canForward, folders, mobileFolders,
  toggleFolders, listView, changeView, search }: Props) {
  const [about, setAbout] = useState(false)
  const views = <>
    <button onClick={() => changeView(false)}>{!listView && "✓ "}Thumbnails</button>
    <button onClick={() => changeView(true)}>{listView && "✓ "}Details</button>
  </>

  return (
    <>
      <nav className="xp-menubar" aria-label="Menu bar">
        <Menu label="File">
          <a href={resumeUrl} target="_blank" rel="noreferrer">Open resume</a>
          <a href={resumeUrl} download>Download resume</a>
          <hr /><button onClick={close}>Close</button>
        </Menu>
        <Menu label="View">
          <button onClick={toggleFolders}>Folders</button><hr />{views}
        </Menu>
        <Menu label="Go">
          <button onClick={() => travel(-1)} disabled={!canBack}>Back</button>
          <button onClick={() => travel(1)} disabled={!canForward}>Forward</button>
          <hr /><SectionLinks active={active} navigate={navigate} />
        </Menu>
        <Menu label="Favorites"><PlaceLinks /></Menu>
        <Menu label="Help">
          <button onClick={() => setAbout(true)}>About Luka</button>
          <button onClick={() => navigate("contact")}>Contact Me</button>
        </Menu>
        <span className="xp-brand"><Flag /></span>
      </nav>

      <nav className="xp-tools" aria-label="Explorer toolbar">
        <button title="Back" aria-label="Back" onClick={() => travel(-1)} disabled={!canBack}>
          <Arrow /><span className="xp-tool-label">Back</span>
        </button>
        <button title="Forward" aria-label="Forward" onClick={() => travel(1)} disabled={!canForward}><Arrow forward /></button>
        <button title="Up to Dashboard" aria-label="Up to Dashboard" onClick={() => navigate("overview")} disabled={active === "overview"}>
          <span className="xp-up"><Icon name="folder" size={26} /></span>
        </button>
        <i />
        <button title="Search projects" aria-label="Search projects" onClick={search}>
          <span className="xp-loupe" /> <span className="xp-tool-label">Search</span>
        </button>
        <button title="Folders" aria-label="Folders" className={`xp-folders ${folders ? "wide-open" : ""} ${mobileFolders ? "narrow-open" : ""}`}
          onClick={toggleFolders}>
          <Icon name="folder" size={26} /> Folders
        </button>
        <i />
        <Menu className="xp-views" label={<><span className="xp-view-icon" /><span className="sr-only">Project views</span>▾</>}>
          {views}
        </Menu>
      </nav>

      <AddressBar key={active} active={active} navigate={navigate} />

      {about && <Dialog icon="user" title="About Luka" close={() => setAbout(false)}>
        <Profile />
        <p>{resume.profile}</p>
        <p>I study Systems Engineering at UNICEN and previously worked in identity and access management at Accenture.</p>
        <div className="xp-actions"><button className="xp-button" onClick={() => setAbout(false)}>OK</button></div>
      </Dialog>}
    </>
  )
}
