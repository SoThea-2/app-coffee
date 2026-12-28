import { Flame, Snowflake, Leaf, CupSoda, Croissant, Coffee } from 'lucide-react';

const ICON_MAP = {
  flame: Flame,
  snowflake: Snowflake,
  leaf: Leaf,
  'cup-soda': CupSoda,
  croissant: Croissant,
  coffee: Coffee,
};

export default function CategoryIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICON_MAP[name] || Coffee;
  return <Icon className={className} />;
}
