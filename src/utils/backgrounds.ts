export interface BackgroundPreset {
  id: string;
  name: string;
  type: 'color' | 'image' | 'gradient';
  description: string;
  url?: string;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'none',
    name: 'Carbón Minimalista (Predeterminado)',
    type: 'color',
    description: 'Fondo oscuro neutro, limpio y cómodo para trabajar a diario'
  },
  {
    id: 'slate_dark',
    name: 'Pizarra Oscura',
    type: 'color',
    description: 'Tono azul pizarra sobrio y profesional'
  },
  {
    id: 'oled',
    name: 'Negro Puro OLED',
    type: 'color',
    description: 'Fondo negro absoluto para máximo contraste'
  }
];
