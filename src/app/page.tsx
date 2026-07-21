import { getPublicContent } from "@/lib/repo";
import { Navbar } from "@/components/site/Navbar";
import { HeroSection } from "@/components/site/Hero";
import { PortfolioWall } from "@/components/site/PortfolioWall";
import {
  AboutSection,
  ContactSection,
  FooterSection,
  JourneySection,
  ReviewsSection,
  ServicesSection,
  SocialSection,
  StatisticsSection,
  WorkflowSection,
} from "@/components/site/sections";

export const dynamic = "force-dynamic";

export default async function Page() {
  const content = await getPublicContent();
  const bg = (section: string) => content.backgrounds?.find((b) => b.section === section) ?? null;

  return (
    <>
      <Navbar logoText={content.settings?.logoText} />
      <main>
        <HeroSection hero={content.hero} background={bg("hero")} />
        <AboutSection about={content.about} background={bg("about")} />
        <StatisticsSection statistics={content.statistics} background={bg("statistics")} />
        <WorkflowSection workflow={content.workflow} background={bg("workflow")} />
        <JourneySection journey={content.journey} background={bg("journey")} />
        <ServicesSection services={content.services} background={bg("services")} />
        <PortfolioWall items={content.portfolio} background={bg("portfolio")} />
        <ReviewsSection testimonials={content.testimonials} background={bg("testimonials")} />
        <SocialSection social={content.social} background={bg("contact")} />
        <ContactSection contact={content.contact} background={bg("contact")} />
      </main>
      <FooterSection footer={content.footer} social={content.social} settings={content.settings} />
    </>
  );
}
