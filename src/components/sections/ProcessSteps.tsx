import type { Step } from "@/content/differentiators";

/** Numbered process: an ordered list, 4 columns from 1024 px, stacked below. */
export function ProcessSteps({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="grid gap-card lg:grid-cols-4">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-4 border-t border-midnight/15 pt-5 lg:flex-col lg:gap-3">
          <span aria-hidden="true" className="font-heading text-h4 font-bold text-gold-dark">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className="font-heading text-h4 font-bold text-midnight">{step.title}</h3>
            <p className="mt-1 text-body text-slate-on-light">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
