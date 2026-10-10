import React, { useState } from 'react';
import { MoreHorizontal, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';
import { WidgetConfig } from '../types/nexus';
import { getAccentStyles } from '../utils/theme';
import { AccentColor } from '../types/nexus';

interface WidgetWrapperProps {
  config: WidgetConfig;
  accentColor: AccentColor;
  glassBlur: 'none' | 'sm' | 'md' | 'lg';
  glassOpacity: number;
  theme: 'dark' | 'oled' | 'light';
  children: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  onHideWidget?: (id: string) => void;
  onMoveWidget?: (id: string, direction: 'up' | 'down') => void;
  onChangeColSpan?: (id: string, span: 1 | 2 | 3) => void;
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = ({
  config,
  accentColor,
  glassBlur,
  glassOpacity,
  theme,
  children,
  icon,
  actions,
  onHideWidget,
  onMoveWidget,
  onChangeColSpan,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const accent = getAccentStyles(accentColor);

  const colSpanClass = {
    1: 'col-span-12 lg:col-span-4',
    2: 'col-span-12 lg:col-span-8',
    3: 'col-span-12',
  }[config.colSpan];

  const surfaceBg =
    theme === 'oled'
      ? '#000000'
      : theme === 'light'
      ? '#ffffff'
      : '#121215';

  return (
    <div
      className={`relative group rounded-xl border border-zinc-800/80 hover:border-zinc-700/80 transition-colors shadow-sm flex flex-col overflow-hidden ${colSpanClass}`}
      style={{
        backgroundColor: surfaceBg,
      }}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800/60 select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && <span className="text-zinc-400 shrink-0">{icon}</span>}
          <h2 className="text-sm font-semibold tracking-tight text-zinc-100 truncate">
            {config.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {actions}

          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors"
              title="Opciones del panel"
              aria-label={`Opciones de ${config.title}`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setMenuOpen(false)} 
                />
                <div className="absolute right-0 top-full mt-1.5 w-48 bg-zinc-900 border border-zinc-700/80 rounded-lg shadow-xl shadow-black/40 z-50 py-1 text-xs text-zinc-200">
                  <div className="px-3 py-1.5 font-medium text-zinc-400 border-b border-zinc-800 text-[10px] uppercase tracking-wider">
                    Ancho de columna
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 border-b border-zinc-800">
                    {([1, 2, 3] as const).map((span) => (
                      <button
                        key={span}
                        onClick={() => {
                          onChangeColSpan?.(config.id, span);
                          setMenuOpen(false);
                        }}
                        className={`py-1 text-center rounded transition-colors ${
                          config.colSpan === span
                            ? `${accent.bg} text-white font-medium`
                            : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {span === 1 ? '1/3' : span === 2 ? '2/3' : 'Full'}
                      </button>
                    ))}
                  </div>

                  <div className="p-1 space-y-0.5">
                    {onMoveWidget && (
                      <>
                        <button
                          onClick={() => {
                            onMoveWidget(config.id, 'up');
                            setMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Mover hacia arriba</span>
                        </button>
                        <button
                          onClick={() => {
                            onMoveWidget(config.id, 'down');
                            setMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Mover hacia abajo</span>
                        </button>
                      </>
                    )}

                    {onHideWidget && (
                      <button
                        onClick={() => {
                          onHideWidget(config.id);
                          setMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-rose-400 transition-colors"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Ocultar panel</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Widget Body */}
      <div className="p-5 flex-1 min-w-0 flex flex-col">
        {children}
      </div>
    </div>
  );
};
