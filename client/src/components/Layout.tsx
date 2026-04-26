import { ReactNode, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Bell, X, Settings } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useSocket } from "../hooks/useSocket";
import { useToast } from "../contexts/ToastContext";
import { useAudio } from "../contexts/MusicContext";
import { getUserBalance, addDevMoney, fetchBalanceFromServer, clearAuthStorage, BALANCE_CHANGED_EVENT } from "../utils/userProfile";
import { Toast } from "./Toast";
import { InvitationBanner } from "./InvitationBanner";
import { NotificationCenter } from "./NotificationCenter";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { TopBarProvider } from "../contexts/TopBarContext";
import {
  topBarClassNames,
  TopBarMenuRow,
  TopBarHamburgerMenu,
  TopBarIconButton,
} from "@/components";
import { useAccessibilityMenuOpen } from "../contexts/AccessibilityMenuOpenContext";
import { SettingsMenu } from "./SettingsMenu";
import { RateGameModal } from "./RateGameModal";
import { GlobalHoverTooltip } from "./GlobalHoverTooltip";
import { OPEN_RATE_GAME_EVENT } from "../constants/storageKeys";
import type { SettingsTab } from "../contexts/AccessibilityMenuOpenContext";

const ADD_MONEY_PRESETS = [100, 1000, 2000, 3000, 5000];

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { socket, isConnected, connect } = useSocket();
  const { toasts, removeToast } = useToast();
  const { unlockAudio, playSfx, stopBgm } = useAudio();
  const [notification, setNotification] = useState<{
    id: number;
    message: string;
    hint?: string;
    onClick?: () => void;
  } | null>(null);
  const [balance, setBalance] = useState(getUserBalance());
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [addMoneyAmount, setAddMoneyAmount] = useState<number | null>(null);
  const [devValidation, setDevValidation] = useState("");
  const [addSuccess, setAddSuccess] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showRateGame, setShowRateGame] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTab>("aesthetic");
  const { registerOpener, openSettingsMenu } = useAccessibilityMenuOpen() ?? {
    registerOpener: () => {},
    openSettingsMenu: () => {},
  };

  useEffect(() => {
    registerOpener((tab) => {
      setSettingsInitialTab(tab ?? "aesthetic");
      setShowSettingsMenu(true);
    });
    return () => registerOpener(null);
  }, [registerOpener]);

  useEffect(() => {
    const openRate = () => setShowRateGame(true);
    window.addEventListener(OPEN_RATE_GAME_EVENT, openRate);
    return () => window.removeEventListener(OPEN_RATE_GAME_EVENT, openRate);
  }, []);

  useEffect(() => {
    // Toujours refléter le local tout de suite (gains bot, navigation lobby ← jeu).
    setBalance(getUserBalance());
    if (localStorage.getItem("token")) {
      const blackjackMultiInLobby =
        location.pathname === "/lobby" && location.search.includes("tab=blackjack");
      const authoritative =
        location.pathname === "/minigames" ||
        location.pathname === "/blackjack" ||
        location.pathname.startsWith("/blackjack/lobby") ||
        location.pathname.startsWith("/blackjack/table") ||
        blackjackMultiInLobby;
      fetchBalanceFromServer({ authoritative }).then(setBalance);
    }
  }, [location.pathname, location.search]);

  /** Mise à jour immédiate du solde affiché (ex. mode bot : `addToUserBalance` ne touche que le localStorage). */
  useEffect(() => {
    const sync = () => setBalance(getUserBalance());
    window.addEventListener(BALANCE_CHANGED_EVENT, sync);
    return () => window.removeEventListener(BALANCE_CHANGED_EVENT, sync);
  }, []);
  
  useEffect(() => {
    const onFocus = () => {
      if (localStorage.getItem("token")) {
        const authoritative =
          location.pathname === "/minigames" ||
          location.pathname === "/blackjack" ||
          location.pathname.startsWith("/blackjack/lobby") ||
          location.pathname.startsWith("/blackjack/table");
        fetchBalanceFromServer({ authoritative }).then(setBalance);
      } else {
        setBalance(getUserBalance());
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isConnected) {
      connect();
    }
  }, [isConnected, connect]);

  useEffect(() => {
    const handler = (e: Event) => navigate((e as CustomEvent<string>).detail);
    window.addEventListener("navigate-to", handler);
    return () => window.removeEventListener("navigate-to", handler);
  }, [navigate]);

  useEffect(() => {
    const onInviteSfx = () => playSfx("notification");
    window.addEventListener("play-notification-sfx", onInviteSfx);
    return () => window.removeEventListener("play-notification-sfx", onInviteSfx);
  }, [playSfx]);

  useEffect(() => {
    if (!socket) return;

    const handleFriendRequestReceived = (payload: unknown) => {
      const username = (payload as { sender?: { username?: string } })?.sender?.username || "un joueur";
      setNotification({
        id: Date.now(),
        message: t('toast.friendRequestFrom', { username }),
        hint: t('notifications.viewRequests'),
        onClick: () => navigate('/friends?tab=requests'),
      });
      playSfx("notification");
    };

    const handleFriendRequestAccepted = (payload: unknown) => {
      const username = (payload as { username?: string })?.username || "Un ami";
      setNotification({
        id: Date.now(),
        message: t('toast.friendRequestAccepted', { username }),
        hint: t('notifications.viewRequests'),
        onClick: () => navigate('/friends'),
      });
      playSfx("notification");
    };

    const handleFriendMessage = (payload: unknown) => {
      const data = payload as { senderId: string; sender?: { username?: string }; content?: string };
      const senderUsername = data.sender?.username ?? "un ami";
      const content = data.content ?? "";
      const preview = content.length > 50 ? content.slice(0, 50) + "…" : content;

      // Suppress if already viewing this conversation
      const params = new URLSearchParams(window.location.search);
      const alreadyViewing =
        window.location.pathname === "/friends" &&
        params.get("tab") === "messages" &&
        params.get("with") === data.senderId;
      if (alreadyViewing) return;

      setNotification({
        id: Date.now(),
        message: `💬 ${senderUsername}: ${preview}`,
        hint: t('notifications.openConversation'),
        onClick: () => navigate(`/friends?tab=messages&with=${data.senderId}`),
      });
      playSfx("notification");
    };

    socket.on("FRIEND_REQUEST_RECEIVED", handleFriendRequestReceived);
    socket.on("FRIEND_REQUEST_ACCEPTED", handleFriendRequestAccepted);
    socket.on("FRIEND_MESSAGE", handleFriendMessage);

    return () => {
      socket.off("FRIEND_REQUEST_RECEIVED", handleFriendRequestReceived);
      socket.off("FRIEND_REQUEST_ACCEPTED", handleFriendRequestAccepted);
      socket.off("FRIEND_MESSAGE", handleFriendMessage);
    };
  }, [socket, t, navigate, playSfx]);

  useEffect(() => {
    const handleFirstInteraction = () => {
      unlockAudio();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);
    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [unlockAudio]);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification]);

  const openAddMoney = () => {
    playSfx("modalOpen");
    setShowAddMoney(true);
    setAddMoneyAmount(null);
    setDevValidation("");
    setAddSuccess(false);
  };
  const closeAddMoney = () => {
    playSfx("modalClose");
    setShowAddMoney(false);
    if (localStorage.getItem("token")) {
      fetchBalanceFromServer().then(setBalance);
    } else {
      setBalance(getUserBalance());
    }
  };
  const submitAddMoney = async () => {
    if (addMoneyAmount == null) return;
    if (devValidation.trim().toLowerCase() !== "dev") return;
    const newBalance = await addDevMoney(addMoneyAmount);
    setBalance(newBalance);
    setAddSuccess(true);
    playSfx("success");
    setTimeout(closeAddMoney, 800);
  };

  const isGamePage = location.pathname === "/game" || location.pathname.startsWith("/game?");
  const isWaitingRoomPage = location.pathname === "/waiting-room";
  const isAuthPage = location.pathname === "/" || location.pathname === "/auth";
  const isAdminShell =
    location.pathname === "/auth/admin" || location.pathname.startsWith("/admin/");

  useEffect(() => {
    if (isAdminShell) {
      stopBgm();
    }
  }, [isAdminShell, stopBgm]);
  const showTopBar = !isAuthPage && localStorage.getItem("token");
  const path = location.pathname;
  const isLobby = path.includes("lobby") && !path.includes("waiting-room");
  const isBotConfigPage = path.includes("bot-configuration");
  const isCasinoFullBleed =
    path === "/minigames" ||
    path === "/blackjack" ||
    path.startsWith("/blackjack/lobby") ||
    path.startsWith("/blackjack/table");
  const isGameConfigOrRoom =
    isGamePage ||
    path.includes("bot-configuration") ||
    path.includes("waiting-room") ||
    path.includes("tutorial-lobby") ||
    path === "/minigames" ||
    path === "/blackjack" ||
    path.startsWith("/blackjack/lobby") ||
    path.startsWith("/blackjack/table");
  /** Sur la roulette le panneau du menu recouvre tout le tapis — pas de hamburger (navigation via l’en-tête de la page). */
  const showHamburgerMenu =
    showTopBar && isGameConfigOrRoom && !isLobby && path !== "/minigames";
  const showLobbyIntegratedBar = showTopBar && isLobby;
  /**
   * Padding réservé au menu hamburger fixe (bande en tête) — pas sur /game : la table a déjà son en-tête
   * et seul un bouton paramètres est en coin ; éviter la « barre » vide / décalage en haut.
   * Pas sur /bot-configuration : le menu est en coin droit, la page gère son propre espacement.
   */
  const topBarPaddingForHamburger =
    showTopBar &&
    !showLobbyIntegratedBar &&
    showHamburgerMenu &&
    !isGamePage &&
    !isWaitingRoomPage &&
    !isBotConfigPage;

  if (isAdminShell) {
    return (
      <div className="min-h-screen w-full bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <GlobalHoverTooltip />
        <div className="fixed start-4 top-4 z-[200] flex items-center gap-2">
          <LanguageSwitcher />
        </div>
        <AnimatePresence>
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
              onClick={toast.onClick}
            />
          ))}
        </AnimatePresence>
        {children}
      </div>
    );
  }

  const menuContent = (
    <TopBarMenuRow
      balance={balance}
      onAddMoney={openAddMoney}
      addMoneyTitle={t("lobby.addMoney")}
      onProfileClick={() => navigate("/profile")}
      onFriendsClick={() => navigate("/friends")}
      onLeaderboardClick={() => navigate("/leaderboard")}
      onSettingsClick={() => {
        playSfx("uiClick");
        openSettingsMenu();
      }}
      onLogoutClick={() => {
        clearAuthStorage();
        navigate("/");
      }}
      profileLabel={t("lobby.profile")}
      friendsLabel={t("lobby.manageFriends")}
      leaderboardLabel={t("leaderboard.shortTitle")}
      leaderboardTitle={t("leaderboard.title")}
      settingsLabel={t("settings.title")}
      logoutLabel={t("lobby.logout")}
    />
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-zinc-100 via-stone-100/90 to-zinc-200/80 text-zinc-900 dark:from-zinc-950 dark:via-stone-950 dark:to-zinc-950 dark:text-zinc-100">
      <GlobalHoverTooltip />
      <TopBarProvider menuContent={showLobbyIntegratedBar ? menuContent : null}>
      {showHamburgerMenu && (
        <div className={topBarClassNames.fixedCorner}>
          {isGamePage && <div id="game-top-menu-slot" className="relative shrink-0" />}
          {isGamePage ? (
            <>
              <NotificationCenter />
              <TopBarIconButton
                onClick={() => {
                  playSfx("uiClick");
                  openSettingsMenu?.();
                }}
                title={t("settings.title")}
                icon={Settings}
              />
            </>
          ) : (
            <TopBarHamburgerMenu
              onToggleSfx={() => playSfx("uiClick")}
              renderMenu={({ close }) => (
                <TopBarMenuRow
                  balance={balance}
                  onAddMoney={openAddMoney}
                  addMoneyTitle={t("lobby.addMoney")}
                  onProfileClick={() => navigate("/profile")}
                  onFriendsClick={() => navigate("/friends")}
                  onLeaderboardClick={() => {
                    playSfx("uiSelect");
                    navigate("/leaderboard");
                  }}
                  onSettingsClick={() => {
                    playSfx("uiClick");
                    openSettingsMenu();
                  }}
                  onLogoutClick={() => {
                    clearAuthStorage();
                    navigate("/");
                  }}
                  profileLabel={t("lobby.profile")}
                  friendsLabel={t("lobby.manageFriends")}
                  leaderboardLabel={t("leaderboard.shortTitle")}
                  leaderboardTitle={t("leaderboard.title")}
                  settingsLabel={t("settings.title")}
                  logoutLabel={t("lobby.logout")}
                  onMenuRequestClose={close}
                />
              )}
            />
          )}
        </div>
      )}

      <SettingsMenu
        isOpen={showSettingsMenu}
        onClose={() => setShowSettingsMenu(false)}
        initialTab={settingsInitialTab}
        onRateGame={() => setShowRateGame(true)}
      />

      <RateGameModal open={showRateGame} onClose={() => setShowRateGame(false)} />

      {/* Modal Ajouter des jetons */}
      {showTopBar && showAddMoney && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={closeAddMoney}>
          <div className="max-w-sm w-full rounded-2xl border border-amber-500/50 bg-gradient-to-b from-zinc-50 to-zinc-200/80 p-6 shadow-2xl dark:border-amber-800/50 dark:from-zinc-950 dark:to-zinc-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{t("lobby.addMoneyTitle")}</h3>
              <button type="button" onClick={closeAddMoney} className="cursor-pointer rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-200/90 hover:text-zinc-900 active:scale-95 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            {addSuccess ? (
              <p className="py-4 text-center font-medium text-emerald-600 dark:text-emerald-400">{t("lobby.captchaSuccess")}</p>
            ) : (
              <>
                <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400/90">{t("lobby.chooseAmount")}</p>
                <div className="mb-4 flex flex-wrap gap-2">
                  {ADD_MONEY_PRESETS.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setAddMoneyAmount(amount)}
                      className={`cursor-pointer rounded-lg px-4 py-2.5 text-sm font-bold shadow-md transition active:scale-[0.98] ${
                        addMoneyAmount === amount
                          ? "bg-amber-500 text-amber-950 shadow-amber-900/25 ring-2 ring-amber-300/50 hover:brightness-105"
                          : "border border-zinc-300/80 bg-white text-zinc-800 shadow-zinc-900/8 hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-600 dark:bg-zinc-800/50 dark:text-zinc-200 dark:shadow-black/20 dark:hover:bg-zinc-700/80"
                      }`}
                    >
                      {amount.toLocaleString()}
                    </button>
                  ))}
                </div>
                {addMoneyAmount != null && (
                  <div className="space-y-2">
                    <label className="block text-sm text-zinc-600 dark:text-zinc-400/90">{t("lobby.devValidation") || 'Tapez "dev" pour valider'}</label>
                    <input
                      type="text"
                      value={devValidation}
                      onChange={(e) => setDevValidation(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && submitAddMoney()}
                      placeholder="dev"
                      className="w-full rounded-lg border border-zinc-300/80 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400/80 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 dark:border-zinc-600/50 dark:bg-zinc-900/50 dark:text-zinc-100 dark:placeholder-zinc-500/80"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      onClick={submitAddMoney}
                      disabled={devValidation.trim().toLowerCase() !== "dev"}
                      className="w-full cursor-pointer rounded-lg bg-amber-500 py-2.5 text-sm font-bold text-amber-950 shadow-md shadow-amber-900/20 transition hover:brightness-110 active:scale-[0.99] active:shadow-sm disabled:cursor-not-allowed disabled:opacity-50 dark:shadow-amber-950/20"
                    >
                      {t("lobby.validate")}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
            onClick={toast.onClick}
          />
        ))}
      </AnimatePresence>
      {notification && (
        <div className="fixed top-5 right-5 z-[9999] max-w-sm w-[calc(100%-2rem)] sm:w-full">
          <div
            className="cursor-pointer rounded-2xl border border-amber-600/50 bg-zinc-950/95 px-4 py-4 shadow-2xl shadow-black/20 backdrop-blur-md transition-all animate-in slide-in-from-right-5 duration-300 hover:-translate-y-px hover:border-amber-500/60 hover:shadow-2xl active:scale-[0.99]"
            onClick={() => { playSfx("uiSelect"); notification.onClick?.(); setNotification(null); }}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-600/25">
                <Bell className="h-5 w-5 text-amber-200" />
              </div>

              <div className="flex-1">
                <p className="mb-1 text-sm font-semibold text-zinc-100">
                  {t('notifications.toastTitle')}
                </p>
                <p className="text-sm text-zinc-200/90">
                  {notification.message}
                </p>
                {notification.hint && (
                  <p className="mt-1 text-xs text-amber-300/90">{notification.hint} →</p>
                )}
              </div>

              <button
                onClick={(e) => { e.stopPropagation(); setNotification(null); }}
                className="shrink-0 cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <InvitationBanner />

      <div
        className={`w-full min-w-0 overflow-x-hidden ${
          isCasinoFullBleed
            ? "flex h-[100dvh] max-h-[100dvh] min-h-0 flex-col overflow-hidden pt-0 [&>*:last-child]:flex [&>*:last-child]:min-h-0 [&>*:last-child]:flex-1 [&>*:last-child]:flex-col"
            : `min-h-screen ${topBarPaddingForHamburger ? "pt-14 md:pt-16" : ""}`
        }`}
      >
        {children}
      </div>
      </TopBarProvider>
    </div>
  );
}
