import React, { useState, useEffect, useRef } from 'react';
import { Plus, Pin, Trash2, Search, Check, FileText } from 'lucide-react';
import { Note, NexusSettings } from '../../types/nexus';
import { getAccentStyles } from '../../utils/theme';

interface NotesWidgetProps {
  notes: Note[];
  settings: NexusSettings;
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => string;
  onUpdateNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export const NotesWidget: React.FC<NotesWidgetProps> = ({
  notes,
  settings,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onTogglePin,
}) => {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTitle, setActiveTitle] = useState('');
  const [activeContent, setActiveContent] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const accent = getAccentStyles(settings.accentColor);

  useEffect(() => {
    const activeNote = notes.find((n) => n.id === selectedNoteId);
    if (activeNote) {
      setActiveTitle(activeNote.title);
      setActiveContent(activeNote.content);
      setSaveStatus('saved');
    } else if (notes.length > 0) {
      setSelectedNoteId(notes[0].id);
    } else {
      setActiveTitle('');
      setActiveContent('');
      setSelectedNoteId(null);
    }
  }, [selectedNoteId, notes.length]);

  const triggerAutoSave = (newTitle: string, newContent: string) => {
    if (!selectedNoteId) return;
    setSaveStatus('saving');

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      const existing = notes.find((n) => n.id === selectedNoteId);
      if (existing) {
        onUpdateNote({
          ...existing,
          title: newTitle.trim() || 'Nota sin título',
          content: newContent,
          updatedAt: new Date().toISOString(),
        });
        setSaveStatus('saved');
      }
    }, 600);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setActiveTitle(val);
    triggerAutoSave(val, activeContent);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setActiveContent(val);
    triggerAutoSave(activeTitle, val);
  };

  const handleCreateNewNote = () => {
    const newId = onAddNote({
      title: 'Nueva Nota',
      content: '',
      isPinned: false,
      color: 'blue',
      category: 'General',
    });
    setSelectedNoteId(newId);
  };

  const handleDeleteActiveNote = () => {
    if (!selectedNoteId) return;
    const current = notes.find((n) => n.id === selectedNoteId);
    if (window.confirm(`¿Eliminar la nota "${current?.title || 'esta nota'}"?`)) {
      onDeleteNote(selectedNoteId);
      const remaining = notes.filter((n) => n.id !== selectedNoteId);
      setSelectedNoteId(remaining[0]?.id || null);
    }
  };

  const filteredNotes = notes
    .filter((n) => {
      const match =
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase());
      return match;
    })
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const activeNote = notes.find((n) => n.id === selectedNoteId);

  return (
    <div className="flex flex-col h-full space-y-3">
      {/* Search & New Note Header */}
      <div className="flex items-center justify-between gap-2">
        {notes.length > 0 ? (
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar en notas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
            />
          </div>
        ) : (
          <div className="text-xs text-zinc-400">
            Anota ideas, fragmentos y apuntes rápidos.
          </div>
        )}

        <button
          onClick={handleCreateNewNote}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white ${accent.bg} ${accent.bgHover} transition-colors shrink-0 ml-auto`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nueva Nota</span>
        </button>
      </div>

      {/* Horizontal list of note tabs */}
      {filteredNotes.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {filteredNotes.map((n) => (
            <button
              key={n.id}
              onClick={() => setSelectedNoteId(n.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs whitespace-nowrap transition-colors border ${
                n.id === selectedNoteId
                  ? 'bg-zinc-800 border-zinc-700 text-white font-medium'
                  : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
              }`}
            >
              {n.isPinned && <Pin className="w-2.5 h-2.5 text-blue-400 fill-blue-400 shrink-0" />}
              <span className="truncate max-w-[110px]">{n.title || 'Sin título'}</span>
            </button>
          ))}
        </div>
      )}

      {/* Active Note In-Widget Editor */}
      {activeNote ? (
        <div className="flex-1 flex flex-col bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3.5 space-y-3">
          {/* Note Top Bar: Title & Status Actions */}
          <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2">
            <input
              type="text"
              value={activeTitle}
              onChange={handleTitleChange}
              placeholder="Título de la nota..."
              className="flex-1 bg-transparent text-sm font-semibold text-white placeholder-zinc-600 focus:outline-none"
            />

            <div className="flex items-center gap-2 shrink-0">
              {/* Save status indicator */}
              <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                {saveStatus === 'saving' ? (
                  <span className="text-amber-400">Guardando...</span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Guardado
                  </span>
                )}
              </div>

              {/* Pin button */}
              <button
                type="button"
                onClick={() => onTogglePin(activeNote.id)}
                className={`p-1 rounded hover:bg-zinc-800 transition-colors ${
                  activeNote.isPinned ? 'text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                title={activeNote.isPinned ? 'Desfijar nota' : 'Fijar nota'}
              >
                <Pin className={`w-3.5 h-3.5 ${activeNote.isPinned ? 'fill-blue-400' : ''}`} />
              </button>

              {/* Delete button */}
              <button
                type="button"
                onClick={handleDeleteActiveNote}
                className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                title="Eliminar nota"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Note Content Area */}
          <textarea
            value={activeContent}
            onChange={handleContentChange}
            placeholder="Escribe tus notas, recordatorios o ideas aquí..."
            rows={6}
            className="w-full flex-1 bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none resize-none leading-relaxed"
          />

          {/* Footer status */}
          <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 text-[11px] text-zinc-500">
            <span>{activeContent.length} caracteres</span>
            <span>Editado {new Date(activeNote.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center border border-dashed border-zinc-800 rounded-xl">
          <FileText className="w-7 h-7 text-zinc-600 mx-auto mb-2 stroke-[1.5]" />
          <p className="text-sm font-medium text-zinc-300">No hay notas guardadas</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
            Crea tu primera nota para redactar recordatorios rápidos y borradores.
          </p>
          <button
            onClick={handleCreateNewNote}
            className={`mt-4 px-3.5 py-1.5 text-xs font-medium rounded-lg text-white ${accent.bg} ${accent.bgHover} transition-colors`}
          >
            Crear primera nota
          </button>
        </div>
      )}
    </div>
  );
};
