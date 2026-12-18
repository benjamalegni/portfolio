import { useEffect, useRef, useState, type ReactNode } from "react"

export function Menu({ label, children, className = "" }: { label: ReactNode; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
      document.removeEventListener("keydown", escape)
    }
  }, [open])

  return (
    <div ref={root} className={`xp-menu ${className}`}>
      <button ref={trigger} aria-expanded={open} onClick={() => setOpen(!open)}>{label}</button>
      {open && <div className="xp-dropdown" onClick={event => {
        if ((event.target as HTMLElement).closest("a,button")) setOpen(false)
      }}>{children}</div>}
    </div>
  )
}
