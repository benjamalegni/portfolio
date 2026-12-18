import styles from "./portfolio-startup.module.css"

export default function Monogram() {
  return (
    <svg className={styles.mark} viewBox="0 0 208 106" aria-hidden="true">
      <defs>
        <linearGradient id="lm-red" x2="1" y2=".35">
          <stop stopColor="#ff5111" /><stop offset=".42" stopColor="#ff9440" /><stop offset="1" stopColor="#e22402" />
        </linearGradient>
        <linearGradient id="lm-blue" x2=".85" y2=".35">
          <stop stopColor="#0958bf" /><stop offset=".46" stopColor="#1abaff" /><stop offset="1" stopColor="#0556c9" />
        </linearGradient>
        <linearGradient id="lm-green" x1="0" y1=".3" x2="1" y2=".55">
          <stop stopColor="#4ba512" /><stop offset=".38" stopColor="#a4e918" /><stop offset="1" stopColor="#509401" />
        </linearGradient>
        <linearGradient id="lm-gold" x1="0" y1=".55" x2="1" y2=".35">
          <stop stopColor="#ed8300" /><stop offset=".62" stopColor="#ffde27" /><stop offset="1" stopColor="#ffab02" />
        </linearGradient>
        <linearGradient id="lm-glass" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".58" /><stop offset="1" stopColor="#fff" stopOpacity=".09" />
        </linearGradient>
      </defs>
      <g transform="translate(24 5) skewX(-12)" fill="url(#lm-glass)">
        <g className={styles.piece}>
          <path fill="url(#lm-red)" d="M0 65V4Q0 0 4 0H31V62Q16 58 0 65Z" />
          <path d="M2 37V5Q2 2 5 2H29V26Q13 29 2 37Z" />
        </g>
        <g className={styles.piece}>
          <path fill="url(#lm-blue)" d="M0 69Q15 62 31 66H64V96H4Q0 96 0 92Z" />
          <path d="M2 70Q16 64 31 68H62V77Q37 71 2 83Z" />
        </g>
        <g className={styles.piece}>
          <path fill="url(#lm-green)" d="M69 96V4Q69 0 73 0H97L122 40V84L96 44V96Z" />
          <path d="M71 32V5Q71 2 74 2H96L117 36Q97 27 71 32Z" />
        </g>
        <g className={styles.piece}>
          <path fill="url(#lm-gold)" d="M126 40L151 0H175Q179 0 179 4V92Q179 96 175 96H152V44L126 84Z" />
          <path d="M129 39L152 2H174Q177 2 177 5V26Q150 28 129 39Z" />
        </g>
      </g>
    </svg>
  )
}
