export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';
export type ProjectStatus = 'active' | 'paused' | 'completed';

export interface Shortcut {
  id: string;
  title: string;
  url: string;
  icon: string; // Lucide icon name or emoji
  category: string;
  isFavorite: boolean;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // YYYY-MM-DD or ISO
  dueTime?: string; // HH:MM
  priority: Priority;
  status: TaskStatus;
  category?: string;
  projectId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  deadline?: string;
  status: ProjectStatus;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  endTime?: string; // HH:MM
  description?: string;
  color?: string;
  category?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  color?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export type WidgetType = 
  | 'welcome'
  | 'shortcuts'
  | 'tasks'
  | 'projects'
  | 'calendar'
  | 'weather'
  | 'notes'
  | 'productivity';

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  isVisible: boolean;
  colSpan: 1 | 2 | 3; // Grid columns span
  order: number;
}

export type AccentColor = 'cyan' | 'blue' | 'purple' | 'emerald' | 'amber' | 'rose';

export interface WeatherLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface NexusSettings {
  theme: 'dark' | 'oled' | 'light';
  accentColor: AccentColor;
  backgroundType: 'quantum_nebula' | 'cyber_metropolis' | 'carbon_grid' | 'custom_url' | 'none';
  customBackgroundUrl: string;
  backgroundOverlayOpacity: number; // 0 to 1
  glassBlur: 'none' | 'sm' | 'md' | 'lg';
  glassOpacity: number; // 0.3 to 0.95
  userName: string;
  userTagline: string;
  clockFormat24: boolean;
  showSeconds: boolean;
  weatherLocation: WeatherLocation;
  weatherUnit: 'celsius' | 'fahrenheit';
  openLinksInNewTab: boolean;
  compactGrid: boolean;
  widgets: WidgetConfig[];
}

export interface NexusState {
  shortcuts: Shortcut[];
  tasks: Task[];
  projects: Project[];
  calendarEvents: CalendarEvent[];
  notes: Note[];
  settings: NexusSettings;
}
