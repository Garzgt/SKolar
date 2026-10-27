import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import EligibilitySection from "./components/EligibilitySection";
import RequirementsChecklist from "./components/RequirementsChecklist";
import HowToApply from "./components/HowToApply";
import AnnouncementsSection from "./components/AnnouncementsSection";
import FaqSection from "./components/FaqSection";
import Footer from "./components/Footer";
import Reveal from "@/shared/components/Reveal";
import { getLandingPageData } from "./services/landingService";

// Slots left and the open/closed status change on every approval and every
// day that passes, so this route must never be served from a static shell.
export const instant = false;

export default async function LandingPage() {
  const { period, banner, announcements } = await getLandingPageData();

  return (
    <>
      <Navbar />
      <main>
        <HeroSection banner={banner} />
        <Reveal>
          <EligibilitySection period={period} />
        </Reveal>
        <Reveal>
          <RequirementsChecklist period={period} />
        </Reveal>
        <Reveal>
          <HowToApply />
        </Reveal>
        <Reveal>
          <AnnouncementsSection announcements={announcements} />
        </Reveal>
        <Reveal>
          <FaqSection />
        </Reveal>
      </main>
      <Footer />
    </>
  );
}
