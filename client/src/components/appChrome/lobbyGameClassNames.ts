/**
 * Blocs lobby — palette unifiée « casino adulte » : rouge sombre / rouge clair (clair) et velours rouge (sombre) ; or réservé aux CTA / jetons.
 */
export const lobbyGameClassNames = {
  /** Barre d’onglets Poker | Mini-jeux | Blackjack */
  tabNav:
    "flex w-full overflow-x-auto scrollbar-hide gap-1 rounded-xl border border-rose-200/90 bg-rose-50/95 p-1 shadow-sm backdrop-blur-sm md:gap-1.5 md:p-1.5 dark:border-red-900/50 dark:bg-red-950/80",
  tabButton:
    "relative flex min-h-[3rem] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-3 py-2.5 text-center transition-colors duration-200 md:min-h-0 md:flex-row md:gap-2 md:py-2.5 text-rose-600/90 hover:bg-rose-100/90 hover:text-rose-900 dark:text-rose-400/80 dark:hover:bg-red-900/50 dark:hover:text-rose-200",
  tabButtonActive:
    "border border-amber-600/25 bg-rose-100/95 text-rose-950 shadow-sm ring-1 ring-red-200/50 dark:border-amber-700/35 dark:bg-red-950/90 dark:text-rose-100 dark:ring-amber-950/30",
  tabLabel: "text-xs font-medium tracking-wide md:text-sm",
  tabSeparator: "hidden w-px self-stretch bg-rose-200/90 dark:bg-red-800/50 md:block",

  /** Cartes de section */
  gameBlock:
    "rounded-xl border border-rose-200/90 bg-rose-50/90 p-5 shadow-sm ring-1 ring-rose-200/40 md:p-6 dark:border-red-900/45 dark:bg-red-950/50 dark:ring-red-950/30",
  gameBlockTitle: "mb-4 flex items-center gap-3 text-lg font-semibold text-rose-950 md:text-xl dark:text-rose-100",
  gameBlockIcon: "h-7 w-7 shrink-0 text-red-800/80 md:h-8 md:w-8 dark:text-amber-200/80",
  gameBlockBody: "mb-4 text-sm leading-relaxed text-rose-800/90 dark:text-rose-300/90",

  /** Boutons principaux — rubis + léger or au survol (lisible, adulte) */
  cta: "w-full rounded-lg border border-red-800/40 bg-gradient-to-b from-red-600/20 to-red-800/20 py-3 text-sm font-semibold text-red-950 transition hover:from-red-600/30 hover:border-red-700/50 md:py-3.5 dark:from-amber-950/20 dark:to-red-950/50 dark:border-amber-800/30 dark:text-amber-100/95 dark:hover:border-amber-600/40",
  ctaSecondary:
    "w-full rounded-lg border border-rose-300/80 bg-rose-100/90 py-3 text-sm font-semibold text-rose-900 transition hover:border-rose-400 hover:bg-rose-200/80 md:py-3.5 dark:border-red-800/50 dark:bg-red-950/40 dark:text-rose-200 dark:hover:border-red-600/50 dark:hover:bg-red-900/50",

  subPanel: "rounded-lg border border-rose-200/80 bg-rose-100/50 p-3 md:p-4 dark:border-red-900/40 dark:bg-red-950/30",
  subPanelTitle: "mb-2 text-sm font-medium text-rose-700/90 dark:text-rose-400/90",

  roomRow:
    "flex flex-col items-start justify-between gap-2 rounded-lg border border-rose-200/80 bg-rose-50/90 px-3 py-2.5 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-3 dark:border-red-900/40 dark:bg-red-950/25",

  badgeNeutral:
    "inline-flex shrink-0 items-center gap-1 rounded border border-rose-200/80 bg-rose-100/90 px-1.5 py-0.5 text-[10px] font-medium text-rose-800 dark:border-red-800/50 dark:bg-red-900/50 dark:text-rose-300",
  badgeAccent:
    "inline-flex shrink-0 items-center gap-1 rounded border border-amber-600/40 bg-amber-100/70 px-1.5 py-0.5 text-[10px] font-medium text-amber-900/90 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-200/90",

  btnJoin:
    "shrink-0 rounded-md border border-amber-700/40 bg-amber-100/80 px-3 py-1.5 text-sm font-medium text-amber-950/95 transition hover:bg-amber-200/80 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100/95 dark:hover:bg-amber-900/40",
  btnJoinAlt:
    "shrink-0 rounded-md border border-rose-300/90 bg-rose-200/70 px-3 py-1.5 text-sm font-medium text-rose-900 transition hover:bg-rose-300/80 dark:border-red-800/60 dark:bg-red-900/50 dark:text-rose-200 dark:hover:bg-red-800/60",
  btnSpectate:
    "shrink-0 rounded-md border border-rose-200/80 bg-rose-100/80 px-3 py-1.5 text-sm font-medium text-rose-800 transition hover:border-rose-300 hover:bg-rose-200/80 dark:border-red-800/50 dark:bg-red-950/40 dark:text-rose-300 dark:hover:border-red-600 dark:hover:bg-red-900/40",
  btnDanger:
    "flex items-center gap-1 rounded-md border border-red-300/80 bg-red-100/60 px-2 py-1 text-xs font-medium text-red-900 transition hover:bg-red-200/80 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-200/90 dark:hover:bg-red-900/50",
  pillDisabled: "cursor-not-allowed rounded-md bg-rose-200/80 px-3 py-1.5 text-xs font-medium text-rose-500 dark:bg-red-950/50 dark:text-rose-600",

  minigameCard:
    "rounded-xl border border-rose-200/90 bg-rose-50/95 p-5 ring-1 ring-rose-200/40 md:p-6 dark:border-red-900/50 dark:bg-red-950/55 dark:ring-red-950/20",

  sectionKicker:
    "mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-amber-800/90 dark:text-amber-200/70",
  widgetIconWrap:
    "rounded-lg border border-amber-600/30 bg-amber-100/50 p-2.5 dark:border-amber-800/40 dark:bg-amber-950/30",
  friendRow:
    "flex items-center justify-between rounded-lg border border-rose-200/80 bg-rose-100/60 px-3 py-2.5 dark:border-red-900/35 dark:bg-red-950/25",
  challengeItem: "rounded-lg border p-3 transition",
  challengeItemPending: "border-rose-200/80 bg-rose-50/90 dark:border-red-800/50 dark:bg-red-950/35",
  challengeItemDone: "border-amber-500/30 bg-amber-50/80 dark:border-amber-800/30 dark:bg-amber-950/15",
  progressTrack: "h-1.5 w-full overflow-hidden rounded-full bg-rose-200/90 dark:bg-red-900/60",
  progressFill: "h-full bg-amber-600/80 transition-all dark:bg-amber-600/70",
  progressFillComplete: "h-full bg-rose-500/60 transition-all dark:bg-rose-500/50",
} as const;
