import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Bot,
  Server,
  Loader2,
  X,
  Trash2,
  Lock,
  Globe,
  Minus,
  Plus,
  Eye,
  ChevronDown,
  ChevronUp,
  Settings2,
  XCircle,
  Spade,
  Club,
  Zap,
  Sparkles,
  Disc,
  SquareStack,
} from "lucide-react";
import { QuantumBluffLogo } from "../assets/QuantumBluffLogo";
import { FriendsList } from '../components/FriendsList';
import { useUser } from '../hooks/useUser';
import { useToast } from '../contexts/ToastContext';
import { useTopBar } from '../contexts/TopBarContext';
import { LobbyInteractiveTour } from '../components/LobbyInteractiveTour';
import { OPEN_RATE_GAME_EVENT, STORAGE_RATE_GAME_PROMPT_SHOWN } from "../constants/storageKeys";
import { apiUrl } from "../utils/apiBase";
import { LobbyBlackjackMultiSection } from "../components/LobbyBlackjackMultiSection";
import { DailyChallenges } from "../components/DailyChallenges";
import { TournamentWidget } from '../components/TournamentWidget';
import { lobbyGameClassNames } from "@/components";
import { cn } from "../components/ui/utils";

function readLobbyTabFromUrl(): "poker" | "minigames" | "blackjack" {
  if (typeof window === "undefined") return "poker";
  try {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "blackjack") return "blackjack";
    if (tab === "minigames" || tab === "roulette") return "minigames";
  } catch {
    /* ignore */
  }
  return "poker";
}

interface RoomPlayer {
  id: string;
  username: string;
  level: number;
  isReady: boolean;
  position: number;
}

interface WaitingRoomItem {
  id: string;
  name: string;
  hostId: string;
  maxPlayers: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  status: string;
  turbo?: boolean;
  players: RoomPlayer[];
  playerCount: number;
}

interface GameInProgressItem {
  roomId: string;
  roomName: string;
  gameId: string;
  playerCount: number;
  maxPlayers: number;
  phase: string;
  canJoin: boolean;
}

