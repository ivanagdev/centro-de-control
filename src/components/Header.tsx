import React, { useState, useEffect } from 'react';
import {
  Search,
  LayoutGrid,
  Settings,
  Clock,
  User,
  Sliders
} from 'lucide-react';
import { NexusSettings } from '../types/nexus';
import { getAccentStyles } from '../utils/theme';

interface HeaderProps {
  settings: NexusSettings;
  onOpenSearch: () => void;
  onOpenCustomize: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onOpenSearch,
  onOpenCustomize,
  onOpenSettings,
}) => {
  const [time, setTime] = useState(new Date());
  const accent = getAccentStyles(settings.accentColor);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  let greeting = 'Buenos días';
  if (hours >= 12 && hours < 20) greeting = 'Buenas tardes';
  else if (hours >= 20 || hours < 6) greeting = 'Buenas noches';

  const timeFormatted = time.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !settings.clockFormat24,
  });

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-4 sm:px-6 py-2.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left Zone: Wordmark & User Greeting */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-white font-bold text-xs tracking-wider">
              N
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold tracking-tight text-white">
                NEXUS
              </span>
              <span className="text-xs text-zinc-400 hidden sm:inline">
                · {greeting}, {settings.userName}
              </span>
            </div>
          </div>
        </div>

        {/* Center Zone: Clean Global Search Input */}
        <div className="flex-1 max-w-md hidden md:block">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-lg text-xs text-zinc-400 transition-colors group"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
              <span>Buscar tareas, notas, proyectos o accesos...</span>
            </div>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-zinc-950 border border-zinc-800 rounded text-zinc-400">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Zone: Controls & Settings */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile search trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="p-1.5 md:hidden rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
            title="Buscar"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Clean Time Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-zinc-500" />
            <span className="tabular-nums">{timeFormatted}</span>
          </div>

          {/* Customize Widgets Button */}
          <button
            type="button"
            onClick={onOpenCustomize}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 transition-colors"
            title="Personalizar distribución de widgets"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Widgets</span>
          </button>

          {/* Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 transition-colors"
            title="Ajustes y configuración"
          >
            <Settings className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Ajustes</span>
          </button>

          {/* User profile indicator */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
            title={`Perfil de ${settings.userName}`}
          >
            <User className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
