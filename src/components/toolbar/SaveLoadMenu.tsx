import * as Dialog from '@radix-ui/react-dialog'
import { FolderOpen, Save, Upload } from 'lucide-react'
import { useState } from 'react'
import { importProjectFromFile } from '../../services/shareService'
import { useProjectStore } from '../../stores/useProjectStore'

export function SaveLoadMenu() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const projects = useProjectStore((state) => state.projects)
  const currentProjectId = useProjectStore((state) => state.currentProjectId)
  const saveCurrentProject = useProjectStore((state) => state.saveCurrentProject)
  const loadProject = useProjectStore((state) => state.loadProject)
  const deleteProject = useProjectStore((state) => state.deleteProject)
  const importProject = useProjectStore((state) => state.importProject)

  return (
    <>
      <button
        className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-sm text-emerald-100"
        onClick={() => {
          const name = window.prompt('Project name', `Pallet ${new Date().toLocaleDateString()}`)
          if (name) {
            saveCurrentProject(name)
          }
        }}
      >
        <Save className="mr-2 inline size-4" />
        Save
      </button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <button className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-200">
            <FolderOpen className="mr-2 inline size-4" />
            Load
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50" />
          <Dialog.Content className="panel fixed left-1/2 top-1/2 w-[620px] max-w-[94vw] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-xl font-semibold text-white">Saved Projects</Dialog.Title>
              <label className="cursor-pointer rounded-full border border-sky-400/30 bg-sky-500/15 px-4 py-2 text-sm text-sky-100">
                <Upload className="mr-2 inline size-4" />
                Import `.pallet.json`
                <input
                  type="file"
                  accept=".json,.pallet.json"
                  className="hidden"
                  onChange={async (event) => {
                    const file = event.target.files?.[0]
                    if (!file) {
                      return
                    }

                    try {
                      const project = await importProjectFromFile(file)
                      importProject(project)
                      setError(undefined)
                      setOpen(false)
                    } catch (caughtError) {
                      setError(caughtError instanceof Error ? caughtError.message : 'Import failed')
                    }
                  }}
                />
              </label>
            </div>
            {error ? <div className="mt-3 text-sm text-rose-300">{error}</div> : null}
            <div className="mt-4 space-y-3">
              {projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 p-6 text-sm text-slate-400">
                  No saved projects yet.
                </div>
              ) : (
                projects.map((project) => (
                  <div
                    key={project.id}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${currentProjectId === project.id ? 'border-sky-400/30 bg-sky-500/10' : 'border-white/10 bg-slate-950/50'}`}
                  >
                    <div>
                      <div className="font-medium text-white">{project.name}</div>
                      <div className="text-xs text-slate-400">{project.metadata.updatedAt}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="rounded-full bg-sky-400 px-3 py-2 text-sm text-slate-950"
                        onClick={() => {
                          loadProject(project.id)
                          setOpen(false)
                        }}
                      >
                        Open
                      </button>
                      <button
                        className="rounded-full border border-white/10 px-3 py-2 text-sm text-slate-300"
                        onClick={() => deleteProject(project.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
