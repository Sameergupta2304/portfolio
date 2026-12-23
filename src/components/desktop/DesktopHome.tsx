import { useSections } from '../../lib/queries';
import { AboutSection } from '../sections/AboutSection';
import { AchievementsSection } from '../sections/AchievementsSection';
import { ContactSection } from '../sections/ContactSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { HeroSection } from '../sections/HeroSection';
import { InterestsSection } from '../sections/InterestsSection';
import { OrganizationSection } from '../sections/OrganizationSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { SkillsSection } from '../sections/SkillsSection';

/** Existing editorial desktop presentation, preserved as-is. */
export function DesktopHome() {
  const { data: sections } = useSections();
  const visible = (key: string) =>
    !sections || sections.find((section) => section.key === key)?.visible !== false;

  return (
    <>
      <HeroSection />
      {visible('about') && <AboutSection />}
      {visible('organization') && <OrganizationSection />}
      {visible('projects') && <ProjectsSection />}
      {visible('skills') && <SkillsSection />}
      {visible('experience') && <ExperienceSection />}
      {visible('achievements') && <AchievementsSection />}
      {visible('interests') && <InterestsSection />}
      {visible('contact') && <ContactSection />}
    </>
  );
}
