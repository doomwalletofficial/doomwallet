import React from 'react';
import * as LucideIcons from 'lucide-react';

type IconProps = {
  name: string;
  size?: number;
  className?: string;
};

export const Icon: React.FC<IconProps> = ({ name, size = 24, className = '' }) => {
  const LucideIcon = LucideIcons[name as keyof typeof LucideIcons] as React.FC<{ size: number; className: string }>;
  
  if (!LucideIcon) {
    console.error(`Icon "${name}" not found in Lucide icons`);
    return <span className={`icon-error ${className}`}>⚠️</span>;
  }
  
  return <LucideIcon size={size} className={className} />;
};