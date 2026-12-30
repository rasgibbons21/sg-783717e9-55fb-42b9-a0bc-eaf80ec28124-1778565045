import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, Target, Trash2 } from "lucide-react";
import { Card, Field, ToolPage, newId, num, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { addToGoal, describeMonths, goalStatus, isoDay, type Goal } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";
import { cheerPansy } from "@/lib/mascot/engine";

const IDEAS = ["Emergency fund", "Pay off a card", "Trip", "New laptop", "School fees", "Start investing"];

function GoalCard({
  goal,
  today,
  money,
  symbol,
  onChange,
  onDelete,
}: {
  goal: Goal;
  today: Date;
  money: (n: number) => string;
  symbol: string;
  onChange: (goals: (g: Goal) => Goal) => void;
  onDelete: () => void;
}) {
  const [amount, setAmount] = useState("");
  const s = goalStatus(goal, today);
  const move = (sign: 1 | -1) => {
    const v = num(amount);
    if (v <= 0) return;
    onChange((g) => addToGoal([g], g.id, sign * v)[0]);
    if (goalStatus(addToGoal([goal], goal.id, sign * v)[0], today).done) cheerPansy();
    setAmount("");
  };
  return (
    <Card className={cn(s.done && "bg-[var(--tile-mint)]")}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl leading-snug text-foreground">{goal.name}</h2>
          <p className="text-sm text-muted-foreground">
            {money(goal.saved)} of {money(goal.target)}
            {goal.by ? ` · by ${new Date(`${goal.by}T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" })}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary"
          aria-label={`Delete ${goal.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div
        className="mt-3 h-3 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={s.percent}
        aria-label={`${goal.name} progress`}
      >
        <div className="h-full rounded-full bg-[var(--bloom-sage)] transition-[width]" style={{ width: `${s.percent}%` }} />
      </div>
      <p className="mt-2 text-sm text-foreground">
        {s.done ? (
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--bloom-sage-text)]">
            <Check className="h-4 w-4" aria-hidden="true" /> Goal reached. Well done.
          </span>
        ) : (
          <>
            {s.percent}% there, {money(s.left)} to go.{" "}
            {s.months !== null
              ? `At ${money(goal.monthly)} a month, about ${describeMonths(s.months)}.`
              : "Add a monthly amount to see when you'll get there."}
            {s.onTrack === false && s.neededForDate !== null && (
              <span className="mt-1 block text-[var(--bloom-alert)]">To hit your date, save {money(s.neededForDate)} a month.</span>
            )}
            {s.onTrack === false && s.neededForDate === null && (
              <span className="mt-1 block text-[var(--bloom-alert)]">Your date has passed. You could pick a new one.</span>
            )}
            {s.onTrack === true && <span className="mt-1 block text-[var(--bloom-sage-text)]">On track for your date.</span>}
          </>
        )}
      </p>
      {!s.done && (
        <div className="mt-3 flex items-end gap-2">
          <div className="flex-1">
            <Field label="Add or take out" prefix={symbol} value={amount} onChange={setAmount} />
          </div>
          <button
            type="button"
            onClick={() => move(1)}
            className="mb-0.5 flex h-10 items-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
            aria-label={`Add to ${goal.name}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add
          </button>
          <button
            type="button"
            onClick={() => move(-1)}
            className="mb-0.5 flex h-10 w-10 items-center justify-center rounded-full bg-secondary"
            aria-label={`Take out of ${goal.name}`}
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>
      )}
    </Card>
  );
}

export default function GoalsPage() {
  const { money, symbol } = useCurrency();
  const [goals, setGoals] = useDeviceState<Goal[]>("sbw-goals", []);
  const [today, setToday] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [monthly, setMonthly] = useState("");
  const [by, setBy] = useState("");

  useEffect(() => setToday(new Date()), []);
  if (!today) return null;

  const canAdd = name.trim() !== "" && num(target) > 0;
  const add = () => {
    if (!canAdd) return;
    setGoals([
      ...goals,
      { id: newId(), name: name.trim().slice(0, 40), target: num(target), saved: num(saved), monthly: num(monthly), ...(by ? { by } : {}) },
    ]);
    setName("");
    setTarget("");
    setSaved("");
    setMonthly("");
    setBy("");
  };
  const open = goals.filter((g) => !goalStatus(g, today).done);
  const done = goals.filter((g) => goalStatus(g, today).done);

  return (
    <ToolPage
      withCurrency
      title="My goals"
      intro="Name what you're saving for, track every deposit and see when you'll get there."
      seo="A free money goals tracker: progress, target dates and what to save each month."
      icon={Target}
      tint="peach"
    >
      {[...open, ...done].map((g) => (
        <GoalCard
          key={g.id}
          goal={g}
          today={today}
          money={money}
          symbol={symbol}
          onChange={(fn) => setGoals(goals.map((x) => (x.id === g.id ? fn(x) : x)))}
          onDelete={() => setGoals(goals.filter((x) => x.id !== g.id))}
        />
      ))}

      <Card>
        <h2 className="text-xl text-foreground">{goals.length ? "Add another goal" : "Add your first goal"}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setName(idea)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm",
                name === idea ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground",
              )}
            >
              {idea}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Field label="Goal name" value={name} onChange={setName} text />
          </div>
          <Field label="Target" prefix={symbol} value={target} onChange={setTarget} />
          <Field label="Saved so far" prefix={symbol} value={saved} onChange={setSaved} />
          <Field label="I can add each month" prefix={symbol} value={monthly} onChange={setMonthly} />
          <label className="block">
            <span className="text-sm font-medium text-foreground">Target date (optional)</span>
            <input
              type="date"
              value={by}
              min={isoDay(today)}
              onChange={(e) => setBy(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-3 text-base text-foreground"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={!canAdd}
          onClick={add}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> Add goal
        </button>
      </Card>

      <p className="text-sm text-muted-foreground">
        Want to plan one goal in detail? Try the{" "}
        <Link href="/tools/calculators/goal-timeline" className="font-semibold text-primary">
          goal timeline
        </Link>{" "}
        or{" "}
        <Link href="/tools/calculators/savings-goal" className="font-semibold text-primary">
          savings goal
        </Link>{" "}
        calculators.
      </p>
      <p className="text-xs text-muted-foreground">Your goals stay on this device.</p>
    </ToolPage>
  );
}
