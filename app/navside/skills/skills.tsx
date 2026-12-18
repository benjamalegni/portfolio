import { resume } from "@/data/resume"
import type { GithubSummary } from "@/lib/github-summary"
import PieChart from "@/components/ui/piechart"
import { Group, SectionHeading } from "../../dashboard/xp"

const flags: Record<string, string> = {
  Spanish: "🇦🇷", English: "🇬🇧", Finnish: "🇫🇮", Italian: "🇮🇹", French: "🇫🇷",
}

export default function SkillsPage({ summary }: { summary?: GithubSummary | null }) {
  return (
    <>
      <SectionHeading section="skills" />
      <Group title="GitHub statistics">
        {summary === undefined ? <p className="xp-note" role="status">Loading statistics…</p>
          : !summary?.totals.totalRepos ? <p className="xp-note">GitHub statistics unavailable.</p>
          : <div className="xp-language-stats">
            <div>
              <h3>Public repositories</h3>
              <p>{summary.totals.totalRepos} repositories · {summary.totals.totalStars} stars</p>
            </div>
            {summary.topLanguages.length > 0
              ? <PieChart data={summary.topLanguages.map(lang => ({ id: lang.name, value: lang.percentage }))} />
              : <p>No programming language data available.</p>}
          </div>}
      </Group>
      <Group title="Technical skills">
        <dl className="xp-skills">
          {resume.technicalSkills.sections.map(section =>
            <div key={section.title}><dt>{section.title}</dt><dd>{section.items.join(", ")}</dd></div>
          )}
        </dl>
      </Group>
      <Group title="Languages">
        {resume.languages.map(language => (
          <div className="xp-language" key={language.name}>
            <span aria-hidden="true">{flags[language.name]}</span>
            <div><h3>{language.name} · {language.level}</h3>{language.description}</div>
          </div>
        ))}
      </Group>
      <Group title="Soft skills">
        <ul>{resume.softSkills.map(skill => <li key={skill}>{skill}</li>)}</ul>
      </Group>
      <Group title="Interests"><p>{resume.interests.join(" · ")}</p></Group>
    </>
  )
}
