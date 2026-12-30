import Link from "next/link";

// The setup checklist (same on Overview and "Get set up"). The next step to do is highlighted.
export default function SetupChecklist({ steps, doneCount, pct, title = "Get your AI receptionist live" }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-[15px] font-semibold text-text">{title}</h2>
          <p className="text-xs text-muted">{doneCount} of {steps.length} done · about 10 minutes</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-40 overflow-hidden rounded-full bg-canvas">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs font-semibold text-brand-dark">{pct}%</span>
        </div>
      </div>
      <ol className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5">
        {steps.map((s, i) => {
          const next = !s.done && steps.findIndex((x) => !x.done) === i;
          return (
            <li key={s.label} className="sm:border-line lg:border-r lg:last:border-r-0">
              <Link href={s.href} className={`flex h-full items-start gap-3 px-5 py-4 transition hover:bg-canvas/70 ${next ? "bg-brand-tint/40" : ""}`}>
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.done ? "bg-emerald-500 text-white" : next ? "bg-brand text-white" : "border border-line text-muted"}`}>
                  {s.done ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${s.done ? "text-muted line-through" : "font-medium text-text"}`}>{s.label}</span>
                  <span className={`block text-xs ${next ? "font-medium text-brand-dark" : "text-muted"}`}>{s.done ? "Done" : s.sub}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
