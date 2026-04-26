import { Eye, Bell, X, Palette, Volume2, ChevronDown, Sparkles, Music2, Waves, Star, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { useAccessibility } from "../contexts/AccessibilityContext";
import { useAudio } from "../contexts/MusicContext";
import {
  type TableThemeId,
  TABLE_FELT_GRADIENTS,
  useTableTheme,
} from "../contexts/TableThemeContext";
import type { SettingsTab } from "../contexts/AccessibilityMenuOpenContext";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface SettingsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: SettingsTab;
  onRateGame?: () => void;
}

const THEME_IDS: TableThemeId[] = [
  "default",
  "vegasRed",
  "vegasPurple",
  "darkBlue",
];

export function SettingsMenu({
  isOpen,
  onClose,
  initialTab = "aesthetic",
  onRateGame,
}: SettingsMenuProps) {
  const { t } = useTranslation();
  const {
    highContrast,
    toggleHighContrast,
    visualAlerts,
    toggleVisualAlerts,
    colorblindMode,
    toggleColorblindMode,
    colorblindType,
    setColorblindType,
  } = useAccessibility();
  const { tableTheme, setTableTheme } = useTableTheme();
  const {
    bgmEnabled,
    bgmVolume,
    sfxEnabled,
    sfxVolume,
    toggleBgm,
    toggleSfx,
    setBgmVolume,
    setSfxVolume,
    playSfx,
  } = useAudio();
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const { setTheme, resolvedTheme, theme: uiTheme } = useTheme();
  const [themeReady, setThemeReady] = useState(false);
  useEffect(() => {
    setThemeReady(true);
  }, []);
  const activeUiTheme = themeReady ? (resolvedTheme ?? uiTheme ?? "dark") : "dark";

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      playSfx("modalOpen");
    }
  }, [isOpen, initialTab, playSfx]);

  if (!isOpen) return null;

  const selectTab = (nextTab: SettingsTab) => {
    setTab(nextTab);
    playSfx("uiSelect");
  };

  const close = () => {
    playSfx("modalClose");
    onClose();
  };

  const renderTabButton = (id: SettingsTab, label: string) => (
    <button
      type="button"
      onClick={() => selectTab(id)}
      className={`px-4 py-2.5 rounded-t-lg text-sm font-semibold transition ${
        tab === id
          ? "border border-b-0 border-zinc-300 bg-zinc-200/90 text-zinc-900 dark:border-zinc-600/50 dark:bg-zinc-800/70 dark:text-zinc-100"
          : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl border border-zinc-200/90 bg-gradient-to-br from-zinc-100 to-zinc-200/90 text-zinc-900 shadow-2xl dark:border-zinc-700/50 dark:from-zinc-950 dark:to-zinc-900 dark:text-zinc-100">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200/90 bg-gradient-to-r from-zinc-100 to-zinc-200/85 p-6 dark:border-zinc-700/50 dark:from-zinc-950 dark:to-zinc-900">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 to-amber-400/80 shadow-lg ring-2 ring-amber-500/30 dark:from-zinc-800 dark:to-zinc-900 dark:ring-amber-500/30">
              <Sparkles className="h-6 w-6 text-amber-900 dark:text-amber-200" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                {t("settings.title")}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400/90">{t("settings.subtitle")}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={close}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-zinc-200/90 transition-all hover:bg-zinc-300/90 active:scale-95 dark:bg-zinc-800/80 dark:hover:bg-zinc-700/80"
              aria-label={t("settings.close")}
            >
              <X className="h-5 w-5 text-zinc-800 dark:text-zinc-200" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 border-b border-zinc-200/90 px-6 pt-4 dark:border-zinc-700/50">
          {renderTabButton("aesthetic", t("settings.tabAesthetic"))}
          {renderTabButton("audio", t("settings.tabAudio"))}
          {renderTabButton("accessibility", t("settings.tabAccessibility"))}
        </div>

        <div className="space-y-6 p-6">
          {tab === "aesthetic" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/95 p-4 dark:border-zinc-700/50 dark:bg-zinc-900/50">
                <p className="mb-3 text-sm font-medium text-zinc-900 dark:text-zinc-200">
                  {t("settings.themeLabel")}
                </p>
                <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400/90">
                  {t("settings.themeHint")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTheme("light");
                      playSfx("uiSelect");
                    }}
                    className={`inline-flex min-h-11 min-w-11 cursor-pointer select-none items-center justify-center gap-2 rounded-lg border-2 px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.99] ${
                      activeUiTheme === "light"
                        ? "border-amber-500 bg-amber-100/80 text-amber-950 shadow-md ring-2 ring-amber-400/40"
                        : "border-zinc-300 bg-white/80 text-zinc-900 shadow-zinc-900/5 hover:-translate-y-px hover:border-amber-500/50 hover:shadow-md dark:border-zinc-600/50 dark:bg-zinc-900/55 dark:text-zinc-200 dark:shadow-none dark:hover:shadow-md"
                    }`}
                    aria-pressed={activeUiTheme === "light"}
                  >
                    <Sun className="h-4 w-4 shrink-0" aria-hidden />
                    {t("settings.themeLight")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTheme("dark");
                      playSfx("uiSelect");
                    }}
                    className={`inline-flex min-h-11 min-w-11 cursor-pointer select-none items-center justify-center gap-2 rounded-lg border-2 px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.99] ${
                      activeUiTheme === "dark"
                        ? "border-amber-500/60 bg-amber-950/40 text-amber-100 shadow-md ring-2 ring-amber-500/30"
                        : "border-zinc-300 bg-white/80 text-zinc-900 shadow-zinc-900/5 hover:-translate-y-px hover:border-amber-500/50 hover:shadow-md dark:border-zinc-600/50 dark:bg-zinc-900/55 dark:text-zinc-200 dark:shadow-none dark:hover:shadow-md"
                    }`}
                    aria-pressed={activeUiTheme === "dark"}
                  >
                    <Moon className="h-4 w-4 shrink-0" aria-hidden />
                    {t("settings.themeDark")}
                  </button>
                </div>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400/90">{t("settings.tableThemeHint")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {THEME_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTableTheme(id);
                      playSfx("uiSelect");
                    }}
                    className={`flex cursor-pointer select-none flex-col gap-2 rounded-xl border-2 p-4 text-left shadow-sm transition active:scale-[0.99] ${
                      tableTheme === id
                        ? "border-amber-500 bg-amber-50/90 shadow-md ring-2 ring-amber-400/40 dark:border-amber-400 dark:bg-zinc-900/55 dark:ring-amber-500/30"
                        : "border-zinc-300 bg-zinc-50/80 shadow-zinc-900/5 hover:-translate-y-0.5 hover:border-amber-400/50 hover:shadow-md dark:border-zinc-600/50 dark:bg-zinc-900/40 dark:hover:border-zinc-500/50"
                    }`}
                  >
                    <div
                      className="h-14 w-full rounded-lg border border-black/20 shadow-inner"
                      style={{ background: TABLE_FELT_GRADIENTS[id] }}
                    />
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {t(`settings.tableTheme.${id}`)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "audio" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400/90">{t("settings.audioHint")}</p>

              <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/95 p-5 dark:border-zinc-700/50 dark:bg-zinc-900/55">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-600">
                      <Music2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{t("settings.musicTitle")}</h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400/90">{t("settings.musicHint")}</p>
                    </div>
                  </div>
                  <Switch
                    checked={bgmEnabled}
                    onCheckedChange={(checked) => {
                      toggleBgm(checked);
                      playSfx("uiClick");
                    }}
                    className="mt-1 data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-zinc-300 dark:data-[state=unchecked]:bg-zinc-600/60"
                    aria-label={t("settings.musicTitle")}
                  />
                </div>
                <div className="mt-5 flex items-center gap-4">
                  <Slider
                    value={[Math.round(bgmVolume * 100)]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([value]) => setBgmVolume(value / 100)}
                    onValueCommit={() => playSfx("uiSelect")}
                    className="[&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-zinc-200 [&_[data-slot=slider-range]]:bg-amber-500 [&_[data-slot=slider-thumb]]:border-amber-400 dark:[&_[data-slot=slider-track]]:bg-zinc-700/60 dark:[&_[data-slot=slider-range]]:bg-amber-400 dark:[&_[data-slot=slider-thumb]]:border-amber-300"
                    aria-label={t("settings.musicVolume")}
                  />
                  <span className="w-12 text-right text-sm tabular-nums text-amber-800 dark:text-amber-100">
                    {Math.round(bgmVolume * 100)}%
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/95 p-5 dark:border-zinc-700/50 dark:bg-zinc-900/55">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-700">
                      <Waves className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{t("settings.sfxTitle")}</h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400/90">{t("settings.sfxHint")}</p>
                    </div>
                  </div>
                  <Switch
                    checked={sfxEnabled}
                    onCheckedChange={(checked) => {
                      toggleSfx(checked);
                      if (checked) playSfx("success");
                    }}
                    className="mt-1 data-[state=checked]:bg-cyan-500 data-[state=unchecked]:bg-zinc-300 dark:data-[state=unchecked]:bg-zinc-600/60"
                    aria-label={t("settings.sfxTitle")}
                  />
                </div>
                <div className="mt-5 flex items-center gap-4">
                  <Slider
                    value={[Math.round(sfxVolume * 100)]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([value]) => setSfxVolume(value / 100)}
                    onValueCommit={() => playSfx("uiSelect")}
                    className="[&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-zinc-200 [&_[data-slot=slider-range]]:bg-cyan-500 [&_[data-slot=slider-thumb]]:border-cyan-400 dark:[&_[data-slot=slider-track]]:bg-zinc-700/60 dark:[&_[data-slot=slider-range]]:bg-cyan-400 dark:[&_[data-slot=slider-thumb]]:border-cyan-300"
                    aria-label={t("settings.sfxVolume")}
                  />
                  <span className="w-12 text-right text-sm tabular-nums text-cyan-800 dark:text-cyan-100">
                    {Math.round(sfxVolume * 100)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === "accessibility" && (
            <>
              <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/95 p-6 dark:border-zinc-700/50 dark:bg-zinc-900/55">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-600">
                      <Eye className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                        {t("accessibility.highContrastTitle")}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400/90">
                        {t("accessibility.highContrastHint")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleHighContrast}
                    className={`relative h-8 w-16 rounded-full transition-all ${
                      highContrast ? "bg-green-600" : "bg-zinc-300 dark:bg-zinc-600/60"
                    }`}
                    aria-pressed={highContrast}
                  >
                    <span
                      className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white transition-transform ${
                        highContrast ? "translate-x-8" : ""
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300/90">
                  {t("accessibility.highContrastBody")}
                </p>
              </div>

              <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/95 p-6 dark:border-zinc-700/50 dark:bg-zinc-900/55">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600">
                      <Bell className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                        {t("accessibility.visualAlertsTitle")}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400/90">
                        {t("accessibility.visualAlertsHint")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleVisualAlerts}
                    className={`relative h-8 w-16 rounded-full transition-all ${
                      visualAlerts ? "bg-green-600" : "bg-zinc-300 dark:bg-zinc-600/60"
                    }`}
                    aria-pressed={visualAlerts}
                  >
                    <span
                      className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white transition-transform ${
                        visualAlerts ? "translate-x-8" : ""
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300/90">
                  {t("accessibility.visualAlertsBody")}
                </p>
              </div>

              <div
                className={`rounded-xl border p-6 transition-all ${
                  colorblindMode
                    ? "border-zinc-300 bg-amber-50/50 dark:border-zinc-600/50 dark:bg-zinc-800/50"
                    : "border-zinc-200/90 bg-zinc-50/80 dark:border-zinc-700/50 dark:bg-zinc-900/50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600">
                      <Palette className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                        {t("accessibility.colorblindTitle")}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400/90">
                        {t("accessibility.colorblindHint")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleColorblindMode}
                    className={`relative h-8 w-16 rounded-full transition-all ${
                      colorblindMode ? "bg-green-600" : "bg-zinc-300 dark:bg-zinc-600/60"
                    }`}
                    aria-pressed={colorblindMode}
                  >
                    <span
                      className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white transition-transform ${
                        colorblindMode ? "translate-x-8" : ""
                      }`}
                    />
                  </button>
                </div>

                {colorblindMode && (
                  <div className="mt-6 animate-in fade-in slide-in-from-top-2 border-t border-zinc-200 pt-5 dark:border-zinc-700/50">
                    <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300/90">
                      {t("accessibility.colorblindSelectLabel")}
                    </label>
                    <div className="relative">
                      <select
                        value={colorblindType || "protanopia"}
                        onChange={(e) => setColorblindType?.(e.target.value)}
                        className="w-full cursor-pointer appearance-none rounded-lg border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-amber-600/50 dark:border-zinc-600/50 dark:bg-zinc-800/60 dark:text-zinc-100"
                      >
                        <option value="protanopia">
                          {t("accessibility.colorblindProtanopia")}
                        </option>
                        <option value="deuteranopia">
                          {t("accessibility.colorblindDeuteranopia")}
                        </option>
                        <option value="tritanopia">
                          {t("accessibility.colorblindTritanopia")}
                        </option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500 dark:text-zinc-400" />
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-green-600/25 bg-green-50/80 p-4 dark:border-green-600/30 dark:bg-green-600/10">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-600">
                    <Volume2 className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h4 className="mb-1 font-semibold text-green-800 dark:text-green-400">
                      {t("accessibility.savedInfoTitle")}
                    </h4>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300/90">
                      {t("accessibility.savedInfoBody")}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {onRateGame && (
          <div className="border-t border-zinc-200/90 px-6 py-4 dark:border-zinc-700/50">
            <button
              type="button"
              onClick={() => {
                playSfx("uiClick");
                onRateGame();
                close();
              }}
              className="flex w-full cursor-pointer select-none items-center justify-center gap-2 rounded-xl border border-amber-500/50 bg-amber-100/80 px-4 py-3 text-sm font-semibold text-amber-950 shadow-md shadow-amber-900/10 transition active:scale-[0.99] hover:bg-amber-200/80 hover:shadow-lg dark:border-amber-600/50 dark:bg-amber-950/40 dark:text-amber-100 dark:shadow-amber-950/20 dark:hover:bg-amber-900/50 dark:hover:shadow-md"
            >
              <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-300" aria-hidden />
              {t("settings.rateGameCta")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
