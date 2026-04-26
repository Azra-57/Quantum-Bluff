/**
 * Chrome : neutre zinc ; ambre = solde / jetons. boutons = relief + survol (clic évident).
 */
const navLook =
  "cursor-pointer select-none border border-zinc-300/90 bg-white/95 text-xs font-medium text-zinc-800 transition-all duration-150 active:scale-[0.98] shadow-md shadow-zinc-900/8 hover:shadow-lg hover:shadow-zinc-900/15 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-50 dark:border-zinc-600/50 dark:bg-zinc-900/85 dark:text-zinc-200 dark:shadow-black/30 dark:hover:border-zinc-500 dark:hover:bg-zinc-800/90 dark:hover:shadow-black/50 dark:focus-visible:ring-offset-zinc-950";

const navChassis =
  "h-9 shrink-0 items-center gap-1.5 rounded-md px-2 sm:gap-2 sm:px-2.5 md:h-10";

export const topBarClassNames = {
  fixedCorner: "fixed end-4 top-4 z-[250] flex items-center gap-2",

  balanceRow:
    "flex h-9 shrink-0 items-stretch overflow-hidden rounded-md border border-amber-500/40 bg-zinc-50/95 shadow-sm ring-1 ring-amber-200/50 md:h-10 dark:border-amber-600/30 dark:bg-zinc-950/90 dark:ring-amber-950/20",
  balanceCell:
    "flex cursor-default items-center gap-1.5 border-r border-amber-500/30 bg-gradient-to-b from-amber-100/90 to-zinc-100/95 px-2.5 text-left select-none sm:gap-2 sm:px-3 dark:border-amber-800/25 dark:from-amber-950/40 dark:to-zinc-950/90",
  balanceAmount: "whitespace-nowrap text-sm font-medium tabular-nums text-amber-900/95 dark:text-amber-100/90",
  balanceAddButton:
    "inline-flex cursor-pointer select-none items-center justify-center bg-amber-500/50 px-2.5 text-amber-950 shadow-sm transition active:scale-[0.98] hover:bg-amber-500/80 hover:shadow-md sm:px-3 dark:bg-amber-800/50 dark:text-amber-50 dark:hover:bg-amber-600/80",

  navButton: `inline-flex ${navChassis} ${navLook}`,
  navButtonLeaderboard: `hidden sm:inline-flex ${navChassis} ${navLook}`,
  navButtonDanger:
    "inline-flex h-9 shrink-0 cursor-pointer select-none items-center gap-1.5 rounded-md border border-red-300/80 bg-red-100/80 px-2 text-xs font-medium text-red-900 shadow-sm transition active:scale-[0.98] hover:border-red-400 hover:bg-red-200/80 hover:shadow-md sm:gap-2 sm:px-2.5 md:h-10 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-200/90 dark:hover:border-red-600 dark:hover:bg-red-900/50 dark:hover:shadow-md",

  iconButton:
    "flex h-10 w-10 shrink-0 cursor-pointer select-none items-center justify-center rounded-md border border-zinc-300/80 bg-white/95 text-zinc-800 shadow-md transition active:scale-[0.98] hover:border-amber-400/60 hover:bg-amber-50/80 hover:shadow-lg dark:border-zinc-600/60 dark:bg-zinc-950/90 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:bg-zinc-900/80 dark:hover:shadow-md",

  hamburgerPanel:
    "absolute end-0 top-full z-[260] mt-2 max-h-[min(70vh,28rem)] w-max max-w-[min(calc(100vw-2rem),28rem)] overflow-y-auto rounded-lg border border-zinc-200/90 bg-zinc-50/98 px-4 py-4 shadow-2xl ring-1 ring-zinc-200/60 dark:border-zinc-700/80 dark:bg-zinc-950/98 dark:ring-zinc-800/40",
  hamburgerPanelInner:
    "flex max-w-[min(100vw-6rem,28rem)] flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4",

  breadcrumbRow: "fixed top-4 left-4 z-50 flex items-center gap-2 sm:left-6 sm:gap-2.5 md:left-8",
  breadcrumbLogo: "h-9 w-9 shrink-0 drop-shadow-md sm:h-10 sm:w-10",
  breadcrumbHome:
    "flex cursor-pointer select-none items-center gap-1.5 rounded-md border border-zinc-300/80 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-sm transition active:scale-[0.99] hover:border-amber-400/50 hover:bg-amber-50/60 hover:shadow-md backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-2 sm:text-sm dark:border-zinc-600/50 dark:bg-zinc-950/90 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:bg-zinc-900/80",
  breadcrumbPage:
    "rounded-md border border-zinc-200/90 bg-zinc-100/80 px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500 shadow-sm sm:px-3 sm:py-2 sm:text-xs dark:border-zinc-700/60 dark:bg-zinc-950/90 dark:text-zinc-400",
  breadcrumbChevron: "h-3.5 w-3.5 shrink-0 text-zinc-400 sm:h-4 sm:w-4 dark:text-zinc-600",

  inGameChipsRow:
    "flex shrink items-center gap-2 rounded-md border border-amber-200/80 bg-zinc-50/95 py-1 pl-2.5 pr-1 shadow-sm backdrop-blur-md dark:border-amber-800/40 dark:bg-zinc-950/85 md:gap-2.5 md:pl-3",
  inGameChipsRowMobile: "me-[13.5rem]",
  inGameChipsText: "flex items-center gap-1.5 text-sm font-medium tabular-nums text-amber-900/95 md:text-base dark:text-amber-100/90",
  inGameChipsAdd:
    "inline-flex h-7 w-7 cursor-pointer select-none items-center justify-center rounded-md border border-amber-600/50 bg-amber-500/60 text-amber-950 shadow-sm transition active:scale-[0.95] hover:bg-amber-500/85 hover:shadow-md md:h-8 md:w-8 dark:border-amber-700/40 dark:bg-amber-800/60 dark:text-amber-50 dark:hover:bg-amber-700/75",

  gameHeaderBase: "absolute z-50 flex items-center justify-between",
  gameHeaderMobile: "top-2 left-2 right-2",
  gameHeaderDesktop: "top-4 left-6 right-6 md:left-8 md:right-8",
  gameHeaderLeftCluster: "flex items-center",
  gameHeaderRightCluster: "flex items-center",
  gameHeaderLogoMobile: "h-8 w-8 shrink-0 drop-shadow-md",
  gameHeaderLogoDesktop: "h-10 w-10 md:h-11 md:w-11 shrink-0 drop-shadow-md",
  gameHeaderPhaseBadge:
    "rounded-md border border-amber-500/30 bg-amber-100/80 px-2.5 py-1 shadow-sm backdrop-blur-sm md:px-3 md:py-1.5 dark:border-amber-600/25 dark:bg-amber-950/40",
  gameHeaderPhaseText: "text-[11px] font-medium uppercase tracking-[0.12em] text-amber-900/90 md:text-xs dark:text-amber-200/85",
  gameHeaderSeparator: "h-8 w-px bg-zinc-300/80 md:h-9 dark:bg-zinc-700/80",
  gameHeaderAvatar:
    "flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-zinc-300/80 bg-zinc-200/80 shadow-sm md:h-11 md:w-11 dark:border-zinc-600/70 dark:bg-zinc-900",
  gameHeaderName: "truncate text-sm font-semibold leading-tight text-zinc-900 md:text-base dark:text-zinc-100",
  gameHeaderIdLine: "text-[10px] font-medium tabular-nums text-zinc-500 md:text-xs dark:text-zinc-500",
  gameHeaderIconButton: "cursor-pointer select-none rounded-md p-1.5 text-zinc-500 transition active:scale-95 hover:bg-zinc-200/90 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100",
  gameHeaderIconButtonSubtle: "cursor-pointer select-none rounded-md p-1.5 text-zinc-500 transition active:scale-95 hover:bg-zinc-200/90 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-200",
} as const;
