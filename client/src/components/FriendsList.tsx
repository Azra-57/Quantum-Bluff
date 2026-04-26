import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Users, UserPlus, Loader2, ChevronRight, Trophy } from "lucide-react";
import { useUser } from "../hooks/useUser";
import { useSocket } from "../hooks/useSocket";
import { useGetFriendsQuery, useGetFriendRequestsQuery } from "../services/api";
import { lobbyGameClassNames } from "@/components";
import { cn } from "./ui/utils";

export function FriendsList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { userId } = useUser();
  const { socket, isConnected, connect } = useSocket();

  const {
    data: friends,
    isLoading: loadingFriends,
    refetch: refetchFriends,
  } = useGetFriendsQuery(userId!, {
    skip: !userId,
  });

  const {
    data: requests,
    isLoading: loadingRequests,
    refetch: refetchRequests,
  } = useGetFriendRequestsQuery(userId!, {
    skip: !userId,
  });

  useEffect(() => {
    if (!isConnected) {
      connect();
    }
  }, [isConnected, connect]);

  useEffect(() => {
    if (!socket || !userId) return;

    const handleFriendRequestReceived = async (_payload: unknown) => {
      await refetchRequests();
      await refetchFriends();
    };

    const handleFriendRequestAccepted = async (_payload: unknown) => {
      await refetchRequests();
      await refetchFriends();
    };

    const handleFriendListUpdated = async (_payload: unknown) => {
      await refetchRequests();
      await refetchFriends();
    };

    socket.on("FRIEND_REQUEST_RECEIVED", handleFriendRequestReceived);
    socket.on("FRIEND_REQUEST_ACCEPTED", handleFriendRequestAccepted);
    socket.on("FRIEND_LIST_UPDATED", handleFriendListUpdated);

    return () => {
      socket.off("FRIEND_REQUEST_RECEIVED", handleFriendRequestReceived);
      socket.off("FRIEND_REQUEST_ACCEPTED", handleFriendRequestAccepted);
      socket.off("FRIEND_LIST_UPDATED", handleFriendListUpdated);
    };
  }, [socket, userId, refetchFriends, refetchRequests]);

  const pendingCount = requests?.length || 0;
  const friendsCount = friends?.length || 0;

  return (
    <div className={cn(lobbyGameClassNames.gameBlock, "h-full")}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className={cn(lobbyGameClassNames.gameBlockTitle, "!mb-0 min-w-0")}>
          <Users className={lobbyGameClassNames.gameBlockIcon} />
          {t("lobby.friends")}
        </h2>

        <button
          type="button"
          onClick={() => navigate("/friends")}
          className="text-zinc-500 transition hover:text-amber-200/80"
          title={t("friends.seeAll")}
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      <div className="space-y-4">
        <div className={lobbyGameClassNames.subPanel}>
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-400">{t("lobby.friends")}</span>
            <span className="font-semibold tabular-nums text-zinc-100">{friendsCount}</span>
          </div>
        </div>

        <div className={lobbyGameClassNames.subPanel}>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-zinc-400">
              <UserPlus className="h-4 w-4 text-amber-200/50" />
              {t("friends.pendingRequests")}
            </span>
            <span className="font-semibold tabular-nums text-amber-200/80">{pendingCount}</span>
          </div>
        </div>

        {loadingFriends || loadingRequests ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-7 w-7 animate-spin text-amber-200/50" />
          </div>
        ) : friendsCount > 0 ? (
          <div className="space-y-3">
            {friends!.slice(0, 5).map((friend) => (
              <div key={friend.id} className={lobbyGameClassNames.friendRow}>
                <div>
                  <p className="font-medium text-zinc-100">{friend.username}</p>
                  <p className="text-xs text-zinc-500">
                    {t("friends.level", { level: friend.level })}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs text-zinc-500">
                  <Trophy className="h-3.5 w-3.5 text-amber-200/40" />
                  {friend.stats?.wins ?? 0}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => navigate("/friends")}
              className={lobbyGameClassNames.cta}
            >
              {t("lobby.manageFriends")}
            </button>
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="mb-4 text-sm text-zinc-500">{t("friends.noFriendsYet")}</p>
            <button type="button" onClick={() => navigate("/friends")} className={lobbyGameClassNames.cta}>
              {t("friends.addFriends")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
