import { resume } from "@/data/resume"
import { basePath } from "../dashboard/xp"
import { EyeBallzSidebarVideo } from "./eye-ballz-sidebar-video"

export function Profile() {
  return (
    <div className="xp-profile">
      <EyeBallzSidebarVideo src={`${basePath}/assets/videos/eye-ballz.mp4`} />
      <div>
        <strong>Luka Malegni</strong>
        <p>{resume.title}</p>
      </div>
    </div>
  )
}
