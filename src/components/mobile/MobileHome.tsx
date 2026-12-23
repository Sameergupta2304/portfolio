import { useSections } from '../../lib/queries';
import { MobileAbout } from './MobileAbout';
import { MobileAchievements } from './MobileAchievements';
import { MobileContact } from './MobileContact';
import { MobileExperience } from './MobileExperience';
import { MobileHero } from './MobileHero';
import { MobileInterests } from './MobileInterests';
import { MobileOrganization } from './MobileOrganization';
import { MobileProjects } from './MobileProjects';
import { MobileSkills } from './MobileSkills';

/** Dedicated mobile presentation - composed independently of the desktop page. */
export function MobileHome() {
  const { data: sections } = useSections();
  const visible = (key: string) =>
    !sections || sections.find((section) => section.key === key)?.visible !== false;

  return (
    <div className="pb-6">
      <MobileHero />
      {visible('about') && <MobileAbout />}
      {visible('organization') && <MobileOrganization />}
      {visible('projects') && <MobileProjects />}
      {visible('skills') && <MobileSkills />}
      {visible('experience') && <MobileExperience />}
      {visible('achievements') && <MobileAchievements />}
      {visible('interests') && <MobileInterests />}
      {visible('contact') && <MobileContact />}
    </div>
  );
}
