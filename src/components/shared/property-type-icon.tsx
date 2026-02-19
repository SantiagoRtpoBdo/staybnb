import {
  Home,
  Building2,
  TreePine,
  Castle,
  Building,
  Palette,
  Sparkles,
  Leaf,
  Hotel,
  type LucideProps,
} from "lucide-react";
import type { FC } from "react";

const iconMap: Record<string, FC<LucideProps>> = {
  home: Home,
  "building-2": Building2,
  "tree-pine": TreePine,
  castle: Castle,
  building: Building,
  palette: Palette,
  sparkles: Sparkles,
  leaf: Leaf,
  hotel: Hotel,
};

interface PropertyTypeIconProps extends LucideProps {
  icon: string;
}

export function PropertyTypeIcon({ icon, ...props }: PropertyTypeIconProps) {
  const IconComponent = iconMap[icon] || Home;
  return <IconComponent {...props} />;
}
