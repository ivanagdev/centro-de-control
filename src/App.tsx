import React, { useState, useEffect } from 'react';
import {
  Compass,
  LayoutGrid,
  CheckCircle,
  FileText,
  Calendar as CalendarIcon,
  CloudSun,
  Layers,
  Activity,
  Terminal,
  Clock,
  Bookmark,
  FolderKanban
} from 'lucide-react';
import {
  NexusState,
  NexusSettings,
  Shortcut,
  Task,
  Project,
  CalendarEvent,
  Note,
  WeatherLocation,
  WidgetConfig
} from './types/nexus';
import {
  loadNexusState,
  saveNexusState,
  defaultSettings
} from './services/storage';
import { BACKGROUND_PRESETS } from './utils/backgrounds';
import { Header } from './components/Header';
import { WidgetWrapper } from './components/WidgetWrapper';
import { WelcomeWidget } from './components/widgets/WelcomeWidget';
import { ShortcutsWidget } from './components/widgets/ShortcutsWidget';
import { TasksWidget } from './components/widgets/TasksWidget';
import { ProjectsWidget } from './components/widgets/ProjectsWidget';
import { CalendarWidget } from './components/widgets/CalendarWidget';
import { WeatherWidget } from './components/widgets/WeatherWidget';
import { NotesWidget } from './components/widgets/NotesWidget';
import { ProductivityWidget } from './components/widgets/ProductivityWidget';
import { CommandPalette } from './components/CommandPalette';
import { CustomizeWidgetsModal } from './components/CustomizeWidgetsModal';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [state, setState] = useState<NexusState>(() => loadNexusState());
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Auto-save on state change
  useEffect(() => {
    saveNexusState(state);
  }, [state]);

  // Keyboard shortcut for command palette (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Update settings helper
  const handleUpdateSettings = (newSettings: NexusSettings) => {
    setState((prev) => ({ ...prev, settings: newSettings }));
  };

  // Restore state helper
  const handleRestoreState = (newState: NexusState) => {
    setState(newState);
    saveNexusState(newState);
  };

  // Shortcut actions
  const handleAddShortcut = (data: Omit<Shortcut, 'id' | 'order'>) => {
    const newSc: Shortcut = {
      ...data,
      id: `sc-${Date.now()}`,
      order: state.shortcuts.length,
    };
    setState((prev) => ({ ...prev, shortcuts: [...prev.shortcuts, newSc] }));
  };

  const handleUpdateShortcut = (shortcut: Shortcut) => {
    setState((prev) => ({
      ...prev,
      shortcuts: prev.shortcuts.map((s) => (s.id === shortcut.id ? shortcut : s)),
    }));
  };

  const handleDeleteShortcut = (id: string) => {
    setState((prev) => ({
      ...prev,
      shortcuts: prev.shortcuts.filter((s) => s.id !== id),
    }));
  };

  const handleToggleFavoriteShortcut = (id: string) => {
    setState((prev) => ({
      ...prev,
      shortcuts: prev.shortcuts.map((s) =>
        s.id === id ? { ...s, isFavorite: !s.isFavorite } : s
      ),
    }));
  };

  // Task actions
  const handleAddTask = (data: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...data,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const handleUpdateTask = (task: Task) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === task.id ? task : t)),
    }));
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const handleToggleTaskStatus = (id: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const newStatus = t.status === 'pending' ? 'completed' : 'pending';
        return {
          ...t,
          status: newStatus,
          completedAt: newStatus === 'completed' ? todayStr : undefined,
        };
      }),
    }));
  };

  // Project actions
  const handleAddProject = (data: Omit<Project, 'id' | 'createdAt'>) => {
    const newProj: Project = {
      ...data,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, projects: [...prev.projects, newProj] }));
  };

  const handleUpdateProject = (proj: Project) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === proj.id ? proj : p)),
    }));
  };

  const handleDeleteProject = (id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  // Calendar actions
  const handleAddCalendarEvent = (data: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...data,
      id: `ev-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, newEvent],
    }));
  };

  const handleUpdateCalendarEvent = (ev: CalendarEvent) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.map((e) => (e.id === ev.id ? ev : e)),
    }));
  };

  const handleDeleteCalendarEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }));
  };

  // Note actions
  const handleAddNote = (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newId = `note-${Date.now()}`;
    const newNote: Note = {
      ...data,
      id: newId,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
    return newId;
  };

  const handleUpdateNote = (note: Note) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === note.id ? note : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleTogglePinNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, isPinned: !n.isPinned } : n
      ),
    }));
  };

  // Weather actions
  const handleUpdateWeatherLocation = (loc: WeatherLocation) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, weatherLocation: loc },
    }));
  };

  const handleToggleWeatherUnit = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        weatherUnit:
          prev.settings.weatherUnit === 'celsius' ? 'fahrenheit' : 'celsius',
      },
    }));
  };

  // Widget layout customization
  const handleToggleWidgetVisibility = (id: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        widgets: prev.settings.widgets.map((w) =>
          w.id === id ? { ...w, isVisible: !w.isVisible } : w
        ),
      },
    }));
  };

  const handleMoveWidget = (id: string, direction: 'up' | 'down') => {
    const list = [...state.settings.widgets].sort((a, b) => a.order - b.order);
    const index = list.findIndex((w) => w.id === id);
    if (index < 0) return;

    if (direction === 'up' && index > 0) {
      const prevWidget = list[index - 1];
      const currWidget = list[index];
      const tempOrder = prevWidget.order;
      prevWidget.order = currWidget.order;
      currWidget.order = tempOrder;
    } else if (direction === 'down' && index < list.length - 1) {
      const nextWidget = list[index + 1];
      const currWidget = list[index];
      const tempOrder = nextWidget.order;
      nextWidget.order = currWidget.order;
      currWidget.order = tempOrder;
    }

    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, widgets: list },
    }));
  };

  const handleChangeWidgetColSpan = (id: string, span: 1 | 2 | 3) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        widgets: prev.settings.widgets.map((w) =>
          w.id === id ? { ...w, colSpan: span } : w
        ),
      },
    }));
  };

  const handleResetWidgetLayout = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        widgets: defaultSettings.widgets,
      },
    }));
  };

  // Compute background styling
  const { backgroundType, customBackgroundUrl, backgroundOverlayOpacity } = state.settings;
  let bgImageUrl = '';
  let isGrid = false;

  if (backgroundType === 'custom_url' && customBackgroundUrl) {
    bgImageUrl = customBackgroundUrl;
  } else if (backgroundType === 'carbon_grid') {
    isGrid = true;
  } else {
    const preset = BACKGROUND_PRESETS.find((p) => p.id === backgroundType);
    if (preset?.url) {
      bgImageUrl = preset.url;
    }
  }

  // Render individual widget component
  const renderWidgetContent = (widget: WidgetConfig) => {
    switch (widget.type) {
      case 'welcome':
        return (
          <WelcomeWidget
            settings={state.settings}
            tasks={state.tasks}
            projects={state.projects}
            calendarEvents={state.calendarEvents}
          />
        );
      case 'shortcuts':
        return (
          <ShortcutsWidget
            shortcuts={state.shortcuts}
            settings={state.settings}
            onAddShortcut={handleAddShortcut}
            onUpdateShortcut={handleUpdateShortcut}
            onDeleteShortcut={handleDeleteShortcut}
            onToggleFavorite={handleToggleFavoriteShortcut}
          />
        );
      case 'tasks':
        return (
          <TasksWidget
            tasks={state.tasks}
            projects={state.projects}
            settings={state.settings}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleTaskStatus={handleToggleTaskStatus}
          />
        );
      case 'projects':
        return (
          <ProjectsWidget
            projects={state.projects}
            tasks={state.tasks}
            settings={state.settings}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onAddTaskToProject={handleAddTask}
            onToggleTaskStatus={handleToggleTaskStatus}
          />
        );
      case 'calendar':
        return (
          <CalendarWidget
            events={state.calendarEvents}
            settings={state.settings}
            onAddEvent={handleAddCalendarEvent}
            onUpdateEvent={handleUpdateCalendarEvent}
            onDeleteEvent={handleDeleteCalendarEvent}
          />
        );
      case 'weather':
        return (
          <WeatherWidget
            settings={state.settings}
            onUpdateLocation={handleUpdateWeatherLocation}
            onToggleUnit={handleToggleWeatherUnit}
          />
        );
      case 'notes':
        return (
          <NotesWidget
            notes={state.notes}
            settings={state.settings}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onTogglePin={handleTogglePinNote}
          />
        );
      case 'productivity':
        return (
          <ProductivityWidget
            tasks={state.tasks}
            projects={state.projects}
            settings={state.settings}
          />
        );
      default:
        return null;
    }
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'welcome':
        return <Clock className="w-4 h-4" />;
      case 'shortcuts':
        return <Bookmark className="w-4 h-4" />;
      case 'tasks':
        return <CheckCircle className="w-4 h-4" />;
      case 'projects':
        return <FolderKanban className="w-4 h-4" />;
      case 'calendar':
        return <CalendarIcon className="w-4 h-4" />;
      case 'weather':
        return <CloudSun className="w-4 h-4" />;
      case 'notes':
        return <FileText className="w-4 h-4" />;
      case 'productivity':
        return <Activity className="w-4 h-4" />;
      default:
        return <LayoutGrid className="w-4 h-4" />;
    }
  };

  const visibleWidgets = [...state.settings.widgets]
    .filter((w) => w.isVisible)
    .sort((a, b) => a.order - b.order);

  return (
    <div
      className="min-h-screen text-zinc-100 relative selection:bg-blue-500/30 selection:text-blue-200"
      style={{
        backgroundColor: state.settings.theme === 'oled' ? '#000000' : state.settings.theme === 'light' ? '#f4f4f5' : '#09090b',
      }}
    >
      {/* Background Image Layer (if active) */}
      {bgImageUrl && (
        <div
          className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat transition-all duration-700 pointer-events-none"
          style={{
            backgroundImage: `url(${bgImageUrl})`,
          }}
        />
      )}

      {/* Dark Overlay Layer for maximum readability */}
      {bgImageUrl && (
        <div
          className="fixed inset-0 z-0 pointer-events-none transition-all duration-300"
          style={{
            backgroundColor: state.settings.theme === 'oled' ? '#000000' : '#09090b',
            opacity: backgroundOverlayOpacity,
          }}
        />
      )}

      {/* Top Header */}
      <div className="relative z-10">
        <Header
          settings={state.settings}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenCustomize={() => setIsCustomizeOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* Main Dashboard Content Viewport */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-16">
          {visibleWidgets.length === 0 ? (
            <div className="py-20 text-center rounded-2xl bg-zinc-900 border border-zinc-800 p-8">
              <LayoutGrid className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-white">Todos los widgets están ocultos</h3>
              <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
                Has ocultado todos los paneles. Abre el gestor de widgets para activar los que necesites en tu pantalla.
              </p>
              <button
                onClick={() => setIsCustomizeOpen(true)}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors"
              >
                Abrir Gestor de Widgets
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-5">
              {visibleWidgets.map((widget) => (
                <WidgetWrapper
                  key={widget.id}
                  config={widget}
                  accentColor={state.settings.accentColor}
                  glassBlur={state.settings.glassBlur}
                  glassOpacity={state.settings.glassOpacity}
                  theme={state.settings.theme}
                  icon={getWidgetIcon(widget.type)}
                  onHideWidget={handleToggleWidgetVisibility}
                  onMoveWidget={handleMoveWidget}
                  onChangeColSpan={handleChangeWidgetColSpan}
                >
                  {renderWidgetContent(widget)}
                </WidgetWrapper>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        state={state}
      />

      {isCustomizeOpen && (
        <CustomizeWidgetsModal
          widgets={state.settings.widgets}
          settings={state.settings}
          onClose={() => setIsCustomizeOpen(false)}
          onToggleVisibility={handleToggleWidgetVisibility}
          onMoveOrder={handleMoveWidget}
          onChangeColSpan={handleChangeWidgetColSpan}
          onResetLayout={handleResetWidgetLayout}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          settings={state.settings}
          fullState={state}
          onClose={() => setIsSettingsOpen(false)}
          onUpdateSettings={handleUpdateSettings}
          onRestoreState={handleRestoreState}
        />
      )}
    </div>
  );
}