export function Lobby() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { userId, username } = useUser();
  const authHeaders = useCallback(() => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, []);
  const { menuContent } = useTopBar();
  const [rooms, setRooms] = useState<WaitingRoomItem[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createVisibility, setCreateVisibility] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [createMaxPlayers, setCreateMaxPlayers] = useState(5);
  const [showCreateAdvanced, setShowCreateAdvanced] = useState(false);
  const [createSmallBlind, setCreateSmallBlind] = useState(5);
  const [createBigBlind, setCreateBigBlind] = useState(10);
  const [createMinBalance, setCreateMinBalance] = useState(100);
  const [createTurbo, setCreateTurbo] = useState(false);
  const [requestingRoom, setRequestingRoom] = useState<string | null>(null);
  const [gamesInProgress, setGamesInProgress] = useState<GameInProgressItem[]>([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [lobbyTourOpen, setLobbyTourOpen] = useState(false);
  const [lobbyTourStep, setLobbyTourStep] = useState(0);
  const lobbyTourOpenRef = useRef(false);
  /** `yes` = première connexion au compte : le tuto n’est pas encore enregistré côté serveur. */
  const [lobbyTutorialFirstRun, setLobbyTutorialFirstRun] = useState<"loading" | "yes" | "no">(
    "loading"
  );
  const [lobbyMainTab, setLobbyMainTabState] = useState<"poker" | "minigames" | "blackjack">(readLobbyTabFromUrl);
  const { addToast } = useToast();

  // Performance: memoize rooms for map operations
  const roomsMemo = useMemo(() => rooms, [rooms]);
  const gamesMemo = useMemo(() => gamesInProgress, [gamesInProgress]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "blackjack") setLobbyMainTabState("blackjack");
    else if (tab === "minigames" || tab === "roulette") setLobbyMainTabState("minigames");
    else setLobbyMainTabState("poker");
  }, [searchParams]);

  const setMainTab = useCallback(
    (tab: "poker" | "minigames" | "blackjack") => {
      setLobbyMainTabState(tab);
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (tab === "blackjack") {
            p.set("tab", "blackjack");
          } else if (tab === "minigames") {
            p.set("tab", "minigames");
            p.delete("bjRoom");
          } else {
            p.delete("tab");
            p.delete("bjRoom");
          }
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  useEffect(() => {
    lobbyTourOpenRef.current = lobbyTourOpen;
  }, [lobbyTourOpen]);

  /** État du tuto : une fois par compte (champ serveur), pas par navigateur. */
  useEffect(() => {
    if (!userId) {
      setLobbyTutorialFirstRun("no");
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(apiUrl("/api/auth/lobby-tutorial-status"), {
          headers: authHeaders(),
        });
        const data = (await res.json().catch(() => ({}))) as { completed?: boolean };
        if (cancelled) return;
        if (!res.ok) {
          setLobbyTutorialFirstRun("no");
          return;
        }
        setLobbyTutorialFirstRun(data.completed === true ? "no" : "yes");
      } catch {
        if (!cancelled) setLobbyTutorialFirstRun("no");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, authHeaders]);

  /** Première connexion au compte après inscription : lance le tutoriel une seule fois. */
  useEffect(() => {
    if (lobbyTutorialFirstRun !== "yes") return;
    const id = window.setTimeout(() => {
      if (lobbyTourOpenRef.current) return;
      setMainTab("poker");
      setLobbyTourStep(0);
      setLobbyTourOpen(true);
    }, 450);
    return () => clearTimeout(id);
  }, [lobbyTutorialFirstRun, setMainTab]);

  const handleLobbyTourClose = useCallback(async () => {
    try {
      await fetch(apiUrl("/api/auth/lobby-tutorial/complete"), {
        method: "POST",
        headers: authHeaders(),
      });
      setLobbyTutorialFirstRun("no");
    } catch {
      /* ignore */
    }
    try {
      if (!localStorage.getItem(STORAGE_RATE_GAME_PROMPT_SHOWN)) {
        localStorage.setItem(STORAGE_RATE_GAME_PROMPT_SHOWN, "1");
        window.dispatchEvent(new CustomEvent(OPEN_RATE_GAME_EVENT));
      }
    } catch {
      /* ignore */
    }
    setLobbyTourOpen(false);
  }, [authHeaders]);

  const tourRefHeader = useRef<HTMLDivElement>(null);
  const tourRefTopBar = useRef<HTMLDivElement>(null);
  const tourRefBot = useRef<HTMLDivElement>(null);
  const tourRefMultiplayer = useRef<HTMLDivElement>(null);
  const tourRefWaiting = useRef<HTMLDivElement>(null);
  const tourRefGames = useRef<HTMLDivElement>(null);
  const tourRefFriends = useRef<HTMLDivElement>(null);

  const lobbyTourRefs = useMemo(
    () => ({
      header: tourRefHeader,
      topBar: tourRefTopBar,
      bot: tourRefBot,
      multiplayer: tourRefMultiplayer,
      waitingRooms: tourRefWaiting,
      gamesInProgress: tourRefGames,
      friends: tourRefFriends,
    }),
    []
  );

  const fetchGamesInProgress = useCallback(async () => {
    try {
      const base = apiUrl("/api/waiting-room/games-in-progress");
      const url = userId ? `${base}?userId=${encodeURIComponent(userId)}` : base;
      const res = await fetch(url, { headers: authHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setGamesInProgress(Array.isArray(data) ? data : []);
    } catch {
      setGamesInProgress([]);
    } finally {
      setGamesLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchGamesInProgress();
    const iv = setInterval(fetchGamesInProgress, 5000);
    return () => clearInterval(iv);
  }, [fetchGamesInProgress]);

  // Auto-navigate when a join request is accepted
  useEffect(() => {
    const onAccepted = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.roomId) {
        navigate(`/waiting-room?roomId=${detail.roomId}`);
      }
    };
    window.addEventListener('join-request-accepted', onAccepted);
    return () => window.removeEventListener('join-request-accepted', onAccepted);
  }, [navigate]);

  const fetchRooms = useCallback(async () => {
    try {
      const base = apiUrl("/api/waiting-room");
      const url = userId ? `${base}?userId=${encodeURIComponent(userId)}` : base;
      const res = await fetch(url, { headers: authHeaders() });
      if (!res.ok) throw new Error(t('common.error'));
      const data = await res.json();
      setRooms(Array.isArray(data) ? data : []);
      setRoomsError(null);
    } catch (e) {
      setRoomsError(e instanceof Error ? e.message : t('common.error'));
      setRooms([]);
    } finally {
      setRoomsLoading(false);
    }
  }, [t, userId]);

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 5000);
    return () => clearInterval(interval);
  }, [fetchRooms]);

  const handlePlayBot = () => {
    navigate("/bot-configuration");
  };

  const openCreateModal = () => {
    setShowCreateModal(true);
    setCreateVisibility('PUBLIC');
    setCreateMaxPlayers(5);
    setShowCreateAdvanced(false);
    setCreateSmallBlind(5);
    setCreateBigBlind(10);
    setCreateMinBalance(100);
    setCreateTurbo(false);
  };

  const MIN_BALANCE = 100;
  const isMinBalanceInvalid = createMinBalance < MIN_BALANCE;

  const handleCreateServer = async () => {
    if (!userId) return;
    if (isMinBalanceInvalid) {
      addToast(t('lobby.minAmount100'), 'error');
      return;
    }
    setCreating(true);
    setShowCreateModal(false);
    try {
      const url = apiUrl("/api/waiting-room/create");
      const res = await fetch(url, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          hostId: userId,
          roomName: `Salle de ${username || "Joueur"}`,
          maxPlayers: createMaxPlayers,
          visibility: createVisibility,
          smallBlind: createSmallBlind,
          bigBlind: createBigBlind,
          minBalance: createMinBalance,
          turbo: createTurbo,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `Erreur ${res.status}`);
      }
      const room = await res.json();
      navigate(`/waiting-room?roomId=${room.id}`);
    } catch (e) {
      setRoomsError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setCreating(false);
    }
  };

  const handleRequestJoin = async (roomId: string) => {
    if (!userId) return;
    setRequestingRoom(roomId);
    try {
      const url = apiUrl(`/api/waiting-room/${roomId}/request-join`);
      const res = await fetch(url, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `Erreur ${res.status}`);
      }
      addToast(t('lobby.requestSent'), 'success');
    } catch (e) {
      addToast(e instanceof Error ? e.message : t('common.error'), 'error');
    } finally {
      setRequestingRoom(null);
    }
  };

  const handleJoinRoom = (roomId: string) => {
    navigate(`/waiting-room?roomId=${roomId}`);
  };

  const handleJoinGame = (gameId: string) => {
    navigate(`/game?gameId=${gameId}`);
  };

  const handleSpectateGame = (gameId: string) => {
    navigate(`/game?gameId=${gameId}&spectate=1`);
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!userId) return;
    try {
      const url = apiUrl(`/api/waiting-room/${roomId}`);
      const res = await fetch(url, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        console.error("Erreur suppression salle:", await res.text().catch(() => ""));
      }
    } catch (e) {
      console.error("Erreur suppression salle:", e);
    } finally {
      setRooms((prev) => prev.filter((r) => r.id !== roomId));
    }
  };

  return (
    <div
      className={`relative w-full min-h-screen overflow-hidden px-4 py-4 md:p-6 transition-[background-color] duration-700 ease-in-out ${
        lobbyMainTab === "poker"
          ? "bg-gradient-to-b from-violet-200/80 via-fuchsia-100/85 to-violet-300/50 dark:from-violet-950 dark:via-[#140a22] dark:to-[#080410]"
          : lobbyMainTab === "minigames"
            ? "bg-gradient-to-b from-emerald-200/85 via-green-100/90 to-emerald-300/55 dark:from-emerald-950 dark:via-[#052015] dark:to-[#021208]"
            : "bg-gradient-to-b from-rose-200/80 via-red-100/90 to-rose-300/55 dark:from-red-950 dark:via-[#1a0808] dark:to-[#0a0303]"
      }`}
    >
      {/* Fond Poker — violet (comme l’origine) : clair généreux en light, velours sombre + bas plus profond en dark */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out"
        style={{ opacity: lobbyMainTab === "poker" ? 1 : 0 }}
        aria-hidden
      >
        <div className="absolute inset-0 opacity-35 dark:opacity-100">
          <div className="absolute -top-28 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-fuchsia-400/25 blur-[110px] dark:bg-violet-500/8" />
          <div className="absolute -left-20 top-1/3 h-80 w-80 rounded-full bg-violet-400/20 blur-[90px] dark:bg-purple-900/25" />
          <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-purple-500/15 blur-[100px] dark:bg-indigo-950/40" />
          <div
            className="absolute inset-0 opacity-[0.07] dark:opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(167,139,250,0.25),transparent_55%),radial-gradient(ellipse_100%_50%_at_50%_100%,rgba(196,181,253,0.35),transparent_50%)] dark:bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(91,33,182,0.12),transparent_55%),radial-gradient(ellipse_100%_65%_at_50%_100%,rgba(15,5,20,0.85),transparent_55%)]" />
        </div>
      </div>

      {/* Fond Mini-jeux — vert clair / vert foncé (même logique que Poker) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out"
        style={{ opacity: lobbyMainTab === "minigames" ? 1 : 0 }}
        aria-hidden
      >
        <div className="absolute inset-0 opacity-35 dark:opacity-100">
          <div className="absolute -top-32 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-emerald-300/30 blur-[100px] dark:bg-emerald-500/6" />
          <div className="absolute -right-16 top-1/4 h-72 w-72 rounded-full bg-green-400/20 blur-[90px] dark:bg-green-800/20" />
          <div className="absolute -bottom-20 left-0 h-96 w-96 rounded-full bg-teal-200/20 blur-[100px] dark:bg-emerald-950/40" />
          <div
            className="absolute inset-0 opacity-[0.08] dark:opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 h-[min(140vw,52rem)] w-[min(140vw,52rem)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.15] dark:opacity-[0.08]"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(16, 185, 129, 0.25), transparent 10%, transparent 90%, rgba(5, 150, 105, 0.2))",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_0%,rgba(52,211,153,0.22),transparent_55%),radial-gradient(ellipse_100%_50%_at_50%_100%,rgba(167,243,208,0.45),transparent_50%)] dark:bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(4,120,87,0.2),transparent_55%),radial-gradient(ellipse_100%_65%_at_50%_100%,rgba(1,20,12,0.75),transparent_55%)]" />
        </div>
      </div>

      {/* Fond Blackjack — rouge clair / rouge foncé (même logique) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out"
        style={{ opacity: lobbyMainTab === "blackjack" ? 1 : 0 }}
        aria-hidden
      >
        <div className="absolute inset-0 opacity-35 dark:opacity-100">
          <div className="absolute -top-28 left-1/3 h-[34rem] w-[34rem] rounded-full bg-rose-300/30 blur-[110px] dark:bg-red-600/5" />
          <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-red-400/18 blur-[95px] dark:bg-red-900/25" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-amber-200/10 blur-[90px] dark:bg-red-950/40" />
          <div
            className="absolute inset-0 opacity-[0.07] dark:opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(248,113,113,0.2),transparent_55%),radial-gradient(ellipse_100%_50%_at_50%_100%,rgba(254,202,202,0.4),transparent_50%)] dark:bg-[radial-gradient(ellipse_100%_60%_at_50%_-8%,rgba(160,30,30,0.2),transparent_52%),radial-gradient(ellipse_90%_60%_at_100%_45%,rgba(30,5,5,0.5),transparent_50%),radial-gradient(ellipse_100%_65%_at_50%_100%,rgba(12,2,2,0.88),transparent_55%)]" />
        </div>
      </div>

      <div className="relative z-10 w-full min-w-0">

        {/* HEADER - FIX MOBILE (sm breakpoint) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-10 w-full overflow-visible">

          {/* Côté Gauche (Logo + Titre) */}
          <div ref={tourRefHeader} className="flex w-full shrink-0 items-center gap-4 sm:w-auto">
            <QuantumBluffLogo className="h-12 w-12 shrink-0 md:h-14 md:w-14" />
            <div className="flex-1 min-w-0">
              <h1
                className={`truncate text-2xl font-semibold tracking-tight transition-colors duration-700 md:text-3xl ${
                  lobbyMainTab === "poker"
                    ? "text-violet-950 dark:text-violet-200"
                    : lobbyMainTab === "minigames"
                      ? "text-emerald-950 dark:text-emerald-200"
                      : lobbyMainTab === "blackjack"
                        ? "text-red-950 dark:text-red-200"
                        : "text-zinc-900 dark:text-zinc-100"
                }`}
              >
                {t('lobby.title')}
              </h1>
              <p
                className={`truncate text-sm transition-colors duration-700 md:text-base ${
                  lobbyMainTab === "poker"
                    ? "text-violet-800/90 dark:text-violet-400/90"
                    : lobbyMainTab === "minigames"
                      ? "text-emerald-800/90 dark:text-emerald-400/90"
                      : lobbyMainTab === "blackjack"
                        ? "text-red-800/90 dark:text-red-400/90"
                        : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {t('lobby.welcome', { username: username || 'Joueur' })}
              </p>
            </div>
          </div>

          {/* Côté Droit : menu intégré - SCROLL IMPROVED + SNAP */}
          <div
            ref={tourRefTopBar}
            className="flex w-full max-w-full flex-nowrap items-center justify-end gap-1.5 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-hide py-1 [-webkit-overflow-scrolling:touch] sm:gap-2 md:min-w-0 md:flex-1 md:gap-3"
          >
            {menuContent}
          </div>
        </div>

        {/* Modal Créer un serveur - FIX MOBILE SCROLL */}
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-start md:items-center justify-center overflow-y-auto p-4" onClick={() => setShowCreateModal(false)}>
            <div className="my-auto mx-2 w-full max-w-md rounded-xl border border-zinc-700/60 bg-zinc-950/95 p-6 shadow-xl ring-1 ring-black/30" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">{t('lobby.createServerTitle')}</h3>
                <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white p-1" aria-label={t('common.close')}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Visibility toggle */}
              <div className="mb-6">
                <label className="text-slate-300 text-sm font-medium block mb-3">{t('lobby.visibility')}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateVisibility('PUBLIC')}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all",
                      createVisibility === "PUBLIC"
                        ? "border-amber-700/45 bg-amber-950/40 text-amber-100"
                        : "border-zinc-600 bg-zinc-800/80 text-zinc-300 hover:border-zinc-500"
                    )}
                    aria-label={t('lobby.public')}
                  >
                    <Globe className="w-5 h-5" />
                    {t('lobby.public')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateVisibility('PRIVATE')}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all",
                      createVisibility === "PRIVATE"
                        ? "border-zinc-500 bg-zinc-800/90 text-zinc-100"
                        : "border-zinc-600 bg-zinc-800/80 text-zinc-300 hover:border-zinc-500"
                    )}
                    aria-label={t('lobby.private')}
                  >
                    <Lock className="w-5 h-5" />
                    {t('lobby.private')}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  {createVisibility === 'PUBLIC' ? t('lobby.publicDesc') : t('lobby.privateDesc')}
                </p>
              </div>

              {/* Mode turbo */}
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setCreateTurbo((v) => !v)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all ${
                    createTurbo
                      ? "border-amber-500/80 bg-amber-600/15 text-amber-100"
                      : "border-slate-600 bg-slate-700/50 text-slate-300 hover:border-slate-500"
                  }`}
                  aria-label={t("lobby.turboMode")}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <Zap className={`h-5 w-5 shrink-0 ${createTurbo ? "text-amber-400" : "text-slate-400"}`} />
                    {t("lobby.turboMode")}
                  </span>
                  <span
                    className={`text-xs font-bold uppercase ${createTurbo ? "text-amber-300" : "text-slate-500"}`}
                  >
                    {createTurbo ? t("lobby.turboOn") : t("lobby.turboOff")}
                  </span>
                </button>
                <p className="mt-2 text-xs text-slate-500">{t("lobby.turboModeHint")}</p>
              </div>

              {/* Max players */}
              <div className="mb-6">
                <label className="text-slate-300 text-sm font-medium block mb-3">
                  {t('lobby.maxPlayersLabel')} : <span className="text-white font-bold">{createMaxPlayers}</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateMaxPlayers(p => Math.max(2, p - 1))}
                    disabled={createMaxPlayers <= 2}
                    className="w-10 h-10 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold transition flex items-center justify-center"
                    aria-label={t('common.decrease')}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="flex-1 flex gap-1.5">
                    {[2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCreateMaxPlayers(n)}
                        className={cn(
                          "flex-1 rounded-lg py-2 text-sm font-semibold transition-all",
                          createMaxPlayers === n
                            ? "border border-amber-700/50 bg-amber-950/50 text-amber-100"
                            : "border border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                        )}
                        aria-label={`${n} ${t('lobby.players')}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateMaxPlayers(p => Math.min(5, p + 1))}
                    disabled={createMaxPlayers >= 5}
                    className="w-10 h-10 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold transition flex items-center justify-center"
                    aria-label={t('common.increase')}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Voir plus — options avancées */}
              <button
                type="button"
                onClick={() => setShowCreateAdvanced(v => !v)}
                className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-slate-300 text-sm font-medium py-2 mb-2 transition-colors"
                aria-label={showCreateAdvanced ? t('lobby.hideOptions') : t('lobby.seeMore')}
              >
                <Settings2 className="w-4 h-4" />
                <span>{showCreateAdvanced ? t('lobby.hideOptions') : t('lobby.seeMore')}</span>
                {showCreateAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showCreateAdvanced && (
                <div className="mb-6 p-4 bg-slate-900/50 rounded-xl border border-slate-600 space-y-4">
                  <div>
                    <label className="text-slate-300 text-sm font-medium block mb-2">{t('lobby.smallBlind')}</label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={createSmallBlind}
                      onChange={(e) => setCreateSmallBlind(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      aria-label={t('lobby.smallBlind')}
                    />
                  </div>
                  <div>
                    <label className="text-slate-300 text-sm font-medium block mb-2">{t('lobby.minRaise')}</label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={createBigBlind}
                      onChange={(e) => setCreateBigBlind(Math.max(1, Math.min(10000, Number(e.target.value) || 2)))}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      aria-label={t('lobby.minRaise')}
                    />
                    <p className="text-slate-500 text-xs mt-1">{t('lobby.minRaiseHint')}</p>
                  </div>
                  <div>
                    <label className="text-slate-300 text-sm font-medium block mb-2">{t('lobby.minBalance')}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={1000000}
                        step={100}
                        value={createMinBalance}
                        onChange={(e) => {
                          const raw = e.target.value === "" ? 0 : Number(e.target.value);
                          const val = Number.isNaN(raw) ? 0 : Math.min(1000000, Math.max(0, raw));
                          setCreateMinBalance(val);
                        }}
                        className={`flex-1 bg-slate-700 border rounded-lg px-4 py-2 text-white text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                          isMinBalanceInvalid ? "border-red-500" : "border-slate-600"
                        }`}
                        aria-label={t('lobby.minBalance')}
                      />
                      {isMinBalanceInvalid && (
                        <div className="relative flex items-center gap-1">
                          <XCircle className="w-6 h-6 text-red-500 shrink-0" aria-hidden />
                          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-1 z-10 px-3 py-2 bg-slate-800 border border-red-500 rounded-lg shadow-xl text-red-400 text-sm font-medium whitespace-nowrap">
                            {t('lobby.minAmount100')}
                          </div>
                        </div>
                      )}
                    </div>
                    <p className="text-slate-500 text-xs mt-1">{t('lobby.minBalanceHint')}</p>
                  </div>
                </div>
              )}

              {/* Validate */}
              <button
                type="button"
                onClick={handleCreateServer}
                disabled={creating || isMinBalanceInvalid}
                className={cn(
                  lobbyGameClassNames.cta,
                  "text-base disabled:cursor-not-allowed disabled:opacity-50"
                )}
                aria-label={t('lobby.validateCreate')}
              >
                {creating && <Loader2 className="w-5 h-5 animate-spin" />}
                {t('lobby.validateCreate')}
              </button>
            </div>
          </div>
        )}

        {/* MAIN GRID - IMPROVED GAP */}
        <div className="grid grid-cols-1 items-start md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
          {/* Colonne jeux : onglets au-dessus du contenu uniquement (pas au-dessus défis / amis) */}
          <div className="md:col-span-2 lg:col-span-2 space-y-6">
            <nav
              className={lobbyGameClassNames.tabNav}
              role="tablist"
              aria-label="Game sections"
            >
              <button
                type="button"
                role="tab"
                aria-selected={lobbyMainTab === "poker"}
                onClick={() => setMainTab("poker")}
                className={cn(
                  lobbyGameClassNames.tabButton,
                  lobbyMainTab === "poker" && lobbyGameClassNames.tabButtonActive
                )}
              >
                <Spade
                  className={cn(
                    "h-5 w-5 shrink-0 md:h-6 md:w-6",
                    lobbyMainTab === "poker" ? "text-amber-800 dark:text-amber-200" : "text-zinc-500"
                  )}
                  strokeWidth={2.2}
                  aria-hidden
                />
                <span className={lobbyGameClassNames.tabLabel}>Poker</span>
              </button>
              <div className={lobbyGameClassNames.tabSeparator} aria-hidden />
              <button
                type="button"
                role="tab"
                aria-selected={lobbyMainTab === "minigames"}
                onClick={() => setMainTab("minigames")}
                className={cn(
                  lobbyGameClassNames.tabButton,
                  lobbyMainTab === "minigames" && lobbyGameClassNames.tabButtonActive
                )}
              >
                <Sparkles
                  className={cn(
                    "h-5 w-5 shrink-0 md:h-6 md:w-6",
                    lobbyMainTab === "minigames" ? "text-amber-800 dark:text-amber-200" : "text-zinc-500"
                  )}
                  strokeWidth={2.2}
                  aria-hidden
                />
                <span className={lobbyGameClassNames.tabLabel}>Mini-games</span>
              </button>
              <div className={lobbyGameClassNames.tabSeparator} aria-hidden />
              <button
                type="button"
                role="tab"
                aria-selected={lobbyMainTab === "blackjack"}
                onClick={() => setMainTab("blackjack")}
                className={cn(
                  lobbyGameClassNames.tabButton,
                  lobbyMainTab === "blackjack" && lobbyGameClassNames.tabButtonActive
                )}
              >
                <Club
                  className={cn(
                    "h-5 w-5 shrink-0 md:h-6 md:w-6",
                    lobbyMainTab === "blackjack" ? "text-amber-800 dark:text-amber-200" : "text-zinc-500"
                  )}
                  strokeWidth={2.2}
                  aria-hidden
                />
                <span className={lobbyGameClassNames.tabLabel}>Blackjack</span>
              </button>
            </nav>

          {lobbyMainTab === "poker" && (
            <div className="space-y-6">
              {/* Section Jouer contre Bot */}
              <div ref={tourRefBot} className={lobbyGameClassNames.gameBlock}>
                <h2 className={lobbyGameClassNames.gameBlockTitle}>
                  <Bot className={lobbyGameClassNames.gameBlockIcon} />
                  {t('lobby.playBot')}
                </h2>

                <button
                  onClick={handlePlayBot}
                  className={lobbyGameClassNames.cta}
                  aria-label={t('lobby.configureAndPlay')}
                >
                  {t('lobby.configureAndPlay')}
                </button>
              </div>

              {/* Section Serveur Multi-joueurs */}
              <div ref={tourRefMultiplayer} className={lobbyGameClassNames.gameBlock}>
                <h2 className={lobbyGameClassNames.gameBlockTitle}>
                  <Server className={lobbyGameClassNames.gameBlockIcon} />
                  {t('lobby.multiplayerServers')}
                </h2>

                <div className="space-y-3">
                  <button
                    onClick={openCreateModal}
                    disabled={!userId || creating}
                    className={cn(
                      lobbyGameClassNames.ctaSecondary,
                      "flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                    )}
                    aria-label={t('lobby.createNewServer')}
                  >
                    {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                    {creating ? t('lobby.creating') : t('lobby.createNewServer')}
                  </button>

                  {/* Salles d'attente */}
                  <div ref={tourRefWaiting} className={cn(lobbyGameClassNames.subPanel, "mb-4")}>
                    <p className={lobbyGameClassNames.subPanelTitle}>{t('lobby.waitingRooms')}</p>
                    {roomsLoading && roomsMemo.length === 0 ? (
                      <p className="text-gray-500 text-center py-2 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> {t('common.loading')}
                      </p>
                    ) : roomsError ? (
                      <p className="text-red-400 text-center py-2 text-sm">{roomsError}</p>
                    ) : roomsMemo.length === 0 ? (
                      <p className="text-gray-500 text-center py-2">{t('lobby.noServersAvailable')}</p>
                    ) : (
                      <ul className="space-y-2">
                        {roomsMemo.map((room) => {
                          const isHost = userId && room.hostId === userId;
                          const isFull = room.playerCount >= room.maxPlayers;
                          const isPrivate = room.visibility === 'PRIVATE';
                          return (
                          <li
                            key={room.id}
                            className={lobbyGameClassNames.roomRow}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-white font-medium truncate">{room.name}</p>
                                {isPrivate ? (
                                  <span className={cn(lobbyGameClassNames.badgeNeutral, "shrink-0")}>
                                    <Lock className="w-2.5 h-2.5" />
                                    {t('lobby.private')}
                                  </span>
                                ) : (
                                  <span className={cn(lobbyGameClassNames.badgeNeutral, "shrink-0")}>
                                    <Globe className="w-2.5 h-2.5" />
                                    {t('lobby.public')}
                                  </span>
                                )}
                                {room.turbo ? (
                                  <span className={cn(lobbyGameClassNames.badgeAccent, "shrink-0")}>
                                    <Zap className="h-2.5 w-2.5" />
                                    {t("lobby.turboBadge")}
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-gray-400 text-xs">
                                {t('lobby.playersCount', { count: room.playerCount, max: room.maxPlayers })}
                              </p>
                            </div>
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                              {isHost && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRoom(room.id)}
                                  className={lobbyGameClassNames.btnDanger}
                                  aria-label={t('lobby.deleteServer')}
                                >
                                  <Trash2 className="w-3 h-3" />
                                  {t('lobby.deleteServer')}
                                </button>
                              )}
                              {isFull ? (
                                <span className={lobbyGameClassNames.pillDisabled}>
                                  {t('lobby.roomFull')}
                                </span>
                              ) : isPrivate && !isHost ? (
                                <button
                                  onClick={() => handleRequestJoin(room.id)}
                                  disabled={requestingRoom === room.id}
                                  className={cn(
                                    lobbyGameClassNames.btnJoinAlt,
                                    "flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60"
                                  )}
                                  aria-label={t('lobby.requestJoin')}
                                >
                                  {requestingRoom === room.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
                                  {t('lobby.requestJoin')}
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleJoinRoom(room.id)}
                                  className={lobbyGameClassNames.btnJoin}
                                  aria-label={t('lobby.join')}
                                >
                                  {t('lobby.join')}
                                </button>
                              )}
                            </div>
                          </li>
                        )})}
                      </ul>
                    )}
                  </div>

                  {/* Parties en cours */}
                  <div ref={tourRefGames} className={lobbyGameClassNames.subPanel}>
                    <p className={lobbyGameClassNames.subPanelTitle}>{t('lobby.gamesInProgress')}</p>
                    {gamesLoading && gamesMemo.length === 0 ? (
                      <p className="text-gray-500 text-center py-2 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> {t('common.loading')}
                      </p>
                    ) : gamesMemo.length === 0 ? (
                      <p className="text-gray-500 text-center py-2">{t('lobby.noServersAvailable')}</p>
                    ) : (
                      <ul className="space-y-2">
                        {gamesMemo.map((g) => (
                          <li
                            key={g.gameId}
                            className={lobbyGameClassNames.roomRow}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-white font-medium truncate">{g.roomName}</p>
                              <p className="text-gray-400 text-xs">
                                {t('lobby.playersCount', { count: g.playerCount, max: g.maxPlayers })} · {g.phase}
                              </p>
                            </div>
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                              {g.canJoin && (
                                <button
                                  onClick={() => handleJoinGame(g.gameId)}
                                  className={lobbyGameClassNames.btnJoin}
                                  aria-label={t('lobby.join')}
                                >
                                  {t('lobby.join')}
                                </button>
                              )}
                              <button
                                onClick={() => handleSpectateGame(g.gameId)}
                                className={cn(lobbyGameClassNames.btnSpectate, "flex items-center gap-1.5")}
                                aria-label={t('lobby.spectate')}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                {t('lobby.spectate')}
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Arène des tournois */}
              <TournamentWidget />
            </div>
          )}

          {/* Onglet Mini-jeux - CONDITIONAL RENDER */}
          {lobbyMainTab === "minigames" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-6">
              <div className={lobbyGameClassNames.minigameCard}>
                <h2 className={lobbyGameClassNames.gameBlockTitle}>
                  <Disc className={lobbyGameClassNames.gameBlockIcon} strokeWidth={2.2} aria-hidden />
                  {t("minigames.rouletteTitle")}
                </h2>
                <p className={lobbyGameClassNames.gameBlockBody}>{t("minigames.rouletteBlurb")}</p>
                <button
                  type="button"
                  onClick={() => navigate("/minigames?game=roulette")}
                  className={lobbyGameClassNames.cta}
                  aria-label={t("minigames.play")}
                >
                  {t("minigames.play")}
                </button>
              </div>
              <div className={lobbyGameClassNames.minigameCard}>
                <h2 className={lobbyGameClassNames.gameBlockTitle}>
                  <SquareStack className={lobbyGameClassNames.gameBlockIcon} strokeWidth={2.2} aria-hidden />
                  {t("minigames.slotTitle")}
                </h2>
                <p className={lobbyGameClassNames.gameBlockBody}>{t("minigames.slotBlurb")}</p>
                <button
                  type="button"
                  onClick={() => navigate("/minigames?game=slots")}
                  className={lobbyGameClassNames.cta}
                  aria-label={t("minigames.play")}
                >
                  {t("minigames.play")}
                </button>
              </div>
            </div>
          )}

          {/* Onglet Blackjack - CONDITIONAL RENDER */}
          {lobbyMainTab === "blackjack" && (
            <div className="space-y-6">
              <div className={lobbyGameClassNames.gameBlock}>
                <h2 className={lobbyGameClassNames.gameBlockTitle}>
                  <Club className={lobbyGameClassNames.gameBlockIcon} aria-hidden />
                  {t("lobby.blackjackTitle")}
                </h2>
                <p className="mb-4 max-w-xl text-sm leading-relaxed text-zinc-400">{t("lobby.blackjackIntro")}</p>
                <button
                  type="button"
                  onClick={() => navigate("/blackjack")}
                  className={lobbyGameClassNames.cta}
                  aria-label={t("lobby.blackjackPlay")}
                >
                  {t("lobby.blackjackPlay")}
                </button>
                <p className="mt-3 text-center text-xs leading-relaxed text-zinc-500">{t("lobby.blackjackSoloHint")}</p>
              </div>
              <LobbyBlackjackMultiSection active={lobbyMainTab === "blackjack"} />
            </div>
          )}

          </div>

          {/* Colonne de droite - Friends (toujours visible mais conditionnel render içinde değil çünkü her tab'da gösteriliyor) */}
          <div
            ref={tourRefFriends}
            className="md:col-span-2 lg:col-span-1 space-y-6 self-start -mt-3 md:-mt-4 lg:-mt-6"
          >
            <DailyChallenges />
            <FriendsList />
          </div>

        </div>

      </div>

      {/* Tutoriel interactif — bouton fixe bas-gauche */}
      <button
        type="button"
        onClick={() => {
          if (lobbyTourOpen) handleLobbyTourClose();
          else {
            setMainTab("poker");
            setLobbyTourStep(0);
            setLobbyTourOpen(true);
          }
        }}
        className="fixed bottom-5 left-5 z-[260] flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-600/60 bg-zinc-950/95 text-sm font-semibold text-zinc-200 shadow-sm backdrop-blur-sm transition hover:border-amber-800/50 hover:bg-zinc-900 hover:text-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        aria-label={t('lobby.help.openAria')}
        title={t('lobby.help.openAria')}
      >
        <span aria-hidden className="select-none">?</span>
      </button>

      <LobbyInteractiveTour
        open={lobbyTourOpen}
        onClose={handleLobbyTourClose}
        step={lobbyTourStep}
        onStepChange={setLobbyTourStep}
        refs={lobbyTourRefs}
      />

    </div>
  );
}
