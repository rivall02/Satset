import { LandingHero } from "@/components/landing/hero";
import { Reveal } from "@/components/motion/reveal";
import { LandingFeatures } from "@/components/landing/features";
import { LandingAI } from "@/components/landing/ai-section";
import { LandingCTA } from "@/components/landing/cta";
import { LandingNav } from "@/components/landing/nav";
import { LandingFooter } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <main className="bg-grid min-h-dvh bg-bg">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-8 px-6 pb-10 pt-3 lg:gap-24 lg:pb-12 lg:pt-6">
        <LandingNav />
        <LandingHero />
        <Reveal>
          <div className="flex flex-col gap-8 lg:gap-24">
            <LandingFeatures />
            <LandingAI />
            <LandingCTA />
          </div>
        </Reveal>
        <LandingFooter />
      </div>
    </main>
  );
}
