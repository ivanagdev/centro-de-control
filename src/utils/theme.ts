import { AccentColor } from '../types/nexus';

export function getAccentStyles(accent: AccentColor) {
  switch (accent) {
    case 'cyan':
      return {
        text: 'text-sky-400',
        textLight: 'text-sky-300',
        bg: 'bg-sky-600',
        bgHover: 'hover:bg-sky-500',
        border: 'border-sky-500/30',
        borderHover: 'hover:border-sky-500/50',
        ring: 'focus:ring-sky-500/30',
        glow: 'shadow-sm',
        accentGlow: 'rgba(14, 165, 233, 0.2)',
        badgeBg: 'bg-sky-500/10 text-sky-300 border border-sky-500/20',
        gradient: 'from-sky-500 to-blue-600',
        subtleBg: 'bg-sky-500/10',
      };
    case 'purple':
      return {
        text: 'text-indigo-400',
        textLight: 'text-indigo-300',
        bg: 'bg-indigo-600',
        bgHover: 'hover:bg-indigo-500',
        border: 'border-indigo-500/30',
        borderHover: 'hover:border-indigo-500/50',
        ring: 'focus:ring-indigo-500/30',
        glow: 'shadow-sm',
        accentGlow: 'rgba(99, 102, 241, 0.2)',
        badgeBg: 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20',
        gradient: 'from-indigo-500 to-purple-600',
        subtleBg: 'bg-indigo-500/10',
      };
    case 'emerald':
      return {
        text: 'text-emerald-400',
        textLight: 'text-emerald-300',
        bg: 'bg-emerald-600',
        bgHover: 'hover:bg-emerald-500',
        border: 'border-emerald-500/30',
        borderHover: 'hover:border-emerald-500/50',
        ring: 'focus:ring-emerald-500/30',
        glow: 'shadow-sm',
        accentGlow: 'rgba(16, 185, 129, 0.2)',
        badgeBg: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
        gradient: 'from-emerald-500 to-teal-600',
        subtleBg: 'bg-emerald-500/10',
      };
    case 'amber':
      return {
        text: 'text-amber-400',
        textLight: 'text-amber-300',
        bg: 'bg-amber-600',
        bgHover: 'hover:bg-amber-500',
        border: 'border-amber-500/30',
        borderHover: 'hover:border-amber-500/50',
        ring: 'focus:ring-amber-500/30',
        glow: 'shadow-sm',
        accentGlow: 'rgba(245, 158, 11, 0.2)',
        badgeBg: 'bg-amber-500/10 text-amber-300 border border-amber-500/20',
        gradient: 'from-amber-500 to-orange-600',
        subtleBg: 'bg-amber-500/10',
      };
    case 'rose':
      return {
        text: 'text-rose-400',
        textLight: 'text-rose-300',
        bg: 'bg-rose-600',
        bgHover: 'hover:bg-rose-500',
        border: 'border-rose-500/30',
        borderHover: 'hover:border-rose-500/50',
        ring: 'focus:ring-rose-500/30',
        glow: 'shadow-sm',
        accentGlow: 'rgba(244, 63, 94, 0.2)',
        badgeBg: 'bg-rose-500/10 text-rose-300 border border-rose-500/20',
        gradient: 'from-rose-500 to-red-600',
        subtleBg: 'bg-rose-500/10',
      };
    case 'blue':
    default:
      return {
        text: 'text-blue-400',
        textLight: 'text-blue-300',
        bg: 'bg-blue-600',
        bgHover: 'hover:bg-blue-500',
        border: 'border-blue-500/30',
        borderHover: 'hover:border-blue-500/50',
        ring: 'focus:ring-blue-500/30',
        glow: 'shadow-sm',
        accentGlow: 'rgba(59, 130, 246, 0.2)',
        badgeBg: 'bg-blue-500/10 text-blue-300 border border-blue-500/20',
        gradient: 'from-blue-500 to-indigo-600',
        subtleBg: 'bg-blue-500/10',
      };
  }
}
