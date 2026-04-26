import React, { useEffect, useState } from "react";
import { CheckCircle, Target } from "lucide-react";
import { useUser } from "../hooks/useUser";
import { apiUrl } from "../utils/apiBase";
import { useTranslation } from "react-i18next";
import { lobbyGameClassNames } from "@/components";
import { cn } from "./ui/utils";

interface Challenge {
  code: string;
  i18nKey: string;
  progress: number;
  goal: number;
  completed: boolean;
  claimed: boolean;
  rewardTokens: number;
}

export function DailyChallenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const { t } = useTranslation();

  const { userId } = useUser();

  const fetchChallenges = async () => {
    if (!userId) {
      setChallenges([]);
      setErrorKey(null);
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setChallenges([]);
        setErrorKey("dailyChallenges.errors.auth");
        setLoading(false);
        return;
      }

      const res = await fetch(apiUrl("/api/daily-challenges/me"), {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        setChallenges([]);
        setErrorKey("dailyChallenges.errors.loadFailed");
        return;
      }

      setChallenges(data.challenges || []);
      setErrorKey(null);
    } catch (err) {
      console.error("DailyChallenges error:", err);
      setErrorKey("dailyChallenges.errors.network");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchChallenges();
  }, [userId]);

  const handleClaim = async (challengeCode: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setErrorKey("dailyChallenges.errors.auth");
        return;
      }

      const res = await fetch(apiUrl(`/api/daily-challenges/${challengeCode}/claim`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setErrorKey(null);
        await fetchChallenges();
      } else {
        console.error(data.error);
        setErrorKey("dailyChallenges.errors.claimFailed");
      }
    } catch (err) {
      console.error("Claim error:", err);
      setErrorKey("dailyChallenges.errors.claimNetwork");
    }
  };

  const heading = (
    <h2 className={lobbyGameClassNames.gameBlockTitle}>
      <Target className={lobbyGameClassNames.gameBlockIcon} aria-hidden />
      {t("dailyChallenges.title")}
    </h2>
  );

  if (loading) {
    return (
      <div className={lobbyGameClassNames.gameBlock}>
        {heading}
        <p className="text-sm text-zinc-500">{t("dailyChallenges.loading")}</p>
      </div>
    );
  }

  return (
    <div className={lobbyGameClassNames.gameBlock}>
      {heading}

      {challenges.length === 0 && (
        <p className="text-sm text-zinc-500">{t("dailyChallenges.empty")}</p>
      )}
      {errorKey && <p className="mt-2 text-xs text-rose-400/90">{t(errorKey)}</p>}

      <div className="space-y-3">
        {challenges.map((c) => {
          const percent = c.goal > 0 ? Math.min(100, (c.progress / c.goal) * 100) : 0;

          return (
            <div
              key={c.code}
              className={cn(
                lobbyGameClassNames.challengeItem,
                c.completed
                  ? lobbyGameClassNames.challengeItemDone
                  : lobbyGameClassNames.challengeItemPending
              )}
            >
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-zinc-100">
                  {c.completed && (
                    <CheckCircle className="h-4 w-4 shrink-0 text-amber-200/80" aria-hidden />
                  )}
                  {t(c.i18nKey)}
                </span>

                <span className="tabular-nums text-zinc-500">
                  {c.progress}/{c.goal}
                </span>
              </div>

              <div className={lobbyGameClassNames.progressTrack}>
                <div
                  className={c.completed ? lobbyGameClassNames.progressFillComplete : lobbyGameClassNames.progressFill}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-2 text-xs text-amber-200/70">
                {t("dailyChallenges.rewardWithChips", {
                  amount: c.rewardTokens,
                })}
              </div>

              {c.completed && !c.claimed && (
                <button
                  type="button"
                  className={cn(lobbyGameClassNames.cta, "mt-3 py-2 text-sm md:py-2.5")}
                  onClick={() => void handleClaim(c.code)}
                >
                  {t("dailyChallenges.claimReward")}
                </button>
              )}

              {c.claimed && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                  <CheckCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {t("dailyChallenges.claimed")}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
