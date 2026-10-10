import React from 'react';
import { Target, Zap, FolderKanban, Activity } from 'lucide-react';
import { Task, Project, NexusSettings } from '../../types/nexus';
import { getAccentStyles } from '../../utils/theme';

interface ProductivityWidgetProps {
  tasks: Task[];
  projects: Project[];
  settings: NexusSettings;
}

export const ProductivityWidget: React.FC<ProductivityWidgetProps> = ({
  tasks,
  projects,
  settings,
}) => {
  const accent = getAccentStyles(settings.accentColor);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Breakdown by priority
  const highPriority = tasks.filter((t) => t.priority === 'high');
  const highCompleted = highPriority.filter((t) => t.status === 'completed').length;

  const mediumPriority = tasks.filter((t) => t.priority === 'medium');
  const mediumCompleted = mediumPriority.filter((t) => t.status === 'completed').length;

  const lowPriority = tasks.filter((t) => t.priority === 'low');
  const lowCompleted = lowPriority.filter((t) => t.status === 'completed').length;

  // Projects status
  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;

  if (totalTasks === 0 && projects.length === 0) {
    return (
      <div className="py-10 text-center border border-dashed border-zinc-800 rounded-xl">
        <Activity className="w-7 h-7 text-zinc-600 mx-auto mb-2 stroke-[1.5]" />
        <p className="text-sm font-medium text-zinc-300">Sin datos de productividad registrados</p>
        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
          A medida que crees tareas y proyectos, este panel mostrará tu tasa de avance y distribución de prioridades.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* 1. Overall Completion Ratio */}
      <div className="flex flex-col justify-between p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-blue-400" />
              Tasa de Finalización
            </span>
            <span className="text-xs text-zinc-400 tabular-nums">
              {completedTasks}/{totalTasks}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white tabular-nums tracking-tight">
              {completionRate}%
            </span>
            <span className="text-xs text-zinc-400">completado</span>
          </div>

          <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${accent.bg}`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-zinc-500 mt-3 leading-relaxed">
          {completionRate >= 80
            ? 'Excelente avance. Has finalizado la mayor parte de tus tareas programadas.'
            : completionRate >= 50
            ? 'Ritmo constante. Sigue avanzando con tus tareas prioritarias.'
            : 'Tareas en curso. Conforme las vayas completando subirá tu porcentaje.'}
        </p>
      </div>

      {/* 2. Priority Distribution */}
      <div className="flex flex-col justify-between p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Distribución por Prioridad
            </span>
          </div>

          <div className="space-y-2">
            {/* High */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-rose-400 font-medium">Alta</span>
                <span className="text-zinc-400 tabular-nums">
                  {highCompleted}/{highPriority.length}
                </span>
              </div>
              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all"
                  style={{
                    width: `${highPriority.length > 0 ? (highCompleted / highPriority.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Medium */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-amber-400 font-medium">Media</span>
                <span className="text-zinc-400 tabular-nums">
                  {mediumCompleted}/{mediumPriority.length}
                </span>
              </div>
              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all"
                  style={{
                    width: `${mediumPriority.length > 0 ? (mediumCompleted / mediumPriority.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Low */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-zinc-400 font-medium">Baja</span>
                <span className="text-zinc-400 tabular-nums">
                  {lowCompleted}/{lowPriority.length}
                </span>
              </div>
              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-500 rounded-full transition-all"
                  style={{
                    width: `${lowPriority.length > 0 ? (lowCompleted / lowPriority.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-zinc-500 mt-3 flex items-center justify-between">
          <span>{pendingTasks} tareas pendientes</span>
          <span>{completedTasks} completadas</span>
        </div>
      </div>

      {/* 3. Project Status */}
      <div className="flex flex-col justify-between p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
              Estado de Proyectos
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
              <span className="text-[11px] text-zinc-400">En Curso</span>
              <p className="text-lg font-semibold text-emerald-400 mt-0.5 tabular-nums">
                {activeProjects}
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
              <span className="text-[11px] text-zinc-400">Completados</span>
              <p className="text-lg font-semibold text-blue-400 mt-0.5 tabular-nums">
                {completedProjects}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span>Almacenamiento</span>
          <span className="text-zinc-300">Local y privado</span>
        </div>
      </div>
    </div>
  );
};
