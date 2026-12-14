import { ShieldCheck } from "lucide-react";
import { Card, Field, Stat, ToolPage, num, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { describeMonths, planEmergencyFund } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

export default function EmergencyFundPage() {
  const { money, symbol } = useCurrency();
  const [essentials, setEssentials] = useDeviceState("sbw-ef-essentials", "");
  const [cover, setCover] = useDeviceState("sbw-ef-months", "3");
  const [saved, setSaved] = useDeviceState("sbw-ef-saved", "");
  const [monthly, setMonthly] = useDeviceState("sbw-ef-monthly", "");

  const plan = planEmergencyFund(num(essentials), num(cover), num(saved), num(monthly));

  return (
    <ToolPage
      withCurrency
      title="Emergency fund"
      intro="A cushion for job loss, repairs or a doctor's bill, so a surprise doesn't become debt."
      seo="A free emergency fund calculator: your target, the gap and how long to fill it."
      icon={ShieldCheck}
      tint="butter"
    >
      <Card>
        <Field
          label="Your must-pay costs each month"
          prefix={symbol}
          value={essentials}
          onChange={setEssentials}
          hint="Rent, food, power, phone, transport and minimum debt payments."
        />
        <p className="mt-4 text-sm font-medium text-foreground">Months to cover</p>
        <div className="mt-1 grid grid-cols-4 gap-2">
          {["1", "3", "6", "9"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setCover(m)}
              className={cn(
                "h-10 rounded-full border text-sm font-semibold",
                cover === m ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground",
              )}
            >
              {m}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Many people start with 1 month, then build to 3 to 6.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field label="Saved so far" prefix={symbol} value={saved} onChange={setSaved} />
          <Field label="I can add each month" prefix={symbol} value={monthly} onChange={setMonthly} />
        </div>
      </Card>

      {plan && (
        <Card className="bg-[var(--tile-butter)]">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Your target" value={money(plan.target)} />
            <Stat label="Still to save" value={money(plan.gap)} tone={plan.gap === 0 ? "good" : undefined} />
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/70">
            <div className="h-full rounded-full bg-[var(--bloom-sage)]" style={{ width: `${plan.percent}%` }} />
          </div>
          <p className="mt-2 text-base text-foreground">
            {plan.gap === 0
              ? "Your cushion is full. Well done."
              : plan.months
                ? `${plan.percent}% there. At this pace it's full in ${describeMonths(plan.months)}.`
                : `${plan.percent}% there. Add a monthly amount to see when it's full.`}
          </p>
        </Card>
      )}
      <p className="text-xs text-muted-foreground">What you type stays on this device.</p>
    </ToolPage>
  );
}
