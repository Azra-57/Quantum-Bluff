import React, { useEffect, useState } from "react";
import { Trophy, Clock, Swords, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { TournamentService, Tournament } from "../services/tournament.service";
import { lobbyGameClassNames } from "@/components";
import { cn } from "./ui/utils";

export function TournamentWidget() {
  const [nextTournament, setNextTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNextTournament = async () => {
      try {
        const data = await TournamentService.getTournaments();
        if (data.length > 0) {
          setNextTournament(data[0]);
        }
      } catch (err) {
        console.error("Erreur chargement widget tournoi", err);
      } finally {
        setLoading(false);
      }
    };

    void fetchNextTournament();
  }, []);

  if (loading) {
    return (
      <div
        className={cn(
          lobbyGameClassNames.gameBlock,
          "flex h-48 animate-pulse items-center justify-center"
        )}
      >
        <Trophy className="h-8 w-8 text-amber-200/40" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        lobbyGameClassNames.gameBlock,
        "group relative overflow-hidden transition hover:border-zinc-600/60"
      )}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-600/5 blur-3xl transition group-hover:bg-amber-600/8"
        aria-hidden
      />

      <div className="relative z-10 mb-5 flex items-start justify-between">
        <div className="min-w-0">
          <div className={lobbyGameClassNames.sectionKicker}>
            <Swords className="h-3.5 w-3.5 text-amber-200/60" />
            <span>Arène des Tournois</span>
          </div>
          <h2 className="truncate text-lg font-semibold text-zinc-100 md:text-xl">
            {nextTournament ? nextTournament.name : "Aucun Tournoi"}
          </h2>
        </div>
        <div className={lobbyGameClassNames.widgetIconWrap}>
          <Trophy className="h-6 w-6 text-amber-200/80" />
        </div>
      </div>

      {nextTournament ? (
        <div className="relative z-10 space-y-4">
          <div className={cn(lobbyGameClassNames.subPanel, "flex items-center justify-between gap-2")}>
            <div className="flex min-w-0 items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-zinc-500" />
              <span className="text-sm text-zinc-300">
                Le {new Date(nextTournament.startTime).toLocaleDateString("fr-FR")} à{" "}
                {new Date(nextTournament.startTime).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-amber-200/90">
              {nextTournament.prizePool} 💰
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate("/tournaments")}
            className={cn(lobbyGameClassNames.cta, "inline-flex items-center justify-center gap-2")}
          >
            REJOINDRE LE LOBBY
            <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      ) : (
        <div className="relative z-10 space-y-4">
          <p className="text-sm text-zinc-500">
            Les organisateurs préparent la prochaine bataille. Revenez bientôt !
          </p>
          <button
            type="button"
            onClick={() => navigate("/tournaments")}
            className={lobbyGameClassNames.ctaSecondary}
          >
            Visiter le Lobby
          </button>
        </div>
      )}
    </div>
  );
}
