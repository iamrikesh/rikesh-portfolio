export interface Profile {
  name: string;
  tagline: string;
  bio: string;
  location?: string;
  email: string;
  resumeUrl?: string;
  socials: {
    label: string;
    url: string;
  }[];
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  tech: string[];
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
  featured?: boolean;
}

export interface SkillCategory {
  category: string;
  items: string[];
}
