import type { Project } from '../types/project'
import { validateProjectFile } from './validationService'

export async function importProjectFromFile(file: File) {
  const raw = await file.text()
  const parsed = JSON.parse(raw) as unknown
  if (!validateProjectFile(parsed)) {
    throw new Error('Invalid project file')
  }

  return parsed as Project
}
