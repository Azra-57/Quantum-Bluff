/**
 * Blocs lobby — surfaces neutres (zinc) ; or / ambre = CTA & accents (lisible, cliquable).
 * Les fonds d’onglet (violet / vert / rouge) viennent du conteneur Lobby.
 */
const press =
  "cursor-pointer select-none transition-all duration-150 ease-out active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-50 dark:focus-visible:ring-offset-zinc-950";
const lift = "shadow-md shadow-zinc-900/10 hover:shadow-lg hover:shadow-zinc-900/16 hover:-translate-y-px dark:shadow-black/30 dark:hover:shadow-black/45";

export const lobbyGameClassNames = {
  tabNav:
    "flex w-full overflow-x-auto scrollbar-hide gap-1 rounded-xl border border-zinc-200/90 bg-white/90 p-1 shadow-sm backdrop-blur-sm md:gap-1.5 md:p-1.5 dark:border-zinc-700/60 dark:bg-zinc-950/90",
  tabButton: `${press} relative flex min-h-[3rem] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-3 py-2.5 text-center transition-colors duration-200 md:min-h-0 md:flex-row md:gap-2 md:py-2.5 text-zinc-500 hover:bg-zinc-100/95 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-200`,
  tabButtonActive: `${press} border border-amber-500/30 bg-amber-50/95 text-amber-950 shadow-md shadow-amber-900/10 ring-1 ring-amber-200/60 dark:border-amber-600/30 dark:bg-zinc-900/95 dark:text-amber-100 dark:ring-amber-900/30`,
  tabLabel: "text-xs font-medium tracking-wide md:text-sm",
  tabSeparator: "hidden w-px self-stretch bg-zinc-200/90 dark:bg-zinc-700/50 md:block",

  gameBlock:
    "rounded-xl border border-zinc-200/90 bg-zinc-50/90 p-5 shadow-sm ring-1 ring-zinc-200/50 md:p-6 dark:border-zinc-700/50 dark:bg-zinc-900/50 dark:ring-black/20",
  gameBlockTitle: "mb-4 flex items-center gap-3 text-lg font-semibold text-zinc-900 md:text-xl dark:text-zinc-100",
  gameBlockIcon: "h-7 w-7 shrink-0 text-amber-700/90 md:h-8 md:w-8 dark:text-amber-300/80",
  gameBlockBody: "mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400",

  /** CTA principal : or + relief (clairement cliquable) */
  cta: `${press} ${lift} w-full rounded-lg border border-amber-600/50 bg-gradient-to-b from-amber-400 to-amber-600 py-3 text-sm font-semibold text-amber-950 shadow-amber-900/20 hover:from-amber-400/95 hover:to-amber-600/95 dark:border-amber-500/40 dark:from-amber-600/90 dark:to-amber-800 dark:text-amber-50 md:py-3.5`,
  ctaSecondary: `${press} ${lift} w-full rounded-lg border border-zinc-300/90 bg-zinc-100/95 py-3 text-sm font-semibold text-zinc-800 hover:border-zinc-400 hover:bg-white dark:border-zinc-600/70 dark:bg-zinc-800/80 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 md:py-3.5`,

  subPanel: "rounded-lg border border-zinc-200/80 bg-zinc-100/40 p-3 md:p-4 dark:border-zinc-800/60 dark:bg-zinc-900/30",
  subPanelTitle: "mb-2 text-sm font-medium text-zinc-500 dark:text-zinc-400",

  roomRow:
    "flex flex-col items-start justify-between gap-2 rounded-lg border border-zinc-200/80 bg-white/60 px-3 py-2.5 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-3 dark:border-zinc-700/50 dark:bg-zinc-900/30",

  badgeNeutral:
    "inline-flex shrink-0 items-center gap-1 rounded border border-zinc-300/80 bg-zinc-100/90 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:border-zinc-600/50 dark:bg-zinc-800/70 dark:text-zinc-300",
  badgeAccent:
    "inline-flex shrink-0 items-center gap-1 rounded border border-amber-500/40 bg-amber-100/80 px-1.5 py-0.5 text-[10px] font-medium text-amber-900/90 dark:border-amber-700/50 dark:bg-amber-950/50 dark:text-amber-200/90",

  btnJoin: `${press} ${lift} shrink-0 rounded-md border border-amber-600/50 bg-amber-100/90 px-3 py-1.5 text-sm font-medium text-amber-950 dark:border-amber-600/50 dark:bg-amber-950/30 dark:text-amber-100 dark:hover:brightness-110`,
  btnJoinAlt: `${press} shrink-0 rounded-md border border-zinc-300/90 bg-zinc-200/80 px-3 py-1.5 text-sm font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-800/90 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:bg-zinc-700`,
  btnSpectate: `${press} shrink-0 rounded-md border border-zinc-300/80 bg-zinc-100/90 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:border-zinc-400 hover:bg-zinc-200/90 dark:border-zinc-600/60 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800/80`,
  btnDanger: `${press} flex items-center gap-1 rounded-md border border-red-300/80 bg-red-50/90 px-2 py-1 text-xs font-medium text-red-800 transition hover:border-red-400/80 hover:bg-red-100/90 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-200/90 dark:hover:bg-red-900/50`,
  pillDisabled: "cursor-not-allowed rounded-md bg-zinc-200/80 px-3 py-1.5 text-xs font-medium text-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-500",

  minigameCard:
    "rounded-xl border border-zinc-200/90 bg-zinc-50/95 p-5 ring-1 ring-zinc-200/50 md:p-6 dark:border-zinc-700/50 dark:bg-zinc-900/50 dark:ring-black/20",

  sectionKicker:
    "mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-amber-800/90 dark:text-amber-200/70",
  widgetIconWrap:
    "rounded-lg border border-amber-500/30 bg-amber-100/50 p-2.5 dark:border-amber-800/40 dark:bg-amber-950/30",
  friendRow:
    "flex items-center justify-between rounded-lg border border-zinc-200/80 bg-zinc-100/50 px-3 py-2.5 dark:border-zinc-700/40 dark:bg-zinc-900/30",
  challengeItem: "rounded-lg border p-3 transition",
  challengeItemPending: "border-zinc-200/80 bg-zinc-50/90 dark:border-zinc-600/50 dark:bg-zinc-900/40",
  challengeItemDone: "border-amber-500/30 bg-amber-50/80 dark:border-amber-800/30 dark:bg-amber-950/15",
  progressTrack: "h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/90 dark:bg-zinc-800/90",
  progressFill: "h-full bg-amber-600/90 transition-all dark:bg-amber-500/80",
  progressFillComplete: "h-full bg-zinc-500/80 transition-all dark:bg-zinc-500/70",
} as const;
