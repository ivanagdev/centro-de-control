import React, { useState } from 'react';
import { Plus, FolderKanban, Calendar, CheckCircle2, Clock, Trash2, Edit2, ChevronRight, Layers } from 'lucide-react';
import { Project, Task, ProjectStatus, NexusSettings } from '../../types/nexus';
import { DynamicIcon, AVAILABLE_ICONS } from '../DynamicIcon';
import { getAccentStyles } from '../../utils/theme';

interface ProjectsWidgetProps {
  projects: Project[];
  tasks: Task[];
  settings: NexusSettings;
  onAddProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  onAddTaskToProject: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onToggleTaskStatus: (id: string) => void;
}

export const ProjectsWidget: React.FC<ProjectsWidgetProps> = ({
  projects,
  tasks,
  settings,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onAddTaskToProject,
  onToggleTaskStatus,
}) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [newProjectTaskInput, setNewProjectTaskInput] = useState('');

  // Form state
  const [formState, setFormState] = useState<{
    name: string;
    description: string;
    color: string;
    icon: string;
    deadline: string;
    status: ProjectStatus;
  }>({
    name: '',
    description: '',
    color: 'blue',
    icon: 'FolderKanban',
    deadline: '',
    status: 'active',
  });

  const accent = getAccentStyles(settings.accentColor);

  const handleOpenCreateModal = () => {
    setEditingProject(null);
    setFormState({
      name: '',
      description: '',
      color: 'blue',
      icon: 'FolderKanban',
      deadline: '',
      status: 'active',
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEditModal = (p: Project, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingProject(p);
    setFormState({
      name: p.name,
      description: p.description || '',
      color: p.color || 'blue',
      icon: p.icon || 'FolderKanban',
      deadline: p.deadline || '',
      status: p.status,
    });
    setIsCreateModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;

    if (editingProject) {
      onUpdateProject({
        ...editingProject,
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        color: formState.color,
        icon: formState.icon,
        deadline: formState.deadline || undefined,
        status: formState.status,
      });
      if (selectedProject?.id === editingProject.id) {
        setSelectedProject({
          ...editingProject,
          name: formState.name.trim(),
          description: formState.description.trim() || undefined,
          color: formState.color,
          icon: formState.icon,
          deadline: formState.deadline || undefined,
          status: formState.status,
        });
      }
    } else {
      onAddProject({
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        color: formState.color,
        icon: formState.icon,
        deadline: formState.deadline || undefined,
        status: formState.status,
      });
    }

    setIsCreateModalOpen(false);
  };

  const handleAddQuickTaskToProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newProjectTaskInput.trim()) return;

    onAddTaskToProject({
      title: newProjectTaskInput.trim(),
      priority: 'medium',
      status: 'pending',
      projectId: selectedProject.id,
    });
    setNewProjectTaskInput('');
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-zinc-400">
          {projects.length === 0
            ? 'Agrupa y haz seguimiento a tus metas y proyectos.'
            : `${projects.length} ${projects.length === 1 ? 'proyecto' : 'proyectos'}`}
        </div>

        <button
          onClick={handleOpenCreateModal}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white ${accent.bg} ${accent.bgHover} transition-colors`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nuevo Proyecto</span>
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-zinc-800 rounded-xl">
          <FolderKanban className="w-7 h-7 text-zinc-600 mx-auto mb-2 stroke-[1.5]" />
          <p className="text-sm font-medium text-zinc-300">No hay proyectos activos</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
            Crea tu primer proyecto para organizar tus tareas y ver el progreso porcentual completado.
          </p>
          <button
            onClick={handleOpenCreateModal}
            className={`mt-4 px-3.5 py-1.5 text-xs font-medium rounded-lg text-white ${accent.bg} ${accent.bgHover} transition-colors`}
          >
            Crear primer proyecto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {projects.map((proj) => {
            const projectTasks = tasks.filter((t) => t.projectId === proj.id);
            const totalTasks = projectTasks.length;
            const completedTasks = projectTasks.filter((t) => t.status === 'completed').length;
            const hasTasks = totalTasks > 0;
            const progress = hasTasks ? Math.round((completedTasks / totalTasks) * 100) : null;

            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProject(proj)}
                className="group relative cursor-pointer flex flex-col justify-between p-3.5 rounded-lg bg-zinc-900/50 border border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-850/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="w-7 h-7 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-300">
                      <DynamicIcon name={proj.icon} className="w-3.5 h-3.5" />
                    </div>

                    <span
                      className={`text-[11px] font-medium ${
                        proj.status === 'active'
                          ? 'text-emerald-400'
                          : proj.status === 'completed'
                          ? 'text-blue-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {proj.status === 'active' ? 'Activo' : proj.status === 'completed' ? 'Completado' : 'Pausado'}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-white group-hover:text-blue-300 transition-colors line-clamp-1">
                    {proj.name}
                  </h3>

                  {proj.description && (
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                      {proj.description}
                    </p>
                  )}
                </div>

                {/* Bottom Progress Bar & Details */}
                <div className="mt-3 pt-2.5 border-t border-zinc-800/60 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>
                      {hasTasks ? `${completedTasks} de ${totalTasks} tareas` : 'Sin tareas'}
                    </span>
                    {hasTasks ? (
                      <span className="font-medium text-zinc-200 tabular-nums">{progress}%</span>
                    ) : (
                      <span className="text-[11px] text-zinc-500 italic">0%</span>
                    )}
                  </div>

                  <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${accent.bg}`}
                      style={{ width: `${progress ?? 0}%` }}
                    />
                  </div>

                  {proj.deadline && (
                    <div className="flex items-center gap-1 text-[11px] text-zinc-500 pt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>Entrega: {proj.deadline}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Detail Drawer / Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 relative flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-300">
                  <DynamicIcon name={selectedProject.icon} className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">{selectedProject.name}</h3>
                  <p className="text-xs text-zinc-400">{selectedProject.description || 'Sin descripción'}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(selectedProject)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-200 bg-zinc-800 rounded-md transition-colors"
                  title="Editar proyecto"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`¿Eliminar el proyecto "${selectedProject.name}"?`)) {
                      onDeleteProject(selectedProject.id);
                      setSelectedProject(null);
                    }
                  }}
                  className="p-1.5 text-zinc-400 hover:text-rose-400 bg-zinc-800 rounded-md transition-colors"
                  title="Eliminar proyecto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="p-1.5 text-zinc-400 hover:text-white bg-zinc-800 rounded-md transition-colors text-xs font-mono"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Content: Project Linked Tasks */}
            <div className="py-4 overflow-y-auto flex-1 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-300">
                  Tareas del Proyecto
                </span>
                {(() => {
                  const pTasks = tasks.filter((t) => t.projectId === selectedProject.id);
                  const completed = pTasks.filter((t) => t.status === 'completed').length;
                  return (
                    <span className="text-zinc-400">
                      {completed} de {pTasks.length} completadas ({pTasks.length > 0 ? Math.round((completed / pTasks.length) * 100) : 0}%)
                    </span>
                  );
                })()}
              </div>

              {/* Add task to project */}
              <form onSubmit={handleAddQuickTaskToProject} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Añadir tarea a este proyecto..."
                  value={newProjectTaskInput}
                  onChange={(e) => setNewProjectTaskInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
                <button
                  type="submit"
                  disabled={!newProjectTaskInput.trim()}
                  className={`px-3 py-1.5 ${accent.bg} text-white rounded-lg text-xs font-medium disabled:opacity-40 transition-colors`}
                >
                  Añadir
                </button>
              </form>

              {/* List */}
              <div className="space-y-1.5">
                {tasks.filter((t) => t.projectId === selectedProject.id).length === 0 ? (
                  <div className="py-6 text-center border border-dashed border-zinc-800 rounded-lg">
                    <p className="text-xs text-zinc-400">No hay tareas asociadas todavía</p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Escribe arriba para añadir una tarea vinculada.</p>
                  </div>
                ) : (
                  tasks
                    .filter((t) => t.projectId === selectedProject.id)
                    .map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80 gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTaskStatus(t.id)}
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            t.status === 'completed'
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-zinc-600 bg-zinc-900 text-transparent'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className={`text-xs flex-1 truncate ${
                            t.status === 'completed' ? 'line-through text-zinc-500' : 'text-zinc-200'
                          }`}
                        >
                          {t.title}
                        </span>
                        {t.dueDate && (
                          <span className="text-[11px] text-zinc-500">{t.dueDate}</span>
                        )}
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-4 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800 rounded-lg transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Create/Edit Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
            <h3 className="text-base font-semibold text-white mb-4">
              {editingProject ? 'Editar Proyecto' : 'Crear Proyecto'}
            </h3>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Rediseño web, Lanzamiento..."
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Breve resumen del objetivo..."
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Icono</label>
                  <select
                    value={formState.icon}
                    onChange={(e) => setFormState({ ...formState, icon: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Estado</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value as ProjectStatus })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="active">Activo</option>
                    <option value="paused">Pausado</option>
                    <option value="completed">Completado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Fecha Límite (Opcional)</label>
                <input
                  type="date"
                  value={formState.deadline}
                  onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-medium text-white rounded-lg ${accent.bg} ${accent.bgHover} transition-colors`}
                >
                  {editingProject ? 'Guardar Cambios' : 'Crear Proyecto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
