import React, { useState, useEffect } from 'react';
import { Search, CheckSquare, FolderKanban, FileText, Calendar, ArrowRight, CornerDownLeft, Bookmark } from 'lucide-react';
import { NexusState } from '../types/nexus';
import { DynamicIcon } from './DynamicIcon';
import { getAccentStyles } from '../utils/theme';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  state: NexusState;
  onSelectTask?: (id: string) => void;
  onSelectProject?: (id: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  state,
}) => {
  const [query, setQuery] = useState('');
  const accent = getAccentStyles(state.settings.accentColor);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  // Search shortcuts
  const matchedShortcuts = state.shortcuts.filter(
    (s) => s.title.toLowerCase().includes(q) || s.url.toLowerCase().includes(q)
  );

  // Search tasks
  const matchedTasks = state.tasks.filter(
    (t) => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q))
  );

  // Search projects
  const matchedProjects = state.projects.filter(
    (p) => p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q))
  );

  // Search notes
  const matchedNotes = state.notes.filter(
    (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
  );

  // Search events
  const matchedEvents = state.calendarEvents.filter(
    (e) => e.title.toLowerCase().includes(q) || (e.description && e.description.toLowerCase().includes(q))
  );

  const totalResults =
    matchedShortcuts.length +
    matchedTasks.length +
    matchedProjects.length +
    matchedNotes.length +
    matchedEvents.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/70 backdrop-blur-sm">
      <div 
        className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800 bg-zinc-950">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar en tareas, proyectos, notas, accesos y agenda..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-zinc-900 text-zinc-400 rounded border border-zinc-800">
            ESC
          </kbd>
        </div>

        {/* Results container */}
        <div className="overflow-y-auto p-4 space-y-4 flex-1">
          {totalResults === 0 && query ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              No se encontraron coincidencias para "{query}".
            </div>
          ) : null}

          {/* Shortcuts */}
          {matchedShortcuts.length > 0 && (
            <div>
              <span className="text-[11px] text-zinc-500 font-medium block mb-1.5">
                Accesos Directos ({matchedShortcuts.length})
              </span>
              <div className="space-y-1">
                {matchedShortcuts.slice(0, 5).map((sc) => (
                  <a
                    key={sc.id}
                    href={sc.url}
                    target={state.settings.openLinksInNewTab ? '_blank' : '_self'}
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/60 hover:bg-zinc-800 text-zinc-200 hover:text-white transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-6 h-6 rounded bg-zinc-900 flex items-center justify-center text-zinc-400">
                        <DynamicIcon name={sc.icon} className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium truncate">{sc.title}</span>
                      <span className="text-[11px] text-zinc-500 truncate">{sc.url}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-blue-400 transition-colors shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          {matchedTasks.length > 0 && (
            <div>
              <span className="text-[11px] text-zinc-500 font-medium block mb-1.5">
                Tareas ({matchedTasks.length})
              </span>
              <div className="space-y-1">
                {matchedTasks.slice(0, 5).map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/60 text-zinc-200"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckSquare className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className={`text-xs font-medium truncate ${t.status === 'completed' ? 'line-through text-zinc-500' : ''}`}>
                        {t.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500 shrink-0">
                      {t.status === 'completed' ? 'Completada' : t.dueDate || 'Sin fecha'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {matchedProjects.length > 0 && (
            <div>
              <span className="text-[11px] text-zinc-500 font-medium block mb-1.5">
                Proyectos ({matchedProjects.length})
              </span>
              <div className="space-y-1">
                {matchedProjects.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/60 text-zinc-200"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FolderKanban className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="text-xs font-medium truncate">{p.name}</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {matchedNotes.length > 0 && (
            <div>
              <span className="text-[11px] text-zinc-500 font-medium block mb-1.5">
                Notas ({matchedNotes.length})
              </span>
              <div className="space-y-1">
                {matchedNotes.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    className="p-2 rounded-lg bg-zinc-950/60 text-zinc-200"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="text-xs font-medium truncate">{n.title}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events */}
          {matchedEvents.length > 0 && (
            <div>
              <span className="text-[11px] text-zinc-500 font-medium block mb-1.5">
                Agenda ({matchedEvents.length})
              </span>
              <div className="space-y-1">
                {matchedEvents.slice(0, 4).map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/60 text-zinc-200"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="text-xs font-medium truncate">{e.title}</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">{e.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-800 text-[11px] text-zinc-500 flex items-center justify-between">
          <span>Búsqueda rápida</span>
          <span className="flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3" /> para abrir
          </span>
        </div>
      </div>
    </div>
  );
};
