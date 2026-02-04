import { Home, UtensilsCrossed, Banknote, Film, Laptop, Tag, type LucideIcon } from 'lucide-react';

const CATEGORY_ICONS: { match: string | RegExp; icon: LucideIcon }[] = [
  { match: /housing|rent|mortgage/i, icon: Home },
  { match: /food|dining|groceries|restaurant/i, icon: UtensilsCrossed },
  { match: /salary|income|pay/i, icon: Banknote },
  { match: /entertainment|movies|music|games/i, icon: Film },
  { match: /software|subscription|tech/i, icon: Laptop },
];

export function getCategoryIcon(categoryName: string): LucideIcon {
  const name = categoryName.toLowerCase();
  const found = CATEGORY_ICONS.find(({ match }) =>
    typeof match === 'string' ? name.includes(match) : match.test(name)
  );
  return found?.icon ?? Tag;
}
