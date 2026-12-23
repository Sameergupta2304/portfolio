export interface LinkItem {
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  positioning: string;
  roles: string[];
  intro: string;
  about_heading: string;
  about_text: string;
  philosophy: string;
  education: string;
  photo: string | null;
  photo_alt: string;
  resume: string | null;
  updated_at?: string;
}

export interface OrganizationImage {
  id: number;
  organization: number;
  image: string;
  caption: string;
  order: number;
}

export interface OrganizationProject {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  cover_image: string | null;
}

export interface Organization {
  name: string;
  logo: string | null;
  description: string;
  role: string;
  website: string;
  activities: string;
  socials: LinkItem[];
  projects: OrganizationProject[];
  images: OrganizationImage[];
  updated_at?: string;
}

export interface ProjectImage {
  id: number;
  project: number;
  image: string;
  caption: string;
  order: number;
}

export interface ProjectSummary {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  category: string;
  tech: string[];
  cover_image: string | null;
  image_count: number;
  featured: boolean;
  completed_on: string | null;
  order: number;
  live_url: string;
}

export interface Project extends Omit<ProjectSummary, 'image_count'> {
  description: string;
  images: ProjectImage[];
  live_url: string;
  github_url: string;
  extra_links: LinkItem[];
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

/** Public project detail: repository and publishing data are not exposed. */
export type PublicProject = Omit<Project, 'github_url' | 'published'>;

export interface Skill {
  id: number;
  category: number;
  category_name: string;
  name: string;
  order: number;
}

export interface SkillCategory {
  id: number;
  name: string;
  order: number;
  skills: Skill[];
}

export interface Experience {
  id: number;
  position: string;
  organization: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  link: string;
  order: number;
  updated_at?: string;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  date: string | null;
  category: string;
  image: string | null;
  reference_url: string;
  order: number;
  updated_at?: string;
}

export interface Interest {
  id: number;
  title: string;
  description: string;
  image: string | null;
  order: number;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  url: string;
  visible: boolean;
  order: number;
}

export interface SiteSection {
  id: number;
  key: string;
  eyebrow: string;
  title: string;
  description: string;
  visible: boolean;
  order: number;
}

export interface SiteSettings {
  site_title: string;
  meta_description: string;
  og_image: string | null;
  contact_email: string;
  location: string;
  canonical_url: string;
  footer_note: string;
  availability: string;
  updated_at?: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  company?: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Owner {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
}

export interface Overview {
  owner: Owner;
  counts: {
    projects: number;
    published_projects: number;
    draft_projects: number;
    featured_projects: number;
    skills: number;
    experience: number;
    achievements: number;
    social_links: number;
    sections: number;
    messages: number;
    unread_messages: number;
  };
  recent_projects: {
    id: number;
    name: string;
    slug: string;
    published: boolean;
    updated_at: string;
  }[];
  recent_messages: {
    id: number;
    name: string;
    subject: string;
    is_read: boolean;
    created_at: string;
  }[];
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type ListResponse<T> = T[] | Paginated<T>;
