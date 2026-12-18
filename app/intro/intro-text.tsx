import { ArrowRight, FileText } from "lucide-react"
import { resume } from "@/data/resume"
import { PortfolioLink } from "./portfolio-startup"
import styles from "./intro-text.module.css"

export default function IntroText() {
  return (
    <section className={styles.panel}>
      <div className={styles.greeting}>Hi, I’m</div>
      <h1>Luka Malegni</h1>
      <h2>{resume.title}</h2>
      <p>{resume.profile}</p>
      <div className={styles.actions}>
        <PortfolioLink className={styles.enter}>
          Open portfolio <ArrowRight size={22} aria-hidden="true" />
        </PortfolioLink>
        <a className={styles.resume} href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/resume.pdf`} target="_blank" rel="noreferrer">
          <FileText size={19} aria-hidden="true" /> Resume
        </a>
      </div>
    </section>
  )
}
