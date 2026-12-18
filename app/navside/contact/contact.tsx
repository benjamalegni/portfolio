import { useState, type FormEvent } from "react"
import { resume } from "@/data/resume"
import { basePath, github, Group, Icon, resumeUrl, SectionHeading } from "../../dashboard/xp"

const worker = process.env.NEXT_PUBLIC_PORTFOLIO_WORKER_URL?.replace(/\/$/, "")
const contactEndpoint = worker ? `${worker}/message` : `${basePath}/api/contact`

export default function ContactPage() {
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string }>()
  const { email, phone, linkedin, location } = resume.contact

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    setSending(true)
    setResult(undefined)
    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: fields.get("name"),
          email: fields.get("email"),
          subject: fields.get("subject"),
          message: `${fields.get("message")}\n\nSender email: ${fields.get("email")}`,
        }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setResult({ ok: false, message: data?.error || "Could not send your message." })
        return
      }
      setResult({ ok: true, message: "Message sent!" })
      form.reset()
    } catch {
      setResult({ ok: false, message: "Could not connect. Try again or email me directly." })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <SectionHeading section="contact" />
      <Group title="Address book">
        <div className="xp-contact">
          <Icon name="luka" size={66} />
          <div>
            <h3>Luka Malegni</h3>
            <a href={`mailto:${email}`}>{email}</a>
            <p><a href={`tel:${phone.replaceAll(" ", "")}`}>{phone}</a> · {location}</p>
          </div>
          <div className="xp-actions">
            <a href={linkedin} target="_blank" rel="noreferrer"><Icon name="user" />LinkedIn</a>
            <a href={github} target="_blank" rel="noreferrer"><Icon name="internet" />GitHub</a>
          </div>
        </div>
      </Group>
      <Group title="New message">
        <form className="xp-mail" onSubmit={submit}>
          <fieldset disabled={sending}>
            <label>Your name<input name="name" autoComplete="name" required /></label>
            <label>Your email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Subject<input name="subject" required /></label>
            <textarea name="message" aria-label="Your message" placeholder="Type your message here…" rows={7} required />
            <div className="xp-actions">
              <button className="xp-button" type="submit"><Icon name="mail" />{sending ? "Sending…" : "Send Message"}</button>
              {result && <span role="status" className={result.ok ? "xp-success" : "xp-error"}>{result.message}</span>}
            </div>
          </fieldset>
        </form>
      </Group>
      <Group title="Resume">
        <div className="xp-actions">
          <a href={resumeUrl} target="_blank" rel="noreferrer"><Icon name="resume" />View resume</a>
          <a href={resumeUrl} download>Download PDF</a>
        </div>
        <iframe src={resumeUrl} loading="lazy" title="Resume preview" />
      </Group>
    </>
  )
}
