import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ChipIcon } from "../ChipIcon";
import { topBarClassNames } from "./topBarClassNames";
import { cn } from "../ui/utils";

type TopBarInGameChipsProps = {
  amount: number;
  isMobile: boolean;
  onAddMoney: () => void;
  className?: string;
};

/** Bandeau jetons en partie (même look que le solde de la top bar) */
export function TopBarInGameChips({ amount, isMobile, onAddMoney, className }: TopBarInGameChipsProps) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        topBarClassNames.inGameChipsRow,
        isMobile && topBarClassNames.inGameChipsRowMobile,
        className
      )}
    >
      <div className={topBarClassNames.inGameChipsText}>
        <ChipIcon size="sm" className="text-amber-200/75" />
        <span>{amount.toLocaleString()}</span>
      </div>
      <button
        onClick={onAddMoney}
        className={topBarClassNames.inGameChipsAdd}
        title={t("lobby.addMoney")}
        type="button"
      >
        <Plus
          className={isMobile ? "h-3.5 w-3.5" : "h-4 w-4 md:h-[18px] md:w-[18px]"}
          strokeWidth={2}
        />
      </button>
    </div>
  );
}
