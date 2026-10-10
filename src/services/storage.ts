import { NexusState, NexusSettings, WidgetConfig } from '../types/nexus';

const STORAGE_KEY = 'nexus_dashboard_state_v1';

const defaultWidgets: WidgetConfig[] = [
  { id: 'w-welcome', type: 'welcome', title: 'Resumen', isVisible: true, colSpan: 3, order: 0 },
  { id: 'w-shortcuts', type: 'shortcuts', title: 'Accesos Directos', isVisible: true, colSpan: 2, order: 1 },
  { id: 'w-weather', type: 'weather', title: 'El Tiempo', isVisible: true, colSpan: 1, order: 2 },
  { id: 'w-tasks', type: 'tasks', title: 'Tareas', isVisible: true, colSpan: 2, order: 3 },
  { id: 'w-calendar', type: 'calendar', title: 'Calendario', isVisible: true, colSpan: 1, order: 4 },
  { id: 'w-projects', type: 'projects', title: 'Proyectos', isVisible: true, colSpan: 2, order: 5 },
  { id: 'w-notes', type: 'notes', title: 'Notas', isVisible: true, colSpan: 1, order: 6 },
  { id: 'w-productivity', type: 'productivity', title: 'Productividad', isVisible: true, colSpan: 3, order: 7 },
];

export const defaultSettings: NexusSettings = {
  theme: 'dark',
  accentColor: 'blue',
  backgroundType: 'none',
  customBackgroundUrl: '',
  backgroundOverlayOpacity: 1,
  glassBlur: 'none',
  glassOpacity: 0.95,
  userName: 'Iván',
  userTagline: 'Organiza tus proyectos, tareas y herramientas en un solo lugar.',
  clockFormat24: true,
  showSeconds: false,
  weatherLocation: {
    name: 'Madrid, España',
    country: 'España',
    latitude: 40.4168,
    longitude: -3.7038,
  },
  weatherUnit: 'celsius',
  openLinksInNewTab: true,
  compactGrid: false,
  widgets: defaultWidgets,
};

// Known demo records to clean up if lingering from previous seed
const DEMO_SHORTCUT_IDS = new Set(['sc-1', 'sc-2', 'sc-3', 'sc-4', 'sc-5', 'sc-6', 'sc-7', 'sc-8']);
const DEMO_TASK_IDS = new Set(['task-1', 'task-2', 'task-3', 'task-4']);
const DEMO_PROJECT_IDS = new Set(['proj-1', 'proj-2', 'proj-3']);
const DEMO_EVENT_IDS = new Set(['ev-1', 'ev-2', 'ev-3']);
const DEMO_NOTE_IDS = new Set(['note-1', 'note-2']);

// 100% empty initial state - NO demo content
export const initialStarterState: NexusState = {
  shortcuts: [],
  tasks: [],
  projects: [],
  calendarEvents: [],
  notes: [],
  settings: defaultSettings,
};

export function loadNexusState(): NexusState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveNexusState(initialStarterState);
      return initialStarterState;
    }

    const parsed = JSON.parse(raw);

    // Filter out any lingering preloaded demo records, keeping only user-created data
    const userShortcuts = Array.isArray(parsed.shortcuts)
      ? parsed.shortcuts.filter((s: { id: string }) => !DEMO_SHORTCUT_IDS.has(s.id))
      : [];
    const userTasks = Array.isArray(parsed.tasks)
      ? parsed.tasks.filter((t: { id: string }) => !DEMO_TASK_IDS.has(t.id))
      : [];
    const userProjects = Array.isArray(parsed.projects)
      ? parsed.projects.filter((p: { id: string }) => !DEMO_PROJECT_IDS.has(p.id))
      : [];
    const userEvents = Array.isArray(parsed.calendarEvents)
      ? parsed.calendarEvents.filter((e: { id: string }) => !DEMO_EVENT_IDS.has(e.id))
      : [];
    const userNotes = Array.isArray(parsed.notes)
      ? parsed.notes.filter((n: { id: string }) => !DEMO_NOTE_IDS.has(n.id))
      : [];

    // Clean user settings (remove sci-fi Commander defaults if present)
    const storedSettings = parsed.settings || {};
    const cleanUserName =
      storedSettings.userName === 'Comandante' ? 'Iván' : storedSettings.userName || defaultSettings.userName;
    const cleanTagline =
      storedSettings.userTagline === 'Sistemas sincronizados. Listo para la jornada.' ||
      storedSettings.userTagline === 'Todos los sistemas operativos en óptimo rendimiento.'
        ? defaultSettings.userTagline
        : storedSettings.userTagline || defaultSettings.userTagline;

    // Reset background to clean minimal if it was set to cyberpunk
    const cleanBackgroundType =
      storedSettings.backgroundType === 'quantum_nebula' || storedSettings.backgroundType === 'cyber_metropolis'
        ? 'none'
        : storedSettings.backgroundType || 'none';

    const mergedSettings: NexusSettings = {
      ...defaultSettings,
      ...storedSettings,
      userName: cleanUserName,
      userTagline: cleanTagline,
      backgroundType: cleanBackgroundType,
      widgets: Array.isArray(storedSettings.widgets) ? storedSettings.widgets : defaultWidgets,
    };

    const cleanedState: NexusState = {
      shortcuts: userShortcuts,
      tasks: userTasks,
      projects: userProjects,
      calendarEvents: userEvents,
      notes: userNotes,
      settings: mergedSettings,
    };

    // Save cleaned state immediately
    saveNexusState(cleanedState);
    return cleanedState;
  } catch (error) {
    console.error('Error al cargar datos de NEXUS desde localStorage:', error);
    return initialStarterState;
  }
}

export function saveNexusState(state: NexusState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Error al guardar datos de NEXUS en localStorage:', error);
    return false;
  }
}

export function exportBackupJSON(state: NexusState): void {
  const exportPayload = {
    app: 'NEXUS',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    data: state,
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  const dateTag = new Date().toISOString().split('T')[0];
  downloadAnchor.setAttribute('download', `nexus-backup-${dateTag}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function validateAndParseBackup(jsonString: string): { isValid: boolean; data?: NexusState; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed) return { isValid: false, error: 'El archivo está vacío o no es un JSON válido.' };

    const candidate = parsed.data || parsed;
    if (!candidate.settings) {
      return { isValid: false, error: 'El archivo no contiene la estructura requerida de NEXUS.' };
    }

    const state: NexusState = {
      shortcuts: Array.isArray(candidate.shortcuts) ? candidate.shortcuts : [],
      tasks: Array.isArray(candidate.tasks) ? candidate.tasks : [],
      projects: Array.isArray(candidate.projects) ? candidate.projects : [],
      calendarEvents: Array.isArray(candidate.calendarEvents) ? candidate.calendarEvents : [],
      notes: Array.isArray(candidate.notes) ? candidate.notes : [],
      settings: {
        ...defaultSettings,
        ...(candidate.settings || {}),
      },
    };

    return { isValid: true, data: state };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Error desconocido al procesar el archivo.';
    return { isValid: false, error: errorMsg };
  }
}

export function resetAllData(): NexusState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error(e);
  }
  return initialStarterState;
}
