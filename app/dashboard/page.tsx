import { readdirSync } from "node:fs"
import { join } from "node:path"
import { fetchCommitsFromWorker, fetchUserRepos, githubUsername } from "@/lib/github"
import Desktop from "./desktop"
import "./xp.css"

export default async function Dashboard() {
  // Only request thumbnails that are present in this static export.
  const previews = readdirSync(join(process.cwd(), "public")).filter(file => file.endsWith("-preview.png"))
  const [repositories, yearly] = await Promise.all([
    fetchUserRepos(githubUsername).catch(() => []),
    fetchCommitsFromWorker(githubUsername, "year"),
  ])
  return <Desktop previews={previews} initialRepos={repositories} initialCommits={yearly?.totalCommits} />
}
