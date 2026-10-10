import React, { useState } from 'react';
import { Plus, ExternalLink, Star, Trash2, Edit2, Search, Globe, Bookmark } from 'lucide-react';
import { Shortcut, NexusSettings } from '../../types/nexus';
import { DynamicIcon, AVAILABLE_ICONS } from '../DynamicIcon';
import { getAccentStyles } from '../../utils/theme';

interface ShortcutsWidgetProps {
  shortcuts: Shortcut[];
  settings: NexusSettings;
  onAddShortcut: (shortcut: Omit<Shortcut, 'id' | 'order'>) => void;
  onUpdateShortcut: (shortcut: Shortcut) => void;
  onDeleteShortcut: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const ShortcutsWidget: React.FC<ShortcutsWidgetProps> = ({
  shortcuts,
  settings,
  onAddShortcut,
  onUpdateShortcut,
  onDeleteShortcut,
  onToggleFavorite,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<Shortcut | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    icon: 'Globe',
    category: 'General',
    isFavorite: false,
  });

  const accent = getAccentStyles(settings.accentColor);

  // Extract unique categories
  const categories = Array.from(new Set(shortcuts.map((s) => s.category || 'General')));

  // Filtered shortcuts
  const filteredShortcuts = shortcuts
    .filter((s) => {
      const matchesSearch =
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.category && s.category.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'favorites') return s.isFavorite;
      return s.category === selectedCategory;
    })
    .sort((a, b) => {
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      return a.order - b.order;
    });

  const handleOpenAddModal = () => {
    setEditingShortcut(null);
    setFormData({
      title: '',
      url: 'https://',
      icon: 'Globe',
      category: categories[0] || 'General',
      isFavorite: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (sc: Shortcut, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingShortcut(sc);
    setFormData({
      title: sc.title,
      url: sc.url,
      icon: sc.icon || 'Globe',
      category: sc.category || 'General',
      isFavorite: sc.isFavorite,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.url.trim()) return;

    let finalUrl = formData.url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    if (editingShortcut) {
      onUpdateShortcut({
        ...editingShortcut,
        title: formData.title.trim(),
        url: finalUrl,
        icon: formData.icon,
        category: formData.category.trim() || 'General',
        isFavorite: formData.isFavorite,
      });
    } else {
      onAddShortcut({
        title: formData.title.trim(),
        url: finalUrl,
        icon: formData.icon,
        category: formData.category.trim() || 'General',
        isFavorite: formData.isFavorite,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Categories Tabs */}
        {shortcuts.length > 0 ? (
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-850'
              }`}
            >
              Todos ({shortcuts.length})
            </button>
            <button
              onClick={() => setSelectedCategory('favorites')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap flex items-center gap-1 transition-colors ${
                selectedCategory === 'favorites'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-850'
              }`}
            >
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              Favoritos
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-850'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-zinc-400">
            Guarda tus páginas y herramientas web habituales.
          </div>
        )}

        {/* Search & Add Action */}
        <div className="flex items-center gap-2 ml-auto">
          {shortcuts.length > 0 && (
            <div className="relative flex-1 sm:w-44">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
              />
            </div>
          )}

          <button
            onClick={handleOpenAddModal}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white ${accent.bg} ${accent.bgHover} transition-colors shrink-0`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Añadir</span>
          </button>
        </div>
      </div>

      {/* Grid of Shortcuts */}
      {filteredShortcuts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 border border-dashed border-zinc-800 rounded-xl text-center">
          <Bookmark className="w-7 h-7 text-zinc-600 mb-2.5 stroke-[1.5]" />
          <p className="text-sm font-medium text-zinc-300">
            {shortcuts.length === 0 ? 'No hay accesos directos' : 'No se encontraron coincidencias'}
          </p>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm">
            {shortcuts.length === 0
              ? 'Añade tus páginas web, documentación o herramientas cotidianas para acceder en un clic.'
              : 'Prueba a buscar con otro término o selecciona otra categoría.'}
          </p>
          {shortcuts.length === 0 && (
            <button
              onClick={handleOpenAddModal}
              className={`mt-4 px-3.5 py-1.5 text-xs font-medium rounded-lg text-white ${accent.bg} ${accent.bgHover} transition-colors`}
            >
              Añadir primer acceso directo
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {filteredShortcuts.map((sc) => (
            <a
              key={sc.id}
              href={sc.url}
              target={settings.openLinksInNewTab ? '_blank' : '_self'}
              rel="noopener noreferrer"
              className="group relative flex items-center gap-3 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-850/80 transition-colors"
            >
              {/* Icon Container */}
              <div
                className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 border border-zinc-800 bg-zinc-950 text-zinc-300 group-hover:text-white transition-colors"
              >
                <DynamicIcon name={sc.icon} className="w-4 h-4" />
              </div>

              {/* Title & Domain */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-zinc-200 group-hover:text-white truncate">
                    {sc.title}
                  </span>
                  {sc.isFavorite && (
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                  {sc.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </p>
              </div>

              {/* Hover Actions: Edit / Delete */}
              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 absolute right-2 top-2 bg-zinc-900 rounded-md p-0.5 border border-zinc-700 shadow-md transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onToggleFavorite(sc.id);
                  }}
                  className="p-1 text-zinc-400 hover:text-amber-400 transition-colors"
                  title={sc.isFavorite ? 'Quitar de favoritos' : 'Marcar favorito'}
                >
                  <Star className={`w-3 h-3 ${sc.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleOpenEditModal(sc, e)}
                  className="p-1 text-zinc-400 hover:text-zinc-200 transition-colors"
                  title="Editar"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (window.confirm(`¿Eliminar el acceso directo "${sc.title}"?`)) {
                      onDeleteShortcut(sc.id);
                    }
                  }}
                  className="p-1 text-zinc-400 hover:text-rose-400 transition-colors"
                  title="Eliminar"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
            <h3 className="text-base font-semibold text-white mb-4">
              {editingShortcut ? 'Editar Acceso Directo' : 'Añadir Acceso Directo'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Notion, Docs, Correo..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">URL</label>
                <input
                  type="text"
                  required
                  placeholder="https://..."
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Categoría</label>
                  <input
                    type="text"
                    placeholder="Trabajo, Herramientas..."
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Icono</label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 focus:outline-none focus:border-zinc-700"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="sc-favorite-check"
                  checked={formData.isFavorite}
                  onChange={(e) => setFormData({ ...formData, isFavorite: e.target.checked })}
                  className="w-4 h-4 rounded border-zinc-700 text-blue-600 focus:ring-blue-500 bg-zinc-950"
                />
                <label htmlFor="sc-favorite-check" className="text-xs text-zinc-300 cursor-pointer">
                  Marcar como favorito
                </label>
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
                  {editingShortcut ? 'Guardar Cambios' : 'Crear Acceso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
