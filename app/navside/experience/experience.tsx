import { resume } from "@/data/resume"
import { Group, Icon, resumeUrl, SectionHeading } from "../../dashboard/xp"

export default function ExperiencePage() {
  return (
    <>
      <SectionHeading section="experience">
        <a className="xp-button" href={resumeUrl} download><Icon name="resume" />Download resume</a>
      </SectionHeading>
      <Group title="Work experience">
        {resume.workExperience.map(job => (
          <article className="xp-record" key={job.company}>
            <Icon name="case" size={32} />
            <div>
              <h3>{job.title}</h3>
              <p>{"url" in job ? <a href={job.url} target="_blank" rel="noreferrer">{job.company}</a> : job.company} · {job.location}</p>
              <small>{job.startDate} – {job.endDate}</small>
              {job.description && <p>{job.description}</p>}
              <ul>{job.achievements.map(text => <li key={text}>{text}</li>)}</ul>
            </div>
          </article>
        ))}
      </Group>
      <Group title="Education">
        {resume.education.map(education => (
          <article className="xp-record" key={education.degree}>
            <Icon name="resume" size={32} />
            <div>
              <h3>{education.degree}</h3>
              <p>{education.university} · {education.location}</p>
              <small>{[education.startDate, education.endDate].filter(Boolean).join(" – ")}</small>
              {education.description && <p>{education.description}</p>}
            </div>
          </article>
        ))}
      </Group>
      <Group title="Certifications">
        {resume.certifications.map(cert => (
          <article className="xp-record" key={cert.name}>
            <Icon name="resume" size={28} />
            <div>
              <h3>{cert.name} · {cert.date}</h3>
              <p>{cert.organization}</p>
              <small>{cert.details}</small>
            </div>
          </article>
        ))}
      </Group>
    </>
  )
}
