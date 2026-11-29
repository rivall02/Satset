import { ButtonLink } from "@/components/ui/button";

export function LandingCTA() {
  return (
    <section id="about" data-reveal className="flex scroll-mt-6 flex-col items-start gap-4 rounded-[22px] bg-accent p-6 text-on-accent lg:items-center lg:p-12 lg:text-center">
      <h2 className="type-display text-[44px] lg:text-[64px]">Siap menata semestermu?</h2>
      <ButtonLink href="/register" variant="dark">Mulai Gratis</ButtonLink>
    </section>
  );
}
