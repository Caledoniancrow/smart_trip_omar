import NileScene from "./NileScene";
import InlineEditor from "./InlineEditor";
import { formatDuration, formatMoney } from "../utils/helpers";
import { validateBudget } from "../utils/validators";

export default function Header({ trip, totals, currency, onBudgetChange }) {
  const used = trip.budget > 0 ? totals.spend / trip.budget : 0;
  const overBudget = totals.spend > trip.budget;
  const nearBudget = !overBudget && used >= 0.9;
  const left = trip.budget - totals.spend;

  return (
    <header className="relative overflow-hidden bg-band text-on-band">
      <NileScene />
      <div
        className="absolute inset-0 bg-linear-to-r from-band via-band/75 to-transparent"
        aria-hidden="true"
      />
      <div className="relative mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 pt-8 pb-6 sm:px-6 sm:pt-12">
        <div className="max-w-xl">
          <p className="font-semibold text-on-band/90">Smart Trip Planner</p>
          <h1 className="mt-1 font-display text-4xl leading-tight sm:text-5xl">{trip.title}</h1>
          <p className="mt-2 font-semibold">
            {totals.activities} scheduled {totals.activities === 1 ? "activity" : "activities"} ·{" "}
            {formatDuration(totals.minutes)} planned
          </p>
        </div>

        <section
          aria-label="Trip budget"
          className="w-full max-w-sm rounded-2xl bg-band/90 p-4 shadow-lg ring-1 ring-white/15"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">Scheduled spend</h2>
            <p className="text-lg font-bold tabular-nums">{formatMoney(totals.spend, currency)}</p>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-white/20"
            role="meter"
            aria-label="Budget used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(Math.min(used, 1) * 100)}
            aria-valuetext={`${Math.round(used * 100)} percent of the budget`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-700 ease-out ${
                overBudget ? "bg-[#ff9b73]" : "bg-sun"
              }`}
              style={{ width: `${Math.min(used, 1) * 100}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-1">
              Budget:
              <InlineEditor
                value={trip.budget}
                type="number"
                label="Trip budget in L.E."
                display={formatMoney(trip.budget, currency)}
                onSave={onBudgetChange}
                validate={validateBudget}
                className="font-bold"
              />
            </span>
            <span role="status" aria-live="polite" className="font-bold">
              {overBudget
                ? `Over budget by ${formatMoney(-left, currency)}`
                : nearBudget
                  ? `Almost at budget: ${formatMoney(left, currency)} left`
                  : `${formatMoney(left, currency)} left`}
            </span>
          </div>
        </section>
      </div>
    </header>
  );
}
