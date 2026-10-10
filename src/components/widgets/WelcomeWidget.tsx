import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, ListTodo, FolderKanban, Calendar } from 'lucide-react';
import { Task, Project, CalendarEvent, NexusSettings } from '../../types/nexus';
import { getAccentStyles } from '../../utils/theme';

interface WelcomeWidgetProps {
  settings: NexusSettings;
  tasks: Task[];
  projects: Project[];
  calendarEvents: CalendarEvent[];
}

export const WelcomeWidget: React.FC<WelcomeWidgetProps> = ({
  settings,
  tasks,
  projects,
  calendarEvents,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const accent = getAccentStyles(settings.accentColor);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = currentTime.getHours();
  let greeting = 'Buenos días';
  if (hours >= 12 && hours < 20) {
    greeting = 'Buenas tardes';
  } else if (hours >= 20 || hours < 6) {
    greeting = 'Buenas noches';
  }

  // Format time
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: settings.showSeconds ? '2-digit' : undefined,
    hour12: !settings.clockFormat24,
  };
  const formattedTime = currentTime.toLocaleTimeString('es-ES', timeOptions);

  // Format date
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  };
  const formattedDate = currentTime.toLocaleDateString('es-ES', dateOptions);
  const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  // Compute stats
  const todayStr = currentTime.toISOString().split('T')[0];
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTodayTasks = tasks.filter(
    (t) => t.status === 'completed' && t.completedAt === todayStr
  );
  const activeProjects = projects.filter((p) => p.status === 'active');
  const todayEvents = calendarEvents.filter((e) => e.date === todayStr);

  return (
    <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6">
      {/* Left Column: Greeting, User and Date */}
      <div className="flex flex-col justify-center space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {greeting}, {settings.userName}
        </h1>

        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <span>{capitalizedDate}</span>
          {settings.userTagline && (
            <>
              <span className="text-zinc-600">·</span>
              <span className="text-zinc-400">{settings.userTagline}</span>
            </>
          )}
        </div>
      </div>

      {/* Right Column: Clock & Clean Day Counters Strip */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 lg:gap-6 self-start lg:self-center">
        {/* Sleek Clock Box */}
        <div className="flex flex-col items-start sm:items-end">
          <div className="flex items-baseline gap-1 text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums">
            <span>{formattedTime}</span>
          </div>
          <div className="text-xs text-zinc-500 font-mono">
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </div>
        </div>

        {/* Separator on desktop */}
        <div className="hidden sm:block w-[1px] h-12 bg-zinc-800" />

        {/* Clean counters summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full sm:w-auto">
          <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-col min-w-[90px]">
            <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <ListTodo className="w-3 h-3 text-amber-400" />
              Pendientes
            </span>
            <span className="text-base font-semibold text-zinc-100 tabular-nums mt-0.5">
              {pendingTasks.length}
            </span>
          </div>

          <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-col min-w-[90px]">
            <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              Completadas
            </span>
            <span className="text-base font-semibold text-zinc-100 tabular-nums mt-0.5">
              {completedTodayTasks.length}
            </span>
          </div>

          <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-col min-w-[90px]">
            <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <FolderKanban className="w-3 h-3 text-blue-400" />
              Proyectos
            </span>
            <span className="text-base font-semibold text-zinc-100 tabular-nums mt-0.5">
              {activeProjects.length}
            </span>
          </div>

          <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-col min-w-[90px]">
            <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-indigo-400" />
              Agenda
            </span>
            <span className="text-base font-semibold text-zinc-100 tabular-nums mt-0.5">
              {todayEvents.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
