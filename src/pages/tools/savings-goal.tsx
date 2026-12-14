import { Target } from "lucide-react";
import { Card, Field, Stat, ToolPage, num, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { describeMonths, monthlyForGoal, monthsToGoal } from "@/lib/moneyTools";

const addMonths = (months: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

export default function SavingsGoalPage() {
  const { money, symbol } = useCurrency();
  const [name, setName] = useDeviceState("sbw-goal-name", "");
  const [goal, setGoal] = useDeviceState("sbw-goal-amount", "");
  const [saved, setSaved] = useDeviceState("sbw-goal-saved", "");
  const [monthly, setMonthly] = useDeviceState("sbw-goal-monthly", "");
  const [months, setMonths] = useDeviceState("sbw-goal-months", "12");
  const [rate, setRate] = useDeviceState("sbw-goal-rate", "");

  const g = num(goal);
  const s = num(saved);
  const r = num(rate);
  const timeNeeded = g > 0 && num(monthly) > 0 ? monthsToGoal(g, s, num(monthly), r) : null;
  const perMonth = g > 0 && num(months) >= 1 ? monthlyForGoal(g, s, Math.round(num(months)), r) : null;
  const percent = g > 0 ? Math.min(100, Math.round((s / g) * 100)) : 0;
  const label = name.trim() || "your goal";

  return (
    <ToolPage
      withCurrency
      title="Goals"
      intro="Pick something to save for. See how long it takes, or what to put aside each month."
      seo="A free savings goal calculator: months to your goal, or the monthly amount you need."
      icon={Target}
      tint="peach"
    >
      <Card>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Field label="What are you saving for?" value={name} onChange={setName} text />
          </div>
          <Field label="Goal amount" prefix={symbol} value={goal} onChange={setGoal} />
          <Field label="Saved so far" prefix={symbol} value={saved} onChange={setSaved} />
          <div className="col-span-2">
            <Field
              label="Yearly growth rate (optional)"
              suffix="%"
              value={rate}
              onChange={setRate}
              hint="Leave blank for a plain savings pot. Returns are never guaranteed."
            />
          </div>
        </div>
        {g > 0 && (
          <div className="mt-4">
            <div className="h-3 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {percent}% of the way to {label}
            </p>
          </div>
        )}
      </Card>

      <Card className="bg-[var(--tile-peach)]">
        <h2 className="text-xl text-foreground">How long will it take?</h2>
        <div className="mt-3">
          <Field label="I can save each month" prefix={symbol} value={monthly} onChange={setMonthly} />
        </div>
        {timeNeeded !== null && (
          <div className="mt-4">
            <Stat
              label="Time to reach it"
              value={timeNeeded === 0 ? "You're there" : `${describeMonths(timeNeeded)}, about ${addMonths(timeNeeded)}`}
              tone="good"
            />
          </div>
        )}
        {g > 0 && num(monthly) > 0 && timeNeeded === null && (
          <p className="mt-3 text-sm text-foreground">That takes longer than 50 years at this amount.</p>
        )}
      </Card>

      <Card className="bg-[var(--tile-lavender)]">
        <h2 className="text-xl text-foreground">What should I save each month?</h2>
        <div className="mt-3">
          <Field label="I want it within" suffix="months" value={months} onChange={setMonths} />
        </div>
        {perMonth !== null && (
          <div className="mt-4">
            <Stat label="Save each month" value={perMonth === 0 ? "Nothing more, you're there" : money(perMonth)} tone="good" />
          </div>
        )}
      </Card>
      <p className="text-xs text-muted-foreground">What you type stays on this device.</p>
    </ToolPage>
  );
}
