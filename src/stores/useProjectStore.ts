import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { Project } from '../types/project'
import { PROJECT_VERSION, STORAGE_KEYS } from '../utils/constants'
import { loadProjects, persistProjects } from '../services/storageService'
import { usePalletStore } from './usePalletStore'
import { usePlacementStore } from './usePlacementStore'
import { useProductStore } from './useProductStore'

interface ProjectState {
  projects: Project[]
  currentProjectId?: string
  bootstrap: () => void
  saveCurrentProject: (name: string, options?: Partial<Project>) => Project
  loadProject: (projectId: string) => void
  importProject: (project: Project) => void
  deleteProject: (projectId: string) => void
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  currentProjectId: undefined,
  bootstrap: () => {
    const projects = loadProjects(STORAGE_KEYS.projects)
    set({ projects })
  },
  saveCurrentProject: (name, options) => {
    const now = new Date().toISOString()
    const project: Project = {
      id: options?.id ?? get().currentProjectId ?? nanoid(),
      name,
      description: options?.description,
      holiday: options?.holiday ?? 'general',
      palletConfig: usePalletStore.getState().palletConfig,
      placements: usePlacementStore.getState().placements,
      products: useProductStore.getState().products,
      metadata: {
        createdAt: options?.metadata?.createdAt ?? now,
        updatedAt: now,
        createdBy: options?.metadata?.createdBy,
        tags: options?.metadata?.tags,
      },
      version: PROJECT_VERSION,
    }

    const projects = [project, ...get().projects.filter((entry) => entry.id !== project.id)]
    persistProjects(STORAGE_KEYS.projects, projects)
    set({ projects, currentProjectId: project.id })
    return project
  },
  loadProject: (projectId) => {
    const project = get().projects.find((entry) => entry.id === projectId)
    if (!project) {
      return
    }

    usePalletStore.getState().replaceConfig(project.palletConfig)
    usePlacementStore.getState().replacePlacements(project.placements)
    useProductStore.getState().replaceProducts(project.products)
    set({ currentProjectId: project.id })
  },
  importProject: (project) => {
    const projects = [project, ...get().projects.filter((entry) => entry.id !== project.id)]
    persistProjects(STORAGE_KEYS.projects, projects)
    set({ projects, currentProjectId: project.id })
    usePalletStore.getState().replaceConfig(project.palletConfig)
    usePlacementStore.getState().replacePlacements(project.placements)
    useProductStore.getState().replaceProducts(project.products)
  },
  deleteProject: (projectId) => {
    const projects = get().projects.filter((project) => project.id !== projectId)
    persistProjects(STORAGE_KEYS.projects, projects)
    set({ projects, currentProjectId: get().currentProjectId === projectId ? undefined : get().currentProjectId })
  },
}))
