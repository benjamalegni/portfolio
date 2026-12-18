import type { CSSProperties } from "react"
import styles from "./bubbles.module.css"

// Each bubble has a resting position, diameter, drift period and phase.
const bubbles = [
  [2, 11, 116, 11, 2],
  [6, 23, 41, 8, 5],
  [27, 9, 25, 9, 4],
  [44, 13, 58, 12, 8],
  [50, 23, 24, 8, 2],
  [89, 17, 48, 9, 6],
  [96, 10, 141, 14, 1],
  [97, 46, 73, 10, 7],
  [93, 54, 30, 7, 3],
  [4, 61, 60, 11, 5],
  [38, 86, 42, 9, 2],
  [49, 79, 83, 14, 6],
  [94, 84, 50, 10, 4],
]

export default function Bubbles() {
  return (
    <div aria-hidden="true" className={styles.field}>
      {bubbles.map(([x, y, size, duration, offset]) => (
        <span className={styles.bubble} key={x} style={{
          left: `${x}%`,
          top: `${y}%`,
          "--size": `${size / 10}vmin`,
          "--period": `${duration}s`,
          "--offset": `-${offset}s`,
        } as CSSProperties} />
      ))}
      <i className={styles.glint} /><i className={styles.glint} /><i className={styles.glint} />
    </div>
  )
}
