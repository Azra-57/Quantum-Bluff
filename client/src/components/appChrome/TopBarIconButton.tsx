import type { LucideIcon } from "lucide-react";
import { topBarClassNames } from "./topBarClassNames";

type TopBarIconButtonProps = {
  onClick: () => void;
  title: string;
  icon: LucideIcon;
  "aria-label"?: string;
};

/** Bouton carré (réglages en partie, etc.) – mêmes styles que le hamburger. */
export function TopBarIconButton({ onClick, title, icon: Icon, "aria-label": ariaLabel }: TopBarIconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={topBarClassNames.iconButton}
      title={title}
      aria-label={ariaLabel ?? title}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
