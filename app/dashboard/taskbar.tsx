import { useEffect, useRef, useState } from "react"
import { Power, Volume2, VolumeX } from "lucide-react"
import { basePath, Flag, github, Icon, PlaceLinks, SectionLinks, sections, type Navigate, type SectionId } from "./xp"
import { Menu } from "./menu"

function Clock() {
  const [now, setNow] = useState<Date>()
  useEffect(() => {
    setNow(new Date())
    const interval = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(interval)
  }, [])
  return <time title={now?.toLocaleDateString("en-US", { dateStyle: "full" })}>
    {now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
  </time>
}

function Music() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const label = playing ? "Turn music off" : "Turn music on"

  function toggle() {
    const player = audio.current!
    if (player.paused) {
      player.volume = 0.6
      player.play().catch(() => setPlaying(false))
    } else player.pause()
  }

  return (
    <>
      <button onClick={toggle} title={label} aria-label={label} aria-pressed={playing}>
        {playing ? <Volume2 size={19} /> : <VolumeX size={19} />}
      </button>
      <audio ref={audio} loop preload="none" src={`${basePath}/assets/music/theme.webm`}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    </>
  )
}

type Props = {
  active: SectionId
  navigate: Navigate
  windowState: "open" | "minimized" | "closed"
  minimize: () => void
}

export function Taskbar({ active, navigate, windowState, minimize }: Props) {
  const toggleWindow = () => windowState === "open" ? minimize() : navigate(active)
  return (
    <footer className="xp-taskbar">
      <Menu className="xp-start" label={<><Flag />start</>}>
        <div className="xp-start-user"><Icon name="luka" size={42} />Luka Malegni</div>
        <div className="xp-start-links">
          <nav aria-label="Start"><SectionLinks active={active} navigate={navigate} /></nav>
          <nav aria-label="Personal links"><PlaceLinks /></nav>
        </div>
        <div className="xp-start-bottom">
          <a href={`${basePath}/`}><Power size={21} />Return to intro</a>
        </div>
      </Menu>
      <div className="xp-quick-launch">
        <button onClick={toggleWindow} title={windowState === "open" ? "Show desktop" : "Show portfolio"}>
          <Icon name="computer" size={21} />
        </button>
        <a href={github} title="GitHub" target="_blank" rel="noreferrer"><Icon name="internet" size={21} /></a>
      </div>
      {windowState !== "closed" &&
        <button className="xp-task" onClick={toggleWindow} aria-pressed={windowState === "open"}>
          <Icon name={sections[active].icon} /><span>{sections[active].label}</span>
        </button>}
      <div className="xp-tray">
        <Music />
        <a href={`${basePath}/`} title="3D Globe"><Icon name="earth" size={19} /></a>
        <Clock />
      </div>
    </footer>
  )
}
