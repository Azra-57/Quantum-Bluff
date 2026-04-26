import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Home, ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { QuantumBluffLogo } from "../../assets/logo";
import { QuitGameConfirmDialog } from "../QuitGameConfirmDialog";
import { topBarClassNames } from "./topBarClassNames";

const PATH_KEYS: Record<string, string> = {
  "/": "nav.login",
  "/auth": "nav.login",
  "/lobby": "nav.lobby",
  "/bot-configuration": "nav.botConfig",
  "/waiting-room": "nav.waitingRoom",
  "/game": "nav.game",
  "/profile": "nav.profile",
  "/friends": "nav.friends",
  "/hidden-bets-results": "nav.hiddenBets"
};

type NavigationBreadcrumbBarProps = {
  /** Contenu supplémentaire à droite du fil d’Ariane (rare) */
  trailing?: ReactNode;
};

/**
 * Fil d’Ariane fixe haut-gauche : logo, accueil, page courante.
 * Styles = `topBarClassNames` (fichier appChrome).
 */
export function NavigationBreadcrumbBar({ trailing }: NavigationBreadcrumbBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  const getCurrentPath = () => {
    const key = PATH_KEYS[location.pathname];
    return key ? t(key) : t("nav.page");
  };

  const handleHomeClick = () => {
    if (location.pathname === "/game") {
      setShowQuitConfirm(true);
    } else {
      navigate("/lobby");
    }
  };

  const handleConfirmQuit = () => {
    setShowQuitConfirm(false);
    navigate("/lobby");
  };

  if (location.pathname === "/") {
    return null;
  }

  return (
    <>
      <div className={topBarClassNames.breadcrumbRow}>
        <QuantumBluffLogo className={topBarClassNames.breadcrumbLogo} />
        <button
          onClick={handleHomeClick}
          className={topBarClassNames.breadcrumbHome}
          title={t("nav.backToLobby")}
        >
          <Home className="h-3.5 w-3.5 shrink-0 opacity-90 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">{t("nav.home")}</span>
        </button>
        {location.pathname !== "/lobby" && (
          <>
            <ChevronRight className={topBarClassNames.breadcrumbChevron} />
            <div className={topBarClassNames.breadcrumbPage}>{getCurrentPath()}</div>
          </>
        )}
        {trailing}
      </div>

      <QuitGameConfirmDialog
        open={showQuitConfirm}
        onCancel={() => setShowQuitConfirm(false)}
        onConfirm={handleConfirmQuit}
      />
    </>
  );
}
