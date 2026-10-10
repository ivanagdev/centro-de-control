import React from 'react';
import { Eye, EyeOff, ArrowUp, ArrowDown, RotateCcw, LayoutGrid, Check } from 'lucide-react';
import { WidgetConfig, NexusSettings } from '../types/nexus';
import { getAccentStyles } from '../utils/theme';

interface CustomizeWidgetsModalProps {
  widgets: WidgetConfig[];
  settings: NexusSettings;
  onClose: () => void;
  onToggleVisibility: (id: string) => void;
  onMoveOrder: (id: string, direction: 'up' | 'down') => void;
  onChangeColSpan: (id: string, span: 1 | 2 | 3) => void;
  onResetLayout: () => void;
}

export const CustomizeWidgetsModal: React.FC<CustomizeWidgetsModalProps> = ({
  widgets,
  settings,
  onClose,
  onToggleVisibility,
  onMoveOrder,
  onChangeColSpan,
  onResetLayout,
}) => {
  const accent = getAccentStyles(settings.accentColor);
  const sortedWidgets = [...widgets].sort((a, b) => a.order - b.order);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 relative flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-zinc-800 text-zinc-200">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Organizar Widgets</h3>
              <p className="text-xs text-zinc-400">
                Muestra, oculta, reordena y ajusta el tamaño de cada panel en tu pantalla.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg bg-zinc-800 transition-colors text-xs font-mono"
          >
            ✕
          </button>
        </div>

        {/* Content list */}
        <div className="py-4 overflow-y-auto flex-1 space-y-2 pr-1">
          {sortedWidgets.map((w, index) => {
            const isFirst = index === 0;
            const isLast = index === sortedWidgets.length - 1;

            return (
              <div
                key={w.id}
                className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                  w.isVisible
                    ? 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
                    : 'bg-zinc-950/30 border-zinc-800/50 opacity-60'
                }`}
              >
                {/* Left: Name and order index */}
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-mono text-zinc-500 w-5 text-center">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-200">{w.title}</h4>
                    <p className="text-[11px] text-zinc-500">
                      {w.colSpan === 1 ? '1/3 de pantalla' : w.colSpan === 2 ? '2/3 de pantalla' : 'Ancho completo'}
                    </p>
                  </div>
                </div>

                {/* Right controls: Col span, Move up/down, Toggle visibility */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Column span selector */}
                  <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs">
                    {([1, 2, 3] as const).map((span) => (
                      <button
                        key={span}
                        onClick={() => onChangeColSpan(w.id, span)}
                        className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                          w.colSpan === span
                            ? 'bg-zinc-800 text-white font-medium shadow-sm'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {span === 1 ? '1/3' : span === 2 ? '2/3' : 'Full'}
                      </button>
                    ))}
                  </div>

                  {/* Move Up / Down */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onMoveOrder(w.id, 'up')}
                      disabled={isFirst}
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
                      title="Mover arriba"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onMoveOrder(w.id, 'down')}
                      disabled={isLast}
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
                      title="Mover abajo"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Visibility toggle */}
                  <button
                    onClick={() => onToggleVisibility(w.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      w.isVisible
                        ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                        : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {w.isVisible ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-zinc-300" />
                        <span className="hidden sm:inline">Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Oculto</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('¿Deseas restaurar la distribución predeterminada?')) {
                onResetLayout();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar distribución</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className={`flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white rounded-lg ${accent.bg} ${accent.bgHover} transition-colors`}
          >
            <Check className="w-4 h-4" />
            <span>Guardar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
