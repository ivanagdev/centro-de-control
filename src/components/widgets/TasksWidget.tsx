import React, { useState } from 'react';
import { Plus, Check, Calendar, Trash2, Edit2, CheckSquare, Folder } from 'lucide-react';
import { Task, Project, Priority, NexusSettings } from '../../types/nexus';
import { getAccentStyles } from '../../utils/theme';

interface TasksWidgetProps {
  tasks: Task[];
  projects: Project[];
  settings: NexusSettings;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleTaskStatus: (id: string) => void;
}

type TaskFilter = 'all' | 'today' | 'pending' | 'completed' | 'overdue';

export const TasksWidget: React.FC<TasksWidgetProps> = ({
  tasks,
  projects,
  settings,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleTaskStatus,
}) => {
  const [filter, setFilter] = useState<TaskFilter>('pending');
  const [quickInput, setQuickInput] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Modal form state
  const [modalForm, setModalForm] = useState<{
    title: string;
    description: string;
    dueDate: string;
    dueTime: string;
    priority: Priority;
    projectId: string;
    category: string;
  }>({
    title: '',
    description: '',
    dueDate: '',
    dueTime: '',
    priority: 'medium',
    projectId: '',
    category: '',
  });

  const accent = getAccentStyles(settings.accentColor);
  const todayStr = new Date().toISOString().split('T')[0];

  const isOverdue = (task: Task) => {
    if (task.status === 'completed' || !task.dueDate) return false;
    return task.dueDate < todayStr;
  };

  const isDueToday = (task: Task) => {
    return task.dueDate === todayStr;
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'today') return isDueToday(t);
    if (filter === 'pending') return t.status === 'pending';
    if (filter === 'completed') return t.status === 'completed';
    if (filter === 'overdue') return isOverdue(t);
    return true;
  });

  // Calculate metrics
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const pendingCount = totalCount - completedCount;
  const overdueCount = tasks.filter(isOverdue).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    onAddTask({
      title: quickInput.trim(),
      priority: 'medium',
      status: 'pending',
      dueDate: todayStr,
    });
    setQuickInput('');
  };

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setModalForm({
      title: '',
      description: '',
      dueDate: todayStr,
      dueTime: '',
      priority: 'medium',
      projectId: projects[0]?.id || '',
      category: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate || '',
      dueTime: task.dueTime || '',
      priority: task.priority,
      projectId: task.projectId || '',
      category: task.category || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalForm.title.trim()) return;

    if (editingTask) {
      onUpdateTask({
        ...editingTask,
        title: modalForm.title.trim(),
        description: modalForm.description.trim() || undefined,
        dueDate: modalForm.dueDate || undefined,
        dueTime: modalForm.dueTime || undefined,
        priority: modalForm.priority,
        projectId: modalForm.projectId || undefined,
        category: modalForm.category.trim() || undefined,
      });
    } else {
      onAddTask({
        title: modalForm.title.trim(),
        description: modalForm.description.trim() || undefined,
        dueDate: modalForm.dueDate || undefined,
        dueTime: modalForm.dueTime || undefined,
        priority: modalForm.priority,
        status: 'pending',
        projectId: modalForm.projectId || undefined,
        category: modalForm.category.trim() || undefined,
      });
    }

    setIsModalOpen(false);
  };

  const getPriorityText = (p: Priority) => {
    switch (p) {
      case 'high':
        return <span className="text-[11px] text-rose-400 font-medium">Alta</span>;
      case 'medium':
        return <span className="text-[11px] text-amber-400 font-medium">Media</span>;
      case 'low':
        return <span className="text-[11px] text-zinc-400">Baja</span>;
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Header Row with Progress and Counters (only if tasks exist) */}
      {totalCount > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <div>
              Progreso: <span className="font-semibold text-zinc-200 tabular-nums">{progressPercent}%</span>
            </div>
            <span className="text-zinc-700">·</span>
            <div>
              Pendientes: <span className="text-zinc-200 font-medium tabular-nums">{pendingCount}</span>
            </div>
            {overdueCount > 0 && (
              <>
                <span className="text-zinc-700">·</span>
                <div>
                  Atrasadas: <span className="text-rose-400 font-medium tabular-nums">{overdueCount}</span>
                </div>
              </>
            )}
          </div>

          <div className="w-full sm:w-28 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${accent.bg}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Filter Tabs and Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {totalCount > 0 ? (
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {(
              [
                { id: 'pending', label: 'Pendientes', count: pendingCount },
                { id: 'today', label: 'Hoy', count: tasks.filter(isDueToday).length },
                { id: 'overdue', label: 'Atrasadas', count: overdueCount },
                { id: 'completed', label: 'Completadas', count: completedCount },
                { id: 'all', label: 'Todas', count: totalCount },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  filter === tab.id
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-850'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-75 tabular-nums">({tab.count})</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-zinc-400">
            Gestiona tus tareas y objetivos personales.
          </div>
        )}

        <button
          onClick={handleOpenAddModal}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white ${accent.bg} ${accent.bgHover} transition-colors ml-auto shrink-0`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nueva Tarea</span>
        </button>
      </div>

      {/* Quick Add Inline */}
      <form onSubmit={handleQuickAdd} className="flex items-center gap-2">
        <input
          type="text"
          placeholder="Escribe una tarea y pulsa Enter..."
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          className="flex-1 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
        />
        <button
          type="submit"
          disabled={!quickInput.trim()}
          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-750 disabled:opacity-40 text-zinc-200 rounded-lg text-xs font-medium transition-colors"
        >
          Añadir
        </button>
      </form>

      {/* Tasks List */}
      <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
        {filteredTasks.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-zinc-800 rounded-xl">
            <CheckSquare className="w-7 h-7 text-zinc-600 mx-auto mb-2 stroke-[1.5]" />
            <p className="text-sm font-medium text-zinc-300">
              {totalCount === 0 ? 'No hay tareas registradas' : 'No hay tareas en esta vista'}
            </p>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              {totalCount === 0
                ? 'Comienza creando una tarea para organizar tu día y seguir tu progreso.'
                : 'Todas las tareas correspondientes a este filtro han sido completadas.'}
            </p>
            {totalCount === 0 && (
              <button
                onClick={handleOpenAddModal}
                className={`mt-4 px-3.5 py-1.5 text-xs font-medium rounded-lg text-white ${accent.bg} ${accent.bgHover} transition-colors`}
              >
                Crear primera tarea
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const project = projects.find((p) => p.id === task.projectId);
            const overdue = isOverdue(task);
            const dueToday = isDueToday(task);

            return (
              <div
                key={task.id}
                className={`group flex items-start justify-between gap-3 p-2.5 rounded-lg border transition-colors ${
                  task.status === 'completed'
                    ? 'bg-zinc-950/40 border-zinc-800/40 opacity-60'
                    : overdue
                    ? 'bg-rose-950/10 border-rose-900/30 hover:border-rose-800/40'
                    : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-750'
                }`}
              >
                {/* Checkbox */}
                <button
                  type="button"
                  onClick={() => onToggleTaskStatus(task.id)}
                  className={`w-4 h-4 mt-0.5 rounded flex items-center justify-center shrink-0 transition-colors border ${
                    task.status === 'completed'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-zinc-600 hover:border-zinc-400 bg-zinc-900 text-transparent'
                  }`}
                  aria-label={task.status === 'completed' ? 'Marcar como pendiente' : 'Completar tarea'}
                >
                  <Check className="w-3 h-3 stroke-[2.5]" />
                </button>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs ${
                        task.status === 'completed'
                          ? 'line-through text-zinc-500'
                          : 'text-zinc-200 font-medium'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                      {task.description}
                    </p>
                  )}

                  {/* Clean unboxed metadata with separators */}
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-1 flex-wrap">
                    {getPriorityText(task.priority)}

                    {task.dueDate && (
                      <>
                        <span className="text-zinc-700">·</span>
                        <span
                          className={`flex items-center gap-1 ${
                            overdue
                              ? 'text-rose-400 font-medium'
                              : dueToday
                              ? 'text-amber-400 font-medium'
                              : 'text-zinc-400'
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          {dueToday ? 'Hoy' : task.dueDate}
                          {task.dueTime && ` ${task.dueTime}`}
                        </span>
                      </>
                    )}

                    {project && (
                      <>
                        <span className="text-zinc-700">·</span>
                        <span className="text-zinc-400 flex items-center gap-1">
                          <Folder className="w-3 h-3 text-zinc-500" />
                          {project.name}
                        </span>
                      </>
                    )}

                    {task.category && (
                      <>
                        <span className="text-zinc-700">·</span>
                        <span className="text-zinc-400">{task.category}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(task)}
                    className="p-1 text-zinc-400 hover:text-zinc-200 transition-colors"
                    title="Editar tarea"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1 text-zinc-400 hover:text-rose-400 transition-colors"
                    title="Eliminar tarea"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Task Creation / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
            <h3 className="text-base font-semibold text-white mb-4">
              {editingTask ? 'Editar Tarea' : 'Nueva Tarea'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Título</label>
                <input
                  type="text"
                  required
                  placeholder="¿Qué necesitas hacer?"
                  value={modalForm.title}
                  onChange={(e) => setModalForm({ ...modalForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Descripción (Opcional)</label>
                <textarea
                  rows={2}
                  placeholder="Detalles adicionales..."
                  value={modalForm.description}
                  onChange={(e) => setModalForm({ ...modalForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Fecha límite</label>
                  <input
                    type="date"
                    value={modalForm.dueDate}
                    onChange={(e) => setModalForm({ ...modalForm, dueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Hora límite</label>
                  <input
                    type="time"
                    value={modalForm.dueTime}
                    onChange={(e) => setModalForm({ ...modalForm, dueTime: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Prioridad</label>
                  <select
                    value={modalForm.priority}
                    onChange={(e) => setModalForm({ ...modalForm, priority: e.target.value as Priority })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Proyecto</label>
                  <select
                    value={modalForm.projectId}
                    onChange={(e) => setModalForm({ ...modalForm, projectId: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="">Sin proyecto</option>
                    {projects.map((proj) => (
                      <option key={proj.id} value={proj.id}>
                        {proj.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-medium text-white rounded-lg ${accent.bg} ${accent.bgHover} transition-colors`}
                >
                  {editingTask ? 'Guardar Cambios' : 'Crear Tarea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
