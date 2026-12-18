"use client"

import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronsRight } from "lucide-react"
import Monogram from "./monogram"
import styles from "./portfolio-startup.module.css"

const StartBoot = createContext<() => void>(() => {})
const bootDuration = 1850

export function PortfolioLink({ children, className }: { children: ReactNode; className: string }) {
  const start = useContext(StartBoot)
  return (
    <Link href="/dashboard" className={className} onClick={event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) start()
    }}>
      {children}
    </Link>
  )
}

// Stay mounted across the route change so the desktop loads behind the boot screen.
export function PortfolioStartup({ children, title }: { children: ReactNode; title: string }) {
  const [playing, setPlaying] = useState(false)
  const finish = useCallback(() => setPlaying(false), [])
  return (
    <StartBoot.Provider value={() => setPlaying(true)}>
      {children}
      {playing && <BootScreen title={title} finish={finish} />}
    </StartBoot.Provider>
  )
}

function BootScreen({ title, finish }: { title: string; finish: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [booted, setBooted] = useState(false)
  const pathname = usePathname()
  const welcome = booted && pathname === "/dashboard"

  useLayoutEffect(() => {
    const screen = dialog.current!
    screen.showModal()
    const timer = window.setTimeout(() => setBooted(true), bootDuration)
    window.addEventListener("popstate", finish)
    return () => {
      screen.close()
      window.clearTimeout(timer)
      window.removeEventListener("popstate", finish)
    }
  }, [finish])

  return (
    <dialog ref={dialog} aria-label="Starting Luka Malegni’s portfolio" className={styles.screen}
      data-welcome={welcome} onCancel={finish} onAnimationEnd={event => {
        if (event.target === event.currentTarget && welcome) finish()
      }}>
      <div className={styles.boot} aria-hidden="true">
        <Monogram />
        <div className={styles.name}>Luka <strong>Malegni</strong><sup>xp</sup></div>
        <div className={styles.title}>{title}</div>
        <div className={styles.track}><div><i /><i /><i /></div></div>
      </div>
      <div className={styles.welcome} aria-hidden="true">
        <div className={styles.user}>
          <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/assets/xp/luka.webp`} width="88" height="88" alt="" />
          welcome
        </div>
      </div>
      <footer className={styles.footer}>
        <span>malegni<span>.</span>com</span>
        <button type="button" onClick={finish} aria-keyshortcuts="Escape">
          Skip intro <ChevronsRight size={17} aria-hidden="true" />
        </button>
      </footer>
    </dialog>
  )
}
