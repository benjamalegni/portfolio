import Bubbles from "./intro/bubbles"
import { MapPin } from "lucide-react"
import { SelectionBackdrop } from "@/components/desktop-selection"
import { visitedCountries } from "@/data/visitedCountries"
import GlobeReveal from "./intro/rotatingGlobe/GlobeReveal"
import IntroText from "./intro/intro-text"
import styles from "./intro/intro-text.module.css"

export default function HomePage() {
  return (
    <main className={styles.welcome} style={{ backgroundImage: `url("${process.env.NEXT_PUBLIC_BASE_PATH || ""}/assets/aero/lake.webp")` }}>
      <Bubbles />
      <SelectionBackdrop />
      <div className={styles.scene}>
        <IntroText />
        <figure className={styles.planet}>
          <div className={styles.canvas}>
            <GlobeReveal />
          </div>
          <figcaption>
            <MapPin size={17} aria-hidden="true" />
            <strong>{visitedCountries.length} countries visited</strong>
            <span>Tap a marker to explore</span>
          </figcaption>
        </figure>
      </div>
    </main>
  )
}
