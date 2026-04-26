import { LogOut, Settings, Trophy, User, Users } from "lucide-react";
import { NotificationCenter } from "../NotificationCenter";
import { TopBarBalanceWidget } from "./TopBarBalanceWidget";
import { topBarClassNames } from "./topBarClassNames";

export type TopBarMenuRowProps = {
  balance: number;
  onAddMoney: () => void;
  addMoneyTitle: string;
  onProfileClick: () => void;
  onFriendsClick: () => void;
  onLeaderboardClick: () => void;
  onSettingsClick: () => void;
  onLogoutClick: () => void;
  profileLabel: string;
  friendsLabel: string;
  leaderboardLabel: string;
  leaderboardTitle: string;
  settingsLabel: string;
  logoutLabel: string;
  /** Fermer le menu hamburger (ou autre) avant l’action */
  onMenuRequestClose?: () => void;
};

function run(
  onMenuRequestClose: (() => void) | undefined,
  action: () => void
) {
  onMenuRequestClose?.();
  action();
}

/**
 * Actions authentifiées (solde, notifs, profil, amis, classement, réglages, déconnexion).
 * Utilisé dans le lobby et dans le panneau du menu hamburger.
 */
export function TopBarMenuRow({
  balance,
  onAddMoney,
  addMoneyTitle,
  onProfileClick,
  onFriendsClick,
  onLeaderboardClick,
  onSettingsClick,
  onLogoutClick,
  profileLabel,
  friendsLabel,
  leaderboardLabel,
  leaderboardTitle,
  settingsLabel,
  logoutLabel,
  onMenuRequestClose,
}: TopBarMenuRowProps) {
  return (
    <>
      <TopBarBalanceWidget
        balance={balance}
        onAddMoney={() => run(onMenuRequestClose, onAddMoney)}
        addMoneyTitle={addMoneyTitle}
      />
      <NotificationCenter />
      <button
        type="button"
        onClick={() => run(onMenuRequestClose, onProfileClick)}
        className={topBarClassNames.navButton}
        title={profileLabel}
      >
        <User className="h-4 w-4 shrink-0 opacity-90" />
        <span className="hidden lg:inline">{profileLabel}</span>
      </button>
      <button
        type="button"
        onClick={() => run(onMenuRequestClose, onFriendsClick)}
        className={topBarClassNames.navButton}
        title={friendsLabel}
      >
        <Users className="h-4 w-4 shrink-0 opacity-90" />
        <span className="hidden lg:inline">{friendsLabel}</span>
      </button>
      <button
        type="button"
        onClick={() => run(onMenuRequestClose, onLeaderboardClick)}
        className={topBarClassNames.navButtonLeaderboard}
        title={leaderboardTitle}
      >
        <Trophy className="h-4 w-4 shrink-0 text-amber-200/70" />
        <span className="hidden lg:inline">{leaderboardLabel}</span>
      </button>
      <button
        type="button"
        onClick={() => run(onMenuRequestClose, onSettingsClick)}
        className={topBarClassNames.navButton}
        title={settingsLabel}
      >
        <Settings className="h-4 w-4 shrink-0 opacity-90" />
        <span className="hidden lg:inline">{settingsLabel}</span>
      </button>
      <button
        type="button"
        onClick={() => run(onMenuRequestClose, onLogoutClick)}
        className={topBarClassNames.navButtonDanger}
        title={logoutLabel}
      >
        <LogOut className="h-4 w-4 shrink-0" />
        <span className="hidden lg:inline">{logoutLabel}</span>
      </button>
    </>
  );
}
