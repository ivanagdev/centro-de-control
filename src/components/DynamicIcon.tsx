import React from 'react';
import * as Icons from 'lucide-react';
import { LucideProps } from 'lucide-react';

interface DynamicIconProps extends LucideProps {
  name: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, ...props }) => {
  // Normalize lookup
  const cleanName = name ? name.trim() : '';
  const IconComponent = (Icons as unknown as Record<string, React.ComponentType<LucideProps>>)[cleanName];

  if (!IconComponent) {
    return <Icons.Compass {...props} />;
  }

  return <IconComponent {...props} />;
};

export const AVAILABLE_ICONS = [
  'Globe', 'Search', 'Cpu', 'Terminal', 'GitBranch', 'Folder', 'FileText',
  'PlaySquare', 'Tv', 'Music', 'MessageSquare', 'Mail', 'Send', 'Database',
  'Layout', 'Cloud', 'Zap', 'Shield', 'Sparkles', 'Code', 'Layers',
  'Clock', 'Calendar', 'CheckSquare', 'BarChart3', 'Bookmark', 'Compass'
];
