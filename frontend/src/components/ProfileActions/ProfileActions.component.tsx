import { Download, FolderGit2 } from 'lucide-react'

type ProfileActionsProps = {
  cvUrl?: string | null
  projectsUrl?: string
}

// Each button is only shown when Keystone has its link.
function ProfileActions({ cvUrl, projectsUrl }: ProfileActionsProps) {
  if (!cvUrl && !projectsUrl) return null

  return (
    <div className="profile-actions">
      {cvUrl && (
        <a className="button" href={cvUrl} download>
          <Download className="profile-actions__icon" aria-hidden="true" />
          Download CV
        </a>
      )}
      {projectsUrl && (
        <a className="button button--secondary" href={projectsUrl} target="_blank" rel="noopener noreferrer">
          <FolderGit2 className="profile-actions__icon" aria-hidden="true" />
          My Projects
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  )
}

export default ProfileActions
