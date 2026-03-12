import type { Project } from '../types/project'

export interface ProjectStorageAdapter {
  listProjects: () => Project[]
  saveProjects: (projects: Project[]) => void
}

export function createLocalStorageAdapter(storageKey: string): ProjectStorageAdapter {
  return {
    listProjects: () => {
      const raw = localStorage.getItem(storageKey)
      if (!raw) {
        return []
      }

      try {
        return JSON.parse(raw) as Project[]
      } catch {
        return []
      }
    },
    saveProjects: (projects) => {
      localStorage.setItem(storageKey, JSON.stringify(projects))
    },
  }
}

export function loadProjects(storageKey: string): Project[] {
  return createLocalStorageAdapter(storageKey).listProjects()
}

export function persistProjects(storageKey: string, projects: Project[]) {
  createLocalStorageAdapter(storageKey).saveProjects(projects)
}
