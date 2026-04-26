import { Plus } from "lucide-react";
import { ChipIcon } from "../ChipIcon";
import { topBarClassNames } from "./topBarClassNames";
import { cn } from "../ui/utils";

type TopBarBalanceWidgetProps = {
  balance: number;
  onAddMoney: () => void;
  addMoneyTitle: string;
  className?: string;
};

/** Solde + bouton d’ajout (lobby, menu hamburger) */
export function TopBarBalanceWidget({ balance, onAddMoney, addMoneyTitle, className }: TopBarBalanceWidgetProps) {
  return (
    <div className={cn(topBarClassNames.balanceRow, className)}>
      <div className={topBarClassNames.balanceCell} aria-hidden>
        <ChipIcon size="sm" className="shrink-0 text-amber-200/80" />
        <span className={topBarClassNames.balanceAmount}>{balance.toLocaleString()}</span>
      </div>
      <button
        type="button"
        onClick={onAddMoney}
        className={topBarClassNames.balanceAddButton}
        title={addMoneyTitle}
      >
        <Plus className="h-4 w-4" strokeWidth={2} />
      </button>
    </div>
  );
}
