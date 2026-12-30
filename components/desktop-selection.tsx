"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"

type Drag = {
  pointerId: number
  x: number
  y: number
  bounds: DOMRect
  items: { id: string; rect: DOMRect }[]
}

export function useDesktopSelection() {
  const drag = useRef<Drag | null>(null)
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const [selected, setSelected] = useState<string[]>([])

  function clearSelection() {
    drag.current = null
    setBox(null)
    setSelected([])
  }

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") clearSelection()
    }
    window.addEventListener("keydown", escape)
    window.addEventListener("blur", clearSelection)
    window.addEventListener("resize", clearSelection)
    return () => {
      window.removeEventListener("keydown", escape)
      window.removeEventListener("blur", clearSelection)
      window.removeEventListener("resize", clearSelection)
    }
  }, [])

  function startSelection(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return
    clearSelection()
    const desktop = event.currentTarget
    if (event.target !== desktop) return

    event.preventDefault()
    desktop.setPointerCapture(event.pointerId)
    // Measure once so dragging doesn't trigger layout reads on every move.
    drag.current = {
      pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      bounds: desktop.getBoundingClientRect(),
      items: Array.from(desktop.querySelectorAll<HTMLElement>("[data-shortcut]"), item => ({
        id: item.dataset.shortcut!, rect: item.getBoundingClientRect(),
      })),
    }
  }

  function moveSelection(event: PointerEvent<HTMLElement>) {
    const start = drag.current
    if (!start || start.pointerId !== event.pointerId) return
    const { bounds } = start
    const x = Math.max(bounds.left, Math.min(event.clientX, bounds.right))
    const y = Math.max(bounds.top, Math.min(event.clientY, bounds.bottom))
    const left = Math.min(x, start.x)
    const top = Math.min(y, start.y)
    const width = Math.abs(x - start.x)
    const height = Math.abs(y - start.y)
    if (width < 3 && height < 3) {
      setBox(null)
      setSelected([])
      return
    }
    setBox({ left: left - bounds.left, top: top - bounds.top, width, height })
    setSelected(start.items.filter(({ rect }) =>
      rect.left < left + width && rect.right > left && rect.top < top + height && rect.bottom > top
    ).map(item => item.id))
  }

  function finishSelection(event: PointerEvent<HTMLElement>) {
    if (drag.current?.pointerId !== event.pointerId) return
    if (event.type !== "pointerup") return clearSelection()
    // The final touch position can arrive before the last move is painted.
    moveSelection(event)
    drag.current = null
    setBox(null)
  }

  function shortcutProps(id: string) {
    return { "data-shortcut": id, "data-selected": selected.includes(id) || undefined }
  }

  const handlers = {
    onPointerDown: startSelection,
    onPointerMove: moveSelection,
    onPointerUp: finishSelection,
    onPointerCancel: finishSelection,
    onLostPointerCapture: finishSelection,
  }
  const rectangle = box && <div className="xp-selection" aria-hidden="true" style={box} />
  return { handlers, rectangle, shortcutProps }
}

export function SelectionBackdrop() {
  const { handlers, rectangle } = useDesktopSelection()
  return <div className="absolute inset-0 select-none" aria-hidden="true" {...handlers}>{rectangle}</div>
}
