import { steps, stepsTitle } from "@/content/home";

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-title" className="bg-(--color-surface-muted) py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="how-it-works-title" className="section-title text-2xl font-extrabold sm:text-3xl">
          {stepsTitle}
        </h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="card-lift min-w-0 rounded-3xl border-t-4 border-(--color-primary) bg-(--color-surface) p-6 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-(--color-accent) text-xl font-extrabold text-(--color-accent-contrast)"
              >
                {index + 1}
              </span>
              <h3 className="text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm break-words text-(--color-text-muted)">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
