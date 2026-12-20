import { SectionReveal } from "@/components/motion/SectionReveal";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

export function PreLaunchContrasts() {
  const { sectionC } = prelaunchHome;

  return (
    <section aria-labelledby="prelaunch-contrasts-heading" className="space-y-10">
      <SectionReveal>
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">{sectionC.kicker}</p>
          <h2 id="prelaunch-contrasts-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {sectionC.heading}
          </h2>
          <p className="text-pretty text-tf-muted">{sectionC.subhead}</p>
        </div>
      </SectionReveal>
      <ul className="grid list-none gap-6 md:grid-cols-3">
        {sectionC.contrasts.map((row, i) => (
          <li key={row.title}>
            <SectionReveal delayMs={i * 60}>
              <div className="tf-card-elevated flex h-full flex-col gap-3 p-6">
                <h3 className="text-lg font-medium text-tf-text">{row.title}</h3>
                <p className="text-sm text-pretty text-tf-muted">{row.body}</p>
                <p className="mt-auto text-xs text-tf-tertiary">{row.aside}</p>
              </div>
            </SectionReveal>
          </li>
        ))}
      </ul>
    </section>
  );
}