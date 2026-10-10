import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, Trash2, Edit2 } from 'lucide-react';
import { CalendarEvent, NexusSettings } from '../../types/nexus';
import { getAccentStyles } from '../../utils/theme';

interface CalendarWidgetProps {
  events: CalendarEvent[];
  settings: NexusSettings;
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdateEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const WEEKDAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  events,
  settings,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  // Form state
  const [formState, setFormState] = useState<{
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    description: string;
    category: string;
  }>({
    title: '',
    date: selectedDateStr,
    startTime: '10:00',
    endTime: '11:00',
    description: '',
    category: 'General',
  });

  const accent = getAccentStyles(settings.accentColor);
  const todayStr = new Date().toISOString().split('T')[0];

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  let startDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startDayOfWeek < 0) startDayOfWeek = 6;

  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const totalDaysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleJumpToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(today.toISOString().split('T')[0]);
  };

  // Days in month grid
  const days = [];
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayNum = totalDaysInPrevMonth - i;
    const prevMonthDate = new Date(currentYear, currentMonth - 1, dayNum);
    const dateStr = prevMonthDate.toISOString().split('T')[0];
    days.push({ dayNum, dateStr, isCurrentMonth: false });
  }
  for (let i = 1; i <= totalDaysInMonth; i++) {
    const dayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    days.push({ dayNum: i, dateStr: dayStr, isCurrentMonth: true });
  }
  const remainingSlots = 42 - days.length;
  if (remainingSlots > 0 && remainingSlots < 7) {
    for (let i = 1; i <= remainingSlots; i++) {
      const nextMonthDate = new Date(currentYear, currentMonth + 1, i);
      const dateStr = nextMonthDate.toISOString().split('T')[0];
      days.push({ dayNum: i, dateStr, isCurrentMonth: false });
    }
  }

  // Selected day's events
  const selectedDayEvents = events.filter((e) => e.date === selectedDateStr);

  const handleOpenAddModal = (dateStr?: string) => {
    const targetDate = dateStr || selectedDateStr;
    setEditingEvent(null);
    setFormState({
      title: '',
      date: targetDate,
      startTime: '10:00',
      endTime: '11:00',
      description: '',
      category: 'General',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ev: CalendarEvent) => {
    setEditingEvent(ev);
    setFormState({
      title: ev.title,
      date: ev.date,
      startTime: ev.startTime || '',
      endTime: ev.endTime || '',
      description: ev.description || '',
      category: ev.category || 'General',
    });
    setIsModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.date) return;

    if (editingEvent) {
      onUpdateEvent({
        ...editingEvent,
        title: formState.title.trim(),
        date: formState.date,
        startTime: formState.startTime || undefined,
        endTime: formState.endTime || undefined,
        description: formState.description.trim() || undefined,
        category: formState.category.trim() || undefined,
      });
    } else {
      onAddEvent({
        title: formState.title.trim(),
        date: formState.date,
        startTime: formState.startTime || undefined,
        endTime: formState.endTime || undefined,
        description: formState.description.trim() || undefined,
        category: formState.category.trim() || undefined,
      });
    }

    setSelectedDateStr(formState.date);
    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full space-y-3.5">
      {/* Month Navigation Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </span>
          <button
            onClick={handleJumpToToday}
            className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
          >
            Hoy
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevMonth}
            className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenAddModal(selectedDateStr)}
            className={`ml-1 flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-white ${accent.bg} ${accent.bgHover} transition-colors`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Evento</span>
          </button>
        </div>
      </div>

      {/* Weekdays row */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-zinc-400 font-medium pb-1 border-b border-zinc-800">
        {WEEKDAY_NAMES.map((wd) => (
          <div key={wd}>{wd}</div>
        ))}
      </div>

      {/* Month Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map(({ dayNum, dateStr, isCurrentMonth }, idx) => {
          const isSelected = dateStr === selectedDateStr;
          const isToday = dateStr === todayStr;
          const dayEvents = events.filter((e) => e.date === dateStr);
          const hasEvents = dayEvents.length > 0;

          return (
            <button
              key={`${dateStr}-${idx}`}
              type="button"
              onClick={() => setSelectedDateStr(dateStr)}
              className={`relative h-8 rounded-md flex flex-col items-center justify-center text-xs transition-colors ${
                !isCurrentMonth
                  ? 'text-zinc-600 hover:text-zinc-400'
                  : isSelected
                  ? `${accent.bg} text-white font-semibold`
                  : isToday
                  ? 'border border-blue-500/50 text-blue-300 font-medium bg-blue-500/10'
                  : 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white'
              }`}
            >
              <span>{dayNum}</span>

              {hasEvents && (
                <div className="flex items-center gap-0.5 mt-0.5">
                  <span
                    className={`w-1 h-1 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-blue-400'
                    }`}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Agenda Section */}
      <div className="pt-2.5 border-t border-zinc-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-300 font-medium flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-zinc-400" />
            {selectedDateStr === todayStr ? 'Hoy' : selectedDateStr}
          </span>
          <span className="text-[11px] text-zinc-500">
            {selectedDayEvents.length} {selectedDayEvents.length === 1 ? 'evento' : 'eventos'}
          </span>
        </div>

        {selectedDayEvents.length === 0 ? (
          <div className="py-4 px-3 text-center bg-zinc-900/40 rounded-lg border border-zinc-800/60">
            <p className="text-xs text-zinc-400">Sin eventos en esta fecha</p>
            <button
              onClick={() => handleOpenAddModal(selectedDateStr)}
              className="mt-1.5 text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              + Añadir evento para este día
            </button>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {selectedDayEvents.map((ev) => (
              <div
                key={ev.id}
                className="group flex items-start justify-between gap-2 p-2 rounded-lg bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-zinc-100 truncate">{ev.title}</span>
                  </div>
                  {ev.startTime && (
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                      <Clock className="w-3 h-3 text-zinc-500" />
                      <span>{ev.startTime}{ev.endTime ? ` - ${ev.endTime}` : ''}</span>
                    </div>
                  )}
                  {ev.description && (
                    <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">{ev.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(ev)}
                    className="p-1 text-zinc-400 hover:text-zinc-200 transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-1 text-zinc-400 hover:text-rose-400 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
            <h3 className="text-base font-semibold text-white mb-4">
              {editingEvent ? 'Editar Evento' : 'Nuevo Evento'}
            </h3>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Título</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Reunión, Cita, Entrega..."
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={formState.date}
                  onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={formState.startTime}
                    onChange={(e) => setFormState({ ...formState, startTime: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={formState.endTime}
                    onChange={(e) => setFormState({ ...formState, endTime: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-zinc-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Notas (Opcional)</label>
                <textarea
                  rows={2}
                  placeholder="Detalles sobre el evento..."
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 resize-none"
                />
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
                  {editingEvent ? 'Guardar Cambios' : 'Añadir Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
