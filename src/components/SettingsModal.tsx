import React, { useState, useRef } from 'react';
import {
  Palette,
  ShieldCheck,
  Download,
  Upload,
  Trash2,
  User,
  Check,
  Sliders
} from 'lucide-react';
import { NexusSettings, NexusState } from '../types/nexus';
import { BACKGROUND_PRESETS } from '../utils/backgrounds';
import { getAccentStyles } from '../utils/theme';
import { exportBackupJSON, validateAndParseBackup, resetAllData } from '../services/storage';

interface SettingsModalProps {
  settings: NexusSettings;
  fullState: NexusState;
  onClose: () => void;
  onUpdateSettings: (newSettings: NexusSettings) => void;
  onRestoreState: (state: NexusState) => void;
}

type TabType = 'appearance' | 'preferences' | 'privacy_backup';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  fullState,
  onClose,
  onUpdateSettings,
  onRestoreState,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('appearance');
  const [tempSettings, setTempSettings] = useState<NexusSettings>({ ...settings });
  const [importStatus, setImportStatus] = useState<{ status: 'idle' | 'success' | 'error'; message?: string }>({
    status: 'idle',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const accent = getAccentStyles(tempSettings.accentColor);

  const handleSaveAndClose = () => {
    onUpdateSettings(tempSettings);
    onClose();
  };

  const handleExport = () => {
    exportBackupJSON(fullState);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      const res = validateAndParseBackup(content);
      if (res.isValid && res.data) {
        if (
          window.confirm(
            `Copia de seguridad válida detectada con ${res.data.shortcuts.length} accesos, ${res.data.tasks.length} tareas y ${res.data.projects.length} proyectos. ¿Deseas restaurar estos datos ahora?`
          )
        ) {
          onRestoreState(res.data);
          setImportStatus({
            status: 'success',
            message: 'Datos restaurados con éxito desde la copia de seguridad.',
          });
        }
      } else {
        setImportStatus({
          status: 'error',
          message: res.error || 'Archivo inválido.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    if (
      window.confirm(
        '¿Deseas restablecer los datos de NEXUS a su estado inicial? Esta acción eliminará todas las tareas, notas y configuraciones guardadas en este navegador.'
      )
    ) {
      const freshState = resetAllData();
      onRestoreState(freshState);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 relative flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-zinc-800 text-zinc-200">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Ajustes del Dashboard</h3>
              <p className="text-xs text-zinc-400">
                Personaliza la apariencia, el perfil y gestiona tus datos locales.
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

        {/* Tabs Bar */}
        <div className="flex items-center gap-2 pt-3 pb-2 border-b border-zinc-800">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors ${
              activeTab === 'appearance'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Apariencia</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors ${
              activeTab === 'preferences'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Preferencias</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy_backup')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors ${
              activeTab === 'privacy_backup'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacidad & Datos</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="py-4 overflow-y-auto flex-1 space-y-5 pr-1">
          {activeTab === 'appearance' && (
            <div className="space-y-5">
              {/* Theme Mode */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-2">
                  Tema
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'dark', label: 'Oscuro Neutro (Recomendado)' },
                      { id: 'oled', label: 'Negro Puro OLED' },
                      { id: 'light', label: 'Claro' },
                    ] as const
                  ).map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setTempSettings({ ...tempSettings, theme: th.id })}
                      className={`p-3 rounded-lg border text-xs text-left transition-colors ${
                        tempSettings.theme === th.id
                          ? 'border-zinc-500 bg-zinc-950 font-medium text-white shadow-sm'
                          : 'border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Colors */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-2">
                  Color de acento
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {(
                    [
                      { id: 'blue', label: 'Azul', hex: '#2563eb' },
                      { id: 'purple', label: 'Índigo', hex: '#6366f1' },
                      { id: 'emerald', label: 'Esmeralda', hex: '#10b981' },
                      { id: 'amber', label: 'Ámbar', hex: '#f59e0b' },
                      { id: 'rose', label: 'Coral', hex: '#f43f5e' },
                      { id: 'cyan', label: 'Celeste', hex: '#0284c7' },
                    ] as const
                  ).map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setTempSettings({ ...tempSettings, accentColor: acc.id })}
                      className={`p-2 rounded-lg border flex flex-col items-center gap-1.5 transition-colors ${
                        tempSettings.accentColor === acc.id
                          ? 'border-zinc-400 bg-zinc-950'
                          : 'border-zinc-800 bg-zinc-950/40 hover:border-zinc-700'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: acc.hex }} />
                      <span className="text-[11px] text-zinc-300">{acc.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Preset */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-2">
                  Fondo del escritorio
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {BACKGROUND_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setTempSettings({
                          ...tempSettings,
                          backgroundType: preset.id as any,
                        })
                      }
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        tempSettings.backgroundType === preset.id
                          ? 'border-zinc-500 bg-zinc-950 text-white font-medium'
                          : 'border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <p className="text-xs font-medium text-zinc-200">{preset.name}</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">{preset.description}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  <label className="block text-xs text-zinc-400 mb-1">
                    O introducir URL de imagen personalizada (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={tempSettings.customBackgroundUrl}
                    onChange={(e) =>
                      setTempSettings({
                        ...tempSettings,
                        backgroundType: 'custom_url',
                        customBackgroundUrl: e.target.value,
                      })
                    }
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-200 font-mono placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre</label>
                <input
                  type="text"
                  value={tempSettings.userName}
                  onChange={(e) => setTempSettings({ ...tempSettings, userName: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Frase o Lema Personal</label>
                <input
                  type="text"
                  value={tempSettings.userTagline}
                  onChange={(e) => setTempSettings({ ...tempSettings, userTagline: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-zinc-200">Reloj en Formato 24 Horas</p>
                    <p className="text-[11px] text-zinc-500">Desactiva para formato de 12 horas (AM/PM).</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={tempSettings.clockFormat24}
                    onChange={(e) => setTempSettings({ ...tempSettings, clockFormat24: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 bg-zinc-950 border-zinc-700"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-zinc-200">Mostrar Segundos en el Reloj</p>
                    <p className="text-[11px] text-zinc-500">Muestra los segundos en el reloj digital superior.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={tempSettings.showSeconds}
                    onChange={(e) => setTempSettings({ ...tempSettings, showSeconds: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 bg-zinc-950 border-zinc-700"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-zinc-200">Abrir Enlaces en Pestaña Nueva</p>
                    <p className="text-[11px] text-zinc-500">Abre accesos directos en una pestaña separada sin salir de NEXUS.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={tempSettings.openLinksInNewTab}
                    onChange={(e) => setTempSettings({ ...tempSettings, openLinksInNewTab: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 bg-zinc-950 border-zinc-700"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'privacy_backup' && (
            <div className="space-y-4">
              {/* Privacy statement */}
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-zinc-200">
                    Almacenamiento Local y Privado
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                    Tus tareas, proyectos, notas y accesos residen exclusivamente en el almacenamiento local de tu navegador. No se envía información personal a servidores externos.
                  </p>
                </div>
              </div>

              {/* Export Backup */}
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-zinc-400" />
                    Exportar Copia de Seguridad JSON
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Descarga tus datos en un archivo JSON para tener un respaldo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExport}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium text-white ${accent.bg} ${accent.bgHover} transition-colors shrink-0`}
                >
                  Descargar JSON
                </button>
              </div>

              {/* Import Backup */}
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-zinc-400" />
                    Restaurar Copia de Seguridad
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Carga un archivo JSON de respaldo para recuperar tus datos.
                  </p>
                  {importStatus.status === 'success' && (
                    <p className="text-xs text-emerald-400 mt-1">{importStatus.message}</p>
                  )}
                  {importStatus.status === 'error' && (
                    <p className="text-xs text-rose-400 mt-1">{importStatus.message}</p>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 transition-colors shrink-0"
                  >
                    Seleccionar Archivo
                  </button>
                </div>
              </div>

              {/* Reset All Data */}
              <div className="p-3.5 rounded-xl bg-rose-950/10 border border-rose-900/30 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-medium text-rose-300 flex items-center gap-1.5">
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    Restablecer Datos Locales
                  </h4>
                  <p className="text-[11px] text-rose-400/70 mt-0.5">
                    Borra los datos de este navegador y limpia todos los paneles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetData}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-200 bg-rose-900/60 hover:bg-rose-800 transition-colors shrink-0"
                >
                  Restablecer
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSaveAndClose}
            className={`px-5 py-2 text-xs font-medium text-white rounded-lg ${accent.bg} ${accent.bgHover} transition-colors flex items-center gap-1.5`}
          >
            <Check className="w-4 h-4" />
            <span>Guardar Ajustes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
