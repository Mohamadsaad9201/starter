import { Preloader } from "@/components/common/preloader";
import { RobotProvider, RobotView } from "@/components/common/robot-view";
import { WarmBelowFold } from "@/components/common/warm-below-fold";
import { CollectionsSection } from "@/views/home/collections/collections-section";
import { FeaturedSection } from "@/views/home/featured/featured-section";
import { FooterSection } from "@/views/home/footer/footer-section";
import { HeroSection } from "@/views/home/hero/hero-section";
import { PhilosophySection } from "@/views/home/philosophy/philosophy-section";

/**
 * Home view — a Server Component. Sections are added here; any that need
 * interactivity become client leaves of their own (hard rule #6).
 *
 * `robot` is the robot form (D-016): `app/robot-view` renders `<HomeView robot />`
 * for crawlers and lab tools, routed there by `src/proxy.ts`. Same content —
 * no preloader, every entrance at rest in the served HTML (`useHasLoaded`),
 * both 3D scenes as their posters. Never read `headers()` here: `/` stays static.
 */
export const HomeView = ({ robot = false }: { robot?: boolean }) => {
  return (
    <RobotProvider robot={robot}>
      <main>
        {robot ? <RobotView /> : <Preloader />}
        {!robot && <WarmBelowFold />}
        <HeroSection />
        <div id="collections" aria-hidden />
        <CollectionsSection />
        <div id="featured" aria-hidden />
        <FeaturedSection />
        <div id="about" aria-hidden />
        <PhilosophySection />
        <div id="visit" aria-hidden />
        <FooterSection />
      </main>
    </RobotProvider>
  );
};
