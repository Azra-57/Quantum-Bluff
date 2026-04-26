import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { topBarClassNames } from "./topBarClassNames";

const MENU_CLOSE_DELAY_MS = 500;

type TopBarHamburgerMenuProps = {
  /** Contenu (ex. <TopBarMenuRow … onMenuRequestClose={close} />) */
  renderMenu: (api: { close: () => void }) => ReactNode;
  onToggleSfx?: () => void;
  menuButtonTitle?: string;
};

/**
 * Bouton hamburger + panneau (survol, clic, fermeture différée).
 * Toute la logique d’ouverture est ici, pas dans Layout.
 */
export function TopBarHamburgerMenu({ renderMenu, onToggleSfx, menuButtonTitle = "Menu" }: TopBarHamburgerMenuProps) {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearCloseTimer();
    setOpen(false);
  }, [clearCloseTimer]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    },
    []
  );

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        clearCloseTimer();
        setOpen(true);
      }}
      onMouseLeave={() => {
        closeTimerRef.current = setTimeout(() => setOpen(false), MENU_CLOSE_DELAY_MS);
      }}
    >
      <button
        type="button"
        onClick={() => {
          onToggleSfx?.();
          clearCloseTimer();
          setOpen((o) => !o);
        }}
        className={topBarClassNames.iconButton}
        title={menuButtonTitle}
        aria-expanded={open}
        aria-controls="app-topbar-hamburger-panel"
      >
        <Menu className="h-5 w-5" />
      </button>
      {open && (
        <div
          id="app-topbar-hamburger-panel"
          role="region"
          className={topBarClassNames.hamburgerPanel}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={() => {
            closeTimerRef.current = setTimeout(() => setOpen(false), MENU_CLOSE_DELAY_MS);
          }}
        >
          <div className={topBarClassNames.hamburgerPanelInner}>{renderMenu({ close })}</div>
        </div>
      )}
    </div>
  );
}
